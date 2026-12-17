import { z } from "zod";

const ServerEnv = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(20).optional(),
  OPENAI_API_KEY: z.string().min(10).optional(),
  OPENAI_MODEL: z.string().min(1).default("gpt-6-luna"),
  AI_DAILY_CAP_USD: z.coerce.number().positive().default(5),
  RESEND_API_KEY: z.string().min(10).optional(),
  EMAIL_FROM: z.string().min(3).default("Billtrim <onboarding@resend.dev>"),
});

export type ServerEnvT = z.infer<typeof ServerEnv>;

/** Hard ceiling from the assignment: a visitor must never be able to spend more than $5/day. */
export const MAX_DAILY_CAP_USD = 5;

let cached: ServerEnvT | null = null;

export function getEnv(): ServerEnvT {
  if (cached) return cached;
  const blank = (v: string | undefined) => (v && v.trim() !== "" ? v : undefined);
  const parsed = ServerEnv.safeParse({
    NEXT_PUBLIC_SITE_URL: blank(process.env.NEXT_PUBLIC_SITE_URL),
    SUPABASE_URL: blank(process.env.SUPABASE_URL),
    SUPABASE_SERVICE_ROLE_KEY: blank(process.env.SUPABASE_SERVICE_ROLE_KEY),
    OPENAI_API_KEY: blank(process.env.OPENAI_API_KEY),
    OPENAI_MODEL: blank(process.env.OPENAI_MODEL),
    AI_DAILY_CAP_USD: blank(process.env.AI_DAILY_CAP_USD),
    RESEND_API_KEY: blank(process.env.RESEND_API_KEY),
    EMAIL_FROM: blank(process.env.EMAIL_FROM),
  });
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Invalid environment configuration: ${issues}. See .env.example.`);
  }
  cached = { ...parsed.data, AI_DAILY_CAP_USD: Math.min(parsed.data.AI_DAILY_CAP_USD, MAX_DAILY_CAP_USD) };
  return cached;
}

export function resetEnvCache(): void {
  cached = null;
}
