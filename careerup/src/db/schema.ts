import { sql } from "drizzle-orm";
import { boolean, index, integer, jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import type { CvData } from "@/modules/cv/schema";
import type { CvAnalysis } from "@/modules/cv/analysis-schema";
import type { AnswerEvaluation, InterviewReport } from "@/modules/interviews/schema";

const at = (name: string) => timestamp(name, { withTimezone: true });
const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => at("created_at").notNull().defaultNow();

export const userRole = pgEnum("user_role", ["user", "admin"]);
export const planEnum = pgEnum("plan", ["free", "premium", "pro"]);
export const tokenType = pgEnum("token_type", ["verify_email", "reset_password"]);
export const cvTemplate = pgEnum("cv_template", ["essencial", "executivo", "lateral", "compacto"]);
export const aiFeature = pgEnum("ai_feature", ["interview", "cv_analysis"]);
export const usageStatus = pgEnum("usage_status", ["reserved", "succeeded", "failed"]);
export const interviewStatus = pgEnum("interview_status", ["in_progress", "evaluating", "completed"]);

export const resourceCategory = pgEnum("resource_category", ["carta", "email", "guia", "portefolio"]);

export const users = pgTable(
  "users",
  {
    id: id(),
    name: text("name").notNull(),
    email: text("email").notNull(), // sempre em minúsculas
    passwordHash: text("password_hash").notNull(),
    role: userRole("role").notNull().default("user"),
    targetRole: text("target_role"),
    emailVerifiedAt: at("email_verified_at"),
    suspendedAt: at("suspended_at"),
    termsAcceptedAt: at("terms_accepted_at").notNull().defaultNow(),
    stripeCustomerId: text("stripe_customer_id").unique(),
    grantedPlan: planEnum("granted_plan"),
    grantedUntil: at("granted_until"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("users_email_key").on(t.email), index("users_created_idx").on(t.createdAt)],
);

const userRef = () => uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" });

export const sessions = pgTable(
  "sessions",
  { id: text("id").primaryKey(), userId: userRef(), expiresAt: at("expires_at").notNull(), createdAt: createdAt() },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const authTokens = pgTable(
  "auth_tokens",
  { id: text("id").primaryKey(), userId: userRef(), type: tokenType("type").notNull(), expiresAt: at("expires_at").notNull() },
  (t) => [index("auth_tokens_user_idx").on(t.userId)],
);

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: at("reset_at").notNull(),
});

export const subscriptions = pgTable("subscriptions", {
  id: id(),
  userId: userRef().unique(),
  stripeSubscriptionId: text("stripe_subscription_id").notNull().unique(),
  plan: planEnum("plan").notNull(),
  status: text("status").notNull(),
  currentPeriodEnd: at("current_period_end"),
  cancelAt: at("cancel_at"),
  updatedAt: at("updated_at").notNull().defaultNow(),
});

export const stripeEvents = pgTable("stripe_events", {
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  processedAt: at("processed_at").notNull().defaultNow(),
});

export const cvs = pgTable(
  "cvs",
  {
    id: id(),
    userId: userRef(),
    title: text("title").notNull(),
    template: cvTemplate("template").notNull().default("essencial"),
    data: jsonb("data").$type<CvData>().notNull(),
    createdAt: createdAt(),
    updatedAt: at("updated_at").notNull().defaultNow(),
  },
  (t) => [index("cvs_user_idx").on(t.userId, t.updatedAt)],
);

export const cvAnalyses = pgTable(
  "cv_analyses",
  {
    id: id(),
    userId: userRef(),
    cvId: uuid("cv_id").notNull().references(() => cvs.id, { onDelete: "cascade" }),
    targetRole: text("target_role").notNull(),
    result: jsonb("result").$type<CvAnalysis>().notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("cv_analyses_cv_idx").on(t.cvId, t.createdAt)],
);

export const interviews = pgTable(
  "interviews",
  {
    id: id(),
    userId: userRef(),
    role: text("role").notNull(),
    level: text("level").notNull(),
    focus: text("focus").notNull(),
    jobDescription: text("job_description"),
    status: interviewStatus("status").notNull().default("in_progress"),
    evaluatingSince: at("evaluating_since"),
    score: integer("score"),
    report: jsonb("report").$type<InterviewReport>(),
    createdAt: createdAt(),
    completedAt: at("completed_at"),
  },
  (t) => [index("interviews_user_idx").on(t.userId, t.createdAt)],
);

export const interviewQuestions = pgTable(
  "interview_questions",
  {
    id: id(),
    interviewId: uuid("interview_id").notNull().references(() => interviews.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    question: text("question").notNull(),
    hint: text("hint").notNull(),
    answer: text("answer"),
    evaluation: jsonb("evaluation").$type<AnswerEvaluation>(),
  },
  (t) => [uniqueIndex("interview_questions_position_key").on(t.interviewId, t.position)],
);

export const aiUsage = pgTable(
  "ai_usage",
  {
    id: id(),
    userId: userRef(),
    feature: aiFeature("feature").notNull(),
    status: usageStatus("status").notNull().default("reserved"),
    inputTokens: integer("input_tokens").notNull().default(0),
    outputTokens: integer("output_tokens").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [index("ai_usage_quota_idx").on(t.userId, t.feature, t.createdAt)],
);

/** Registo do que a administração altera. Mantém-se mesmo que a conta visada seja apagada. */
export const adminActions = pgTable(
  "admin_actions",
  {
    id: id(),
    adminId: uuid("admin_id").references(() => users.id, { onDelete: "set null" }),
    targetUserId: uuid("target_user_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    detail: jsonb("detail").$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
    createdAt: createdAt(),
  },
  (t) => [index("admin_actions_target_idx").on(t.targetUserId, t.createdAt)],
);

export const resources = pgTable(
  "resources",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    category: resourceCategory("category").notNull(),
    summary: text("summary").notNull(),
    body: text("body").notNull(),
    /** Plano mínimo para ler o conteúdo. */
    access: planEnum("access").notNull().default("premium"),
    published: boolean("published").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: at("updated_at").notNull().defaultNow(),
  },
  (t) => [index("resources_list_idx").on(t.published, t.category)],
);

export type Resource = typeof resources.$inferSelect;
export type User = typeof users.$inferSelect;
export type Cv = typeof cvs.$inferSelect;
export type Interview = typeof interviews.$inferSelect;
export type InterviewQuestion = typeof interviewQuestions.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
