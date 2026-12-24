import type { DefaultSession } from "next-auth";

type ApplicationRole = "supplier" | "candidate" | "admin" | "unknown";

declare module "next-auth" {
  interface User {
    sessionVersion?: number;
    role?: ApplicationRole;
  }

  interface Session {
    user: {
      sessionVersion?:number;
      id: string;
      role: ApplicationRole;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    sessionVersion?: number;
    role?: ApplicationRole;
  }
}
