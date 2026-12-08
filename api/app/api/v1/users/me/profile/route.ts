import { requireUser } from "@/config/auth";
import prisma from "@/config/prisma";
import bcrypt from "bcrypt";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";

const schema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.email().transform((email) => email.toLowerCase()),
  currentPassword: z.string().optional(),
});

export async function PATCH(request: NextRequest) {
  const user = await requireUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid name and email address." }, { status: 400 });
  if (parsed.data.email !== user.email && !(await bcrypt.compare(parsed.data.currentPassword ?? "", user.password))) {
    return NextResponse.json({ error: "Enter your current password to change your email." }, { status: 403 });
  }
  try {
    await prisma.user.update({ where: { id: user.id }, data: { name: parsed.data.name, email: parsed.data.email } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return NextResponse.json({ error: "That email address is already in use." }, { status: 409 });
    }
    console.error("Profile update failed", error);
    return NextResponse.json({ error: "Could not update your profile. Please try again." }, { status: 500 });
  }
}
