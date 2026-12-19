import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import { config } from "../../config/config.js";
import { repository as repo } from "./repository.js";
import { prisma } from "../../config/prisma.js";

const fail = (message, status) => Object.assign(new Error(message), { status });
const hash = (value) => crypto.createHash("sha256").update(value).digest("hex");
const databaseUnavailable = (error) => {
  if (["P1001", "P1002", "P1017"].includes(error?.code)) {
    return fail(
      "No se pudo conectar con PostgreSQL. Inicia el servicio de PostgreSQL y revisa la conexión DATABASE_URL en backend/.env.",
      503,
    );
  }
  return error;
};

const safe = (user) => ({
  id: user.id,
  email: user.email,
  nombre: user.firstName,
  apellido: user.lastName,
  telefono: user.phone,
  direccion: user.address,
  rol: user.role,
  verificado: Boolean(user.emailVerifiedAt),
});

function mailIsConfigured() {
  return Boolean(config.smtpHost && config.smtpUser && config.smtpPass);
}

async function sendVerificationEmail(to, name, link) {
  const transporter = nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpSecure,
    auth: { user: config.smtpUser, pass: config.smtpPass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  await transporter.sendMail({
    from: config.mailFrom,
    to,
    subject: "Verifica tu correo - Velvet Paper",
    text: `Hola ${name}, verifica tu correo en este enlace válido por 30 minutos: ${link}`,
  });
}

export const service = {
  async register(data) {
    const email = data.email.toLowerCase();
    if (await repo.byEmail(email)) throw fail("Ese correo ya está registrado.", 409);

    if (config.emailVerificationMode === "simulated") {
      if (config.nodeEnv === "production") {
        throw fail("La verificación simulada solo se permite en desarrollo.", 500);
      }

      try {
        await repo.create({
          email,
          passwordHash: await bcrypt.hash(data.password, 12),
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone,
          address: data.address,
          role: "CUSTOMER",
          emailVerifiedAt: new Date(),
          termsAccepted: true,
        });
      } catch (error) {
        if (error.code === "P2002") throw fail("Ese correo ya está registrado.", 409);
        throw databaseUnavailable(error);
      }

      return {
        message: "Cuenta creada. Ya puedes iniciar sesión.",
      };
    }

    if (config.emailVerificationMode !== "email") {
      throw fail("EMAIL_VERIFICATION_MODE debe ser 'simulated' o 'email'.", 500);
    }

    if (!mailIsConfigured()) {
      throw fail("Configura SMTP_USER y SMTP_PASS para activar la verificación por correo.", 503);
    }

    let user;
    let sendingEmail = false;
    try {
      user = await repo.create({
        email,
        passwordHash: await bcrypt.hash(data.password, 12),
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        address: data.address,
        role: "CUSTOMER",
        termsAccepted: true,
      });

      const token = crypto.randomBytes(32).toString("hex");
      await prisma.emailVerificationToken.create({
        data: {
          userId: user.id,
          tokenHash: hash(token),
          expiresAt: new Date(Date.now() + 30 * 60 * 1000),
        },
      });

      sendingEmail = true;
      await sendVerificationEmail(
        email,
        user.firstName,
        `${config.webUrl}/verificar-correo?token=${token}`,
      );
    } catch (error) {
      if (error.code === "P2002") throw fail("Ese correo ya está registrado.", 409);

      if (user?.id) {
        await prisma.emailVerificationToken.deleteMany({ where: { userId: user.id } }).catch(() => {});
        await prisma.user.delete({ where: { id: user.id } }).catch(() => {});
      }

      if (sendingEmail) {
        throw fail(
          "No se pudo enviar el correo de verificación. Revisa SMTP_USER, SMTP_PASS y el acceso SMTP de Gmail; no se creó la cuenta.",
          502,
        );
      }

      throw databaseUnavailable(error);
    }

    return { message: "Cuenta creada. Verifica el correo antes de iniciar sesión." };
  },

  async verify(token) {
    const row = await repo.tokenByHash(hash(token || ""));
    if (!row || row.usedAt || row.expiresAt < new Date()) {
      throw fail("El enlace venció o no es válido.", 400);
    }

    await prisma.$transaction([
      prisma.user.update({ where: { id: row.userId }, data: { emailVerifiedAt: new Date() } }),
      prisma.emailVerificationToken.update({ where: { id: row.id }, data: { usedAt: new Date() } }),
    ]);
    return { message: "Correo verificado. Ya puedes iniciar sesión." };
  },

  async login(email, password) {
    const user = await repo.byEmail(email.toLowerCase());
    if (!user || !user.isActive || !(await bcrypt.compare(password, user.passwordHash))) {
      throw fail("Correo o contraseña incorrectos.", 401);
    }
    if (user.role === "CUSTOMER" && !user.emailVerifiedAt) {
      throw fail("Verifica tu correo para iniciar sesión.", 403);
    }

    return {
      user: safe(user),
      token: jwt.sign({ sub: String(user.id), role: user.role }, config.jwtSecret, { expiresIn: config.jwtTtl }),
    };
  },

  async profile(id) {
    const user = await repo.byId(id);
    if (!user) throw fail("Cuenta no encontrada.", 404);
    return safe(user);
  },

  async update(id, data) {
    return safe(await repo.update(id, data));
  },
};
