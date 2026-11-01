import type { User } from "../../generated/prisma/client.js";

// Never return passwordHash to clients.
export const toPublicUser = ({ passwordHash: _omit, ...user }: User) => user;
