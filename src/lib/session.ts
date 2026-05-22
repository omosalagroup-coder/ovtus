import "server-only";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/security";
import type { UserRole } from "@prisma/client";

export async function getSessionUser() {
  const token = cookies().get("ovtus_session")?.value;
  if (!token) return null;
  try {
    const payload = await verifySession(token);
    return prisma.user.findUnique({
      where: { id: payload.userId },
      include: { wallet: true }
    });
  } catch {
    return null;
  }
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) throw new Error("Authentication required");
  return user;
}

export async function requireRole(roles: UserRole[]) {
  const user = await requireUser();
  if (!roles.includes(user.role)) throw new Error("Permission denied");
  return user;
}
