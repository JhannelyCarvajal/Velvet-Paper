import {prisma} from "../../config/prisma.js";

const asId = (id) => BigInt(id);

export const repository = {
  byEmail: (email) => prisma.user.findUnique({ where: { email } }),
  byId: (id) => prisma.user.findUnique({ where: { id: asId(id) } }),
  create: (data) => prisma.user.create({ data }),
  update: (id, data) => prisma.user.update({ where: { id: asId(id) }, data }),
  tokenByHash: (hash) => prisma.emailVerificationToken.findUnique({
    where: { tokenHash: hash },
    include: { user: true },
  }),
};
