import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { mongoClient, db } from "@/lib/mongo";
import { COL } from "@/lib/fund-collections";

const baseURL = process.env.BETTER_AUTH_URL || "http://localhost:3000";
const adminEmail = (
  process.env.ADMIN_EMAIL || "admin123@gmail.com"
).toLowerCase().trim();

export const auth = betterAuth({
  baseURL,
  secret:
    process.env.BETTER_AUTH_SECRET ||
    "hsnipld5jRzb2fUxgt6QkXC9WUaHJnKU",
  trustedOrigins: [baseURL],
  database: mongodbAdapter(db, { client: mongoClient }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    resetPasswordTokenExpiresIn: 60 * 30,
    sendResetPassword: async ({ user, token }) => {
      await db.collection(COL.passwordResetChallenges).insertOne({
        email: user.email.toLowerCase(),
        phone: (user as { phone?: string }).phone ?? null,
        token,
        used: false,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      });
    },
  },
  user: {
    additionalFields: {
      role: {
        type: ["member", "admin"] as const,
        required: true,
        defaultValue: "member",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const email = String(user.email ?? "").toLowerCase();
          const role =
            adminEmail && email === adminEmail ? "admin" : "member";
          return {
            data: {
              ...user,
              role,
            },
          };
        },
      },
    },
  },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
