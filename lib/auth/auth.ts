import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/db/prisma";
import { loginSchema } from "@/lib/validations/auth";
import { normalizeEmail, verifyPassword } from "./security";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { getGoogleAuthCredentials } from "./providers";
import { getAuthBaseUrl } from "./url";
import { getDatabaseErrorCode, isDatabaseUnavailableError } from "@/lib/db/errors";

async function ensureGoogleAccountReady(userId: string) {
  await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: {
        email: true,
        normalizedEmail: true,
        emailVerified: true,
        accountStatus: true,
        roles: { select: { roleId: true } },
      },
    });
    if (!user) return;

    if (user.email && !user.normalizedEmail) {
      await tx.user.update({
        where: { id: userId },
        data: { normalizedEmail: normalizeEmail(user.email) },
      });
    }

    if (user.accountStatus === "PENDING_VERIFICATION" && user.emailVerified) {
      await tx.user.update({ where: { id: userId }, data: { accountStatus: "ACTIVE" } });
    }

    if (user.roles.length === 0) {
      const customerRole = await tx.role.upsert({
        where: { name: "CUSTOMER" },
        update: {},
        create: { name: "CUSTOMER", description: "CUSTOMER marketplace role" },
      });
      await tx.userRole.upsert({
        where: { userId_roleId: { userId, roleId: customerRole.id } },
        update: {},
        create: { userId, roleId: customerRole.id },
      });
      await tx.customerProfile.upsert({
        where: { userId },
        update: {},
        create: { userId },
      });
    }
  });
}

const googleCredentials = getGoogleAuthCredentials();
const authBaseUrl = getAuthBaseUrl();
if (authBaseUrl) process.env.AUTH_URL = authBaseUrl;

class CredentialSignInError extends CredentialsSignin {
  constructor(code: "rate_limited" | "account_inactive" | "email_not_verified" | "database_unavailable") {
    super();
    this.code = code;
  }
}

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
        if (!limit.allowed) throw new CredentialSignInError("rate_limited");
        try {
          const user = await prisma.user.findUnique({
            where: { normalizedEmail: email },
            include: { roles: { include: { role: true } } },
          });
          if (!user || !user.passwordHash) return null;
          if (!(await verifyPassword(parsed.data.password, user.passwordHash))) return null;
          if (["SUSPENDED", "BLOCKED", "RESTRICTED", "DEACTIVATED", "DELETED"].includes(user.accountStatus)) {
            throw new CredentialSignInError("account_inactive");
          }
          if (user.accountStatus === "PENDING_VERIFICATION" || !user.emailVerified) {
            throw new CredentialSignInError("email_not_verified");
          }

          await prisma.$transaction([
            prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } }),
            prisma.loginAttempt.create({ data: { userId: user.id, email, successful: true } }),
            prisma.securityAuditEvent.create({ data: { userId: user.id, action: "LOGIN" } }),
          ]);

          return { id: user.id, name: user.name, email: user.email, image: user.image };
        } catch (error) {
          if (!isDatabaseUnavailableError(error)) throw error;
          console.error("Credential sign-in database unavailable", {
            errorName: error instanceof Error ? error.name : "UnknownError",
            errorCode: getDatabaseErrorCode(error),
          });
          throw new CredentialSignInError("database_unavailable");
        }
      },
    }),
    ...(googleCredentials ? [Google(googleCredentials)] : []),
  ],
  callbacks: {
    async signIn({ user, account: providerAccount }) {
      if (!user.id) return true;
      const account = await prisma.user.findUnique({ where: { id: user.id }, select: { accountStatus: true } });
      if (!account) return true;
      if (["SUSPENDED", "BLOCKED", "RESTRICTED", "DEACTIVATED", "DELETED"].includes(account.accountStatus)) {
        return false;
      }
      if (providerAccount?.provider === "google") await ensureGoogleAccountReady(user.id);
      return true;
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
  events: {
    async createUser({ user }) {
      if (user.id) await ensureGoogleAccountReady(user.id);
    },
  },
});
