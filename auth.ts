import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [GitHub],

    session: {
        strategy: "jwt",
        maxAge: 60 * 60 * 24 * 7,
    },

    callbacks: {
        async signIn({ account, user }) {
            return (
                account?.provider === "github" &&
                Boolean(account.providerAccountId) &&
                Boolean(user.email)
            );
        },

        async jwt({ token, account, user }) {
            if (account?.provider === "github") {
                if (!user.email) {
                    throw new Error("Email akun GitHub tidak tersedia.");
                }

                const pengguna = await prisma.pengguna.upsert({
                    where: {
                        githubId: account.providerAccountId,
                    },
                    create: {
                        githubId: account.providerAccountId,
                        email: user.email.trim().toLowerCase(),
                        nama: user.name ?? null,
                    },
                    update: {
                        email: user.email.trim().toLowerCase(),
                        nama: user.name ?? null,
                    },
                });

                token.sub = pengguna.id;
            }

            return token;
        },

        async session({ session, token }) {
            if (session.user && token.sub) {
                session.user.id = token.sub;
            }

            return session;
        },
    },
});