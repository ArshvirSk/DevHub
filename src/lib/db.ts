// Re-export prisma client from server/db
import { db } from "@/server/db";

export const prisma = db;
export { db };

