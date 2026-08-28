import dotenv from "dotenv";
import type { NextConfig } from "next";

/**
 * This workspace keeps one `.env` at the repo root (drizzle.config.ts reads the
 * same file). Next only looks in the app directory, so load the root file here,
 * before any server code asks for `STRIPE_SECRET_KEY` or `DATABASE_URL`.
 *
 * `NEXT_PUBLIC_*` variables are not inlined from this path — anything the
 * browser needs still has to live in `apps/web/.env`.
 */
dotenv.config({ path: "../../.env", quiet: true });

const nextConfig: NextConfig = {
  typedRoutes: true,
  reactCompiler: true,
};

export default nextConfig;
