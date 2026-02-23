import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { db } from "@/lib/db";
import { compare, hash } from "bcryptjs";
import { UserStatus } from "@prisma/client";
import { logger } from "./logger";

export const authOptions: NextAuthOptions = {
    adapter: PrismaAdapter(db),
    session: {
        strategy: "jwt",
    },
    pages: {
        signIn: "/login",
        error: "/auth/error",
    },

    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Email et mot de passe requis");
                }

                const user = await db.user.findUnique({
                    where: { email: credentials.email },
                    include: {
                        client: true,
                        driver: true,
                    },
                });

                if (!user) {
                    throw new Error("Identifiants invalides");
                }

                if (user.status === UserStatus.BLOCKED || user.status === UserStatus.SUSPENDED) {
                    throw new Error("Compte bloqué ou suspendu");
                }

                // Logic to handle password migration from legacy "HASH_" to bcrypt
                let isValid = false;

                if (user.passwordHash.startsWith("HASH_")) {
                    // Legacy check
                    const legacyHash = `HASH_${credentials.password}`;
                    if (legacyHash === user.passwordHash) {
                        isValid = true;
                        // Migrating to bcrypt
                        const newHash = await hash(credentials.password, 12);
                        await db.user.update({
                            where: { id: user.id },
                            data: { passwordHash: newHash },
                        });
                    }
                } else if (user.passwordHash.startsWith("$2a$") || user.passwordHash.startsWith("$2b$") || user.passwordHash.startsWith("$2y$")) {
                    // standard bcrypt check
                    isValid = await compare(credentials.password, user.passwordHash);
                } else {
                    // Fallback check for plain-text passwords (used in some test accounts)
                    if (credentials.password === user.passwordHash) {
                        isValid = true;
                        // Auto-migrate to bcrypt for security
                        const newHash = await hash(credentials.password, 12);
                        await db.user.update({
                            where: { id: user.id },
                            data: { passwordHash: newHash },
                        });
                    }
                }

                if (!isValid) {
                    throw new Error("Identifiants invalides");
                }

                // Create audit log for successful login
                try {
                    await db.auditLog.create({
                        data: {
                            userId: user.id,
                            action: "LOGIN",
                            resource: "Auth",
                            details: `NextAuth Login: ${user.role} logged in`,
                        }
                    })
                } catch (e) {
                    logger.error("Failed to create audit log", e)
                }

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    image: user.avatar,
                    clientId: user.client?.id,
                    driverId: user.driver?.id,
                };
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.role = user.role;
                token.clientId = user.clientId;
                token.driverId = user.driverId;
            }
            return token;
        },
        async session({ session, token }) {
            if (token && session.user) {
                session.user.id = token.id;
                session.user.role = token.role;
                session.user.clientId = token.clientId;
                session.user.driverId = token.driverId;
            }
            return session;
        },
    },
    debug: process.env.NODE_ENV === "development",
};
