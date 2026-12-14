import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";
import { ok, badRequest, fail } from "@/lib/api";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return badRequest(parsed.error.issues[0]?.message ?? "Invalid input.");
  }
  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  // Same message whether the email or the password is wrong — do not leak
  // which accounts exist (ECC security-review: sensitive data exposure).
  const passwordMatches = user
    ? await bcrypt.compare(password, user.passwordHash)
    : false;
  if (!user || !passwordMatches) {
    return fail("invalid_credentials", "Email or password is incorrect.", 401);
  }

  const sessionUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
  await setSessionCookie(sessionUser);
  return ok(sessionUser);
}
