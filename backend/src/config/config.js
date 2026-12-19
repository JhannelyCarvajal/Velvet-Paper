import dotenv from "dotenv";

dotenv.config();

export const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 4000),
  webUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  jwtSecret: process.env.JWT_SECRET || "dev-change-me",
  jwtTtl: process.env.JWT_EXPIRES_IN || "2h",
  smtpHost: process.env.SMTP_HOST,
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpSecure: process.env.SMTP_SECURE === "true",
  smtpUser: process.env.SMTP_USER,
  smtpPass: process.env.SMTP_PASS,
  mailFrom: process.env.DEFAULT_FROM_EMAIL || process.env.SMTP_USER,
  emailVerificationMode: process.env.EMAIL_VERIFICATION_MODE
    || (process.env.NODE_ENV === "production" ? "email" : "simulated"),
};
