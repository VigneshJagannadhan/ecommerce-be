import bcrypt from "bcryptjs";

const ROUNDS = 12;

export const hashPassword = (plain: string) => bcrypt.hash(plain, ROUNDS);
export const verifyPassword = (plain: string, hash: string) => bcrypt.compare(plain, hash);

// Compared against when an email is unknown, so response time does not reveal
// whether an account exists.
export const DUMMY_HASH = bcrypt.hashSync("dummy-password", ROUNDS);
