import { InferSelectModel, InferInsertModel } from "drizzle-orm";
import { usersTable } from "@/infrastructure/database/schema";

export type User = InferSelectModel<typeof usersTable>;
export type NewUser = InferInsertModel<typeof usersTable>;
export type UserStatus = "ACTIVE" | "SUSPENDED" | "DELETED";
export type AuthProvider = "EMAIL" | "GOOGLE" | "APPLE";
export type Department = "ART" | "SCIENCE" | "COMMERCIAL";
