
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcrypt";

import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),

  session: {
    strategy: "jwt",
  },

  cookies: {
    sessionToken: {
      name: "__Secure-next-auth.session-token",
      options: {
        httpOnly: true,
        sameSite: "none",
        path: "/",
        secure: true,
      },
    },
    csrfToken: {
      name: "__Host-next-auth.csrf-token",
      options: {
        httpOnly: true,
        sameSite: "none",
        path: "/",
        secure: true,
      },
    },
    callbackUrl: {
      name: "__Secure-next-auth.callback-url",
      options: {
        httpOnly: true,
        sameSite: "none",
        path: "/",
        secure: true,
      },
    },
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  providers: [
    CredentialsProvider({
      name: "Credentials",

      credentials: {
        username: {
          label: "Username or Email",
          type: "text",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findFirst({
          where: {
            OR: [
              { username: credentials.username },
              { email: credentials.username },
            ],
          },
        });

        if (!user) {
          return null;
        }

        const passwordMatches = await compare(
          credentials.password,
          user.password
        );

        if (!passwordMatches) {
          return null;
        }

        // Only ACTIVE accounts may sign in.
        if (user.status !== "ACTIVE") {
          return null;
        }

        return {
          id: user.id,
          name: `${user.firstName} ${user.lastName}`,
          email: user.email,
          role: user.role,
          phone: user.phone,
        };
      },
    }),
  ],
  callbacks: {
async jwt({ token }) {
  if (!token.sub) {
    return token;
  }

  // Refresh account information from the database.
  const user = await prisma.user.findUnique({
    where: {
      id: token.sub,
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      role: true,
      status: true,
    },
  });

  // Invalidate access for missing or inactive accounts.
  // Return a valid JWT object as required by NextAuth.
  if (!user || user.status !== "ACTIVE") {
    token.sub = undefined;
    token.email = undefined;
    token.name = undefined;
    return token;
  }

  token.sub = user.id;
  token.name = `${user.firstName} ${user.lastName}`;
  token.email = user.email;

  (token as any).role = user.role;
  (token as any).phone = user.phone;

  return token;
},
    async session({ session, token }) {
      if (session.user && token.sub) {
        (session.user as any).id = token.sub;
        (session.user as any).role = (token as any).role;
        (session.user as any).phone = (token as any).phone;
      }

      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,

  debug: false,
};
