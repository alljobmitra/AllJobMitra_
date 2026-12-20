import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/db/prisma";
import { loginSchema } from "@/lib/validations/auth";
import { normalizeEmail, verifyPassword } from "./security";
import { consumeRateLimit } from "@/lib/security/rate-limit";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt", maxAge: 12 * 60 * 60, updateAge: 60 * 60 },
  pages: { signIn: "/login", error: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {}, remember: {} },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse({
          email: credentials.email,
          password: credentials.password,
          remember: credentials.remember === "true",
        });
        if (!parsed.success) return null;
        const email = normalizeEmail(parsed.data.email);
        const limit = consumeRateLimit(`login:${email}`, 10, 15 * 60 * 1000);
        if (!limit.allowed) throw new Error("RATE_LIMITED");
        const user = await prisma.user.findUnique({
          where: { normalizedEmail: email },
          include: { roles: { include: { role: true } } },
        });
        if (!user || !user.passwordHash) return null;
        if (!(await verifyPassword(parsed.data.password, user.passwordHash))) return null;
        if (["SUSPENDED", "BLOCKED", "RESTRICTED", "DEACTIVATED", "DELETED"].includes(user.accountStatus)) throw new Error("ACCOUNT_INACTIVE");
        if (user.accountStatus === "PENDING_VERIFICATION" || !user.emailVerified) throw new Error("EMAIL_NOT_VERIFIED");

        await prisma.$transaction([
          prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } }),
          prisma.loginAttempt.create({ data: { userId: user.id, email, successful: true } }),
          prisma.securityAuditEvent.create({ data: { userId: user.id, action: "LOGIN" } }),
        ]);

        return { id: user.id, name: user.name, email: user.email, image: user.image };
      },
    }),
    ...(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
      ? [Google({ clientId: process.env.AUTH_GOOGLE_ID, clientSecret: process.env.AUTH_GOOGLE_SECRET })]
      : []),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.id) return true;
      const account = await prisma.user.findUnique({ where: { id: user.id }, select: { accountStatus: true } });
      if (!account) return true;
      return !["SUSPENDED", "BLOCKED", "RESTRICTED", "DEACTIVATED", "DELETED"].includes(account.accountStatus);
    },
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      if (token.id) {
        const account = await prisma.user.findUnique({
          where: { id: String(token.id) },
          include: { roles: { include: { role: { include: { permissions: true } } } } },
        });
        if (account) {
          const inactive = ["SUSPENDED", "BLOCKED", "RESTRICTED", "DEACTIVATED", "DELETED"].includes(account.accountStatus);
          token.accountStatus = account.accountStatus;
          token.invalid = inactive;
          if (!inactive) {
            token.roles = account.roles.map((entry) => entry.role.name);
            token.permissions = Array.from(
              new Set(account.roles.flatMap((entry) => entry.role.permissions.map((permission) => permission.name))),
            );
          }
        } else {
          token.invalid = true;
        }
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id);
        session.user.permissions = token.invalid ? [] : (token.permissions as string[] ?? []);
        session.user.roles = token.invalid ? [] : (token.roles as never[] ?? []);
        session.user.accountStatus = token.accountStatus as never;
      }
      return session;
    },
  },
});
