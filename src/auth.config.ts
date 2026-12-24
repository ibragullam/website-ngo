import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/admin/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.sessionVersion = user.sessionVersion;
        token.role = user.role ?? "admin";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.sessionVersion = typeof token.sessionVersion==="number"?token.sessionVersion:0;
      }
      session.user.role =
        token.role==="supplier" || token.role === "candidate" || token.role === "admin" ? token.role : "unknown";
      return session;
    },
  },
} satisfies NextAuthConfig;
