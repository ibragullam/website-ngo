import type { DefaultSession } from "next-auth";

type ApplicationRole = "candidate" | "admin" | "unknown";

declare module "next-auth" {
  interface User {
    role?: ApplicationRole;
  }

  interface Session {
    user: {
      id: string;
      role: ApplicationRole;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: ApplicationRole;
  }
}
