import type { AccountStatus, RoleName } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      roles: RoleName[];
      permissions: string[];
      accountStatus?: AccountStatus;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    roles?: RoleName[];
    permissions?: string[];
    accountStatus?: AccountStatus;
    invalid?: boolean;
  }
}
