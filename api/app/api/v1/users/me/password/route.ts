import { requireUser } from "@/config/auth";
import prisma from "@/config/prisma";
import bcrypt from "bcrypt";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";

const schema = z.object({
  currentPassword: z.string().min(1),
  password: z.string().min(8).refine((value) => Buffer.byteLength(value, "utf8") <= 72),
});

export async function PATCH(request: NextRequest) {
  const user = await requireUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter your current password and a new password of at least 8 characters (up to 72 bytes)." }, { status: 400 });
  if (!(await bcrypt.compare(parsed.data.currentPassword, user.password))) {
    return NextResponse.json({ error: "Your current password is incorrect." }, { status: 403 });
  }
  if (await bcrypt.compare(parsed.data.password, user.password)) {
    return NextResponse.json({ error: "Choose a different password from your current one." }, { status: 400 });
  }
  const password = await bcrypt.hash(parsed.data.password, 10);
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { password } }),
    prisma.refreshToken.deleteMany({ where: { userId: user.id } }),
  ]);
  return NextResponse.json({ ok: true });
}
