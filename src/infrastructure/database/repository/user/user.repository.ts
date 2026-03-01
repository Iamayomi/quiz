import { Injectable, Inject } from "@nestjs/common";
import { DRIZZLE_DB } from "@/config";
import type { DrizzleDb } from "../../database.types";
import {
  eq,
  and,
  ilike,
  or,
  count,
  asc,
  desc,
  SQL,
  gte,
  lte,
  like,
  isNull,
  getTableColumns,
  arrayContains,
} from "drizzle-orm";
import { BaseRepository } from "../../base";
import { usersTable } from "../../schema";
import { NewUser, User as UserRow } from "../../types";
import { Role, UserStatus, resolveLanguageOptions } from "@/common";
import { User as UserEntity } from "@/domain/user/entities";
import { CreateUserInput, UserProps } from "@/domain/user/interfaces";

@Injectable()
export class UserRepository extends BaseRepository<
  typeof usersTable,
  UserRow,
  NewUser
> {
  constructor(@Inject(DRIZZLE_DB) db: DrizzleDb) {
    super(db, usersTable);
  }

  private toEntity(row: UserRow | null): UserEntity | null {
    if (!row) return null;
    const props: UserProps = {
      id: row.id,
      email: row.email,
      full_name: row.fullName,
      username: row.username,
      phone: row.phone,
      roles: row.roles,
      avatar_url: row.avatarUrl,
      password_hash: row.passwordHash ?? null,
      is_email_verified: row.isEmailVerified,
      status: row.status,
      year_of_exams: row.yearOfExams ?? null,
      department: row.department ?? null,
      provider: row.provider,
      provider_id: row.providerId ?? null,
      language: resolveLanguageOptions(row.language),
      appearance: row.appearance ?? null,
      notification: row.notification ?? null,
      is_subscribed: row.isSubscribed ?? false,
      last_login_at: row.lastLoginAt ?? null,
      deleted_at: row.deletedAt ?? null,
      created_at: row.createdAt,
      updated_at: row.updatedAt,
    };
    return UserEntity.fromPersistence(props);
  }

  private toUpdatePayload(patch: Partial<UserProps>): Partial<NewUser> {
    const update: Partial<NewUser> = {};
    if (patch.email !== undefined) update.email = patch.email;
    if (patch.full_name !== undefined) update.fullName = patch.full_name;
    if (patch.username !== undefined) update.username = patch.username;
    if (patch.phone !== undefined) update.phone = patch.phone;
    if (patch.roles !== undefined) update.roles = patch.roles;
    if (patch.avatar_url !== undefined) update.avatarUrl = patch.avatar_url;
    if (patch.password_hash !== undefined)
      update.passwordHash = patch.password_hash;
    if (patch.is_email_verified !== undefined)
      update.isEmailVerified = patch.is_email_verified;
    if (patch.status !== undefined) update.status = patch.status;
    if (patch.year_of_exams !== undefined)
      update.yearOfExams = patch.year_of_exams;
    if (patch.department !== undefined) update.department = patch.department;
    if (patch.provider !== undefined) update.provider = patch.provider;
    if (patch.provider_id !== undefined) update.providerId = patch.provider_id;
    if (patch.language !== undefined) {
      update.language = resolveLanguageOptions(patch.language);
    }
    if (patch.appearance !== undefined) update.appearance = patch.appearance;
    if (patch.notification !== undefined) update.notification = patch.notification;
    if (patch.is_subscribed !== undefined)
      update.isSubscribed = patch.is_subscribed;
    if (patch.last_login_at !== undefined)
      update.lastLoginAt = patch.last_login_at;
    if (patch.deleted_at !== undefined) update.deletedAt = patch.deleted_at;
    return update;
  }

  // ─────────────────────────────────────────────────────────────
  // FINDERS
  // ─────────────────────────────────────────────────────────────
  async findById(id: string | number): Promise<UserEntity | null> {
    return this.toEntity(await super.findById(id));
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.toEntity(await this.findOne(eq(usersTable.email, email)));
  }

  async findByUsername(username: string): Promise<UserEntity | null> {
    return this.toEntity(await this.findOne(eq(usersTable.username, username)));
  }

  async findByPhone(phoneNumber: string): Promise<UserEntity | null> {
    return this.toEntity(await this.findOne(eq(usersTable.phone, phoneNumber)));
  }

  async findByRole(role: string): Promise<UserEntity | null> {
    return this.toEntity(
      await this.findOne(arrayContains(usersTable.roles, [role as Role]))
    );
  }

  async findByProvider(
    provider: string,
    providerId: string
  ): Promise<UserEntity | null> {
    return this.toEntity(
      await this.findOne(
        and(
          eq(usersTable.provider, provider as any),
          eq(usersTable.providerId, providerId)
        )
      )
    );
  }

  async findByEmailOrUsername(identifier: string): Promise<UserEntity | null> {
    return this.toEntity(
      await this.findOne(
        or(
          eq(usersTable.email, identifier),
          eq(usersTable.username, identifier)
        )
      )
    );
  }

  // ─────────────────────────────────────────────────────────────
  // CREATE / UPDATE
  // ─────────────────────────────────────────────────────────────
  async createUser(data: CreateUserInput): Promise<UserEntity> {
    const entity = UserEntity.createForSignup(data);
    return this.createEntity(entity);
  }

  async createEntity(entity: UserEntity): Promise<UserEntity> {
    const row = await super.create({
      email: entity.email,
      fullName: entity.fullName,
      username: entity.username ?? null,
      phone: entity.phone ?? null,
      roles: entity.roles,
      avatarUrl: entity.avatarUrl ?? null,
      passwordHash: entity.passwordHash ?? null,
      isEmailVerified: entity.isEmailVerified,
      status: entity.status,
      yearOfExams: entity.yearOfExams ?? null,
      department: entity.department ?? null,
      provider: entity.provider,
      providerId: entity.providerId ?? null,
      language: entity.language,
      appearance: entity.appearance ?? null,
      notification: entity.notification ?? null,
      isSubscribed: entity.isSubscribed,
      lastLoginAt: entity.lastLoginAt ?? null,
      deletedAt: entity.deletedAt ?? null,
    } as any);

    return this.toEntity(row)!;
  }

  async verifyEmail(userId: string): Promise<UserEntity | null> {
    return await this.updateById(userId, { is_email_verified: true });
  }

  async suspendUser(userId: string): Promise<UserEntity | null> {
    return await this.updateById(userId, { status: UserStatus.SUSPENDED });
  }

  async activateUser(userId: string): Promise<UserEntity | null> {
    return await this.updateById(userId, { status: UserStatus.ACTIVE });
  }

  /**
   * Find users with pagination, filters, search, sort
   */
  async findUsersWithPagination({
    page = 1,
    limit = 10,
    filters = {},
    search,
    sort = { created_at: "desc" },
  }: {
    page?: number;
    limit?: number;
    filters?: Record<string, any>;
    search?: { or: Array<Record<string, any>> };
    sort?: Record<string, "asc" | "desc">;
  }) {
    const conditions: SQL[] = [];
    const tableColumns = getTableColumns(usersTable);

    const toCamelKey = (key: string) =>
      key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());

    const normalizeFilterValue = (value: any) => {
      if (!value || typeof value !== "object" || Array.isArray(value)) {
        return { value, op: "eq" } as const;
      }

      if (value.$gte !== undefined || value.$lte !== undefined) {
        return { value, op: "range" } as const;
      }

      if (value.like !== undefined) {
        return { value: value.like, op: "like" } as const;
      }

      return { value, op: "eq" } as const;
    };

    // Apply filters
    for (const [rawKey, rawValue] of Object.entries(filters)) {
      const key = toCamelKey(rawKey);
      const column = tableColumns[key as keyof typeof tableColumns];
      if (!column) continue;

      if (rawKey === "roles") {
        if (rawValue !== null && rawValue !== undefined) {
          const roles = Array.isArray(rawValue) ? rawValue : [rawValue];
          conditions.push(arrayContains(usersTable.roles, roles as Role[]));
        }
        continue;
      }

      const normalized = normalizeFilterValue(rawValue);

      if (normalized.op === "range") {
        if (normalized.value?.$gte !== undefined) {
          conditions.push(gte(column as any, normalized.value.$gte));
        }
        if (normalized.value?.$lte !== undefined) {
          conditions.push(lte(column as any, normalized.value.$lte));
        }
        continue;
      }

      if (normalized.op === "like") {
        conditions.push(like(column as any, String(normalized.value)));
        continue;
      }

      if (normalized.value === null) {
        conditions.push(isNull(column));
      } else {
        conditions.push(eq(column, normalized.value));
      }
    }

    // Apply search
    if (search?.or) {
      const orClauses = search.or
        .map(cond => {
          const [field, rawVal] = Object.entries(cond)[0];
          const column =
            tableColumns[toCamelKey(field) as keyof typeof tableColumns];
          if (!column) return undefined;

          const value =
            typeof rawVal === "object" && rawVal !== null && "like" in rawVal
              ? (rawVal as any).like
              : rawVal;
          if (value === undefined || value === null) return undefined;
          return like(column, `%${value}%`);
        })
        .filter((clause): clause is SQL => clause !== undefined);

      if (orClauses.length > 0) {
        conditions.push(or(...orClauses));
      }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Count total
    const [{ count: total }] = await this.db
      .select({ count: count() })
      .from(usersTable)
      .where(whereClause);

    // Build query for items
    // Apply sort
    const sortClauses: SQL[] = [];
    for (const [rawKey, direction] of Object.entries(sort)) {
      const key = toCamelKey(rawKey);
      const column = tableColumns[key as keyof typeof tableColumns];
      if (column) {
        sortClauses.push(direction === "asc" ? asc(column) : desc(column));
      }
    }

    const baseQuery = this.db.select().from(usersTable).where(whereClause);

    const query =
      sortClauses.length > 0 ? baseQuery.orderBy(...sortClauses) : baseQuery;

    // Pagination
    const offset = (page - 1) * limit;

    const items = await query.limit(limit).offset(offset).execute();

    return {
      items: items.map(row => this.toEntity(row)!),
      total: Number(total),
      page,
      limit,
      totalPages: Math.ceil(Number(total) / limit),
      hasNext: page * limit < Number(total),
      hasPrev: page > 1,
    };
  }

  async updateById(
    id: string | number,
    patch: Partial<UserProps>
  ): Promise<UserEntity | null> {
    const row = await super.updateById(id, this.toUpdatePayload(patch));
    return this.toEntity(row);
  }

  async updateAvatar(userId: string, avatarUrl: string): Promise<void> {
    await this.updateById(userId, { avatar_url: avatarUrl });
  }

  async softDeleteUser(userId: string): Promise<void> {
    await this.updateById(userId, {
      status: UserStatus.DELETED,
      deleted_at: new Date(),
    });
  }

  async deleteUser(userId: string): Promise<void> {
    await this.hardDelete(userId);
  }

  async updateUserDetails(
    id: string,
    data: Partial<UserProps>
  ): Promise<UserEntity> {
    const updatedUser = await this.updateById(id, data);

    if (!updatedUser) {
      throw new Error("User not found");
    }

    return updatedUser;
  }

  async adminUpdateUser(
    userId: string,
    data: Partial<UserProps>
  ): Promise<UserEntity> {
    const updated = await this.updateById(userId, data);
    if (!updated) {
      throw new Error("User not found");
    }
    return updated;
  }

  /**
   * mark password set
   */
  async markPasswordSet(id: string): Promise<void> {
    await this.updateById(id, {
      status: UserStatus.PASSWORD_SET,
    });
  }

  async updatePassword(id: string, password: string): Promise<void> {
    await this.updateById(id, {
      password_hash: password,
    });
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.updateById(id, {
      last_login_at: new Date(),
    });
  }

  async countStudents(): Promise<number> {
    return this.count(arrayContains(usersTable.roles, [Role.STUDENT]));
  }

  async countStudentsByStatus(status: UserStatus): Promise<number> {
    return this.count(
      and(
        arrayContains(usersTable.roles, [Role.STUDENT]),
        eq(usersTable.status, status)
      )
    );
  }

  async countPremiumStudents(): Promise<number> {
    return this.count(
      and(
        arrayContains(usersTable.roles, [Role.STUDENT]),
        eq(usersTable.isSubscribed, true)
      )
    );
  }

  // ─────────────────────────────────────────────────────────────
  // SEARCH & LIST
  // ─────────────────────────────────────────────────────────────
  async searchUsers(query: string, limit = 20) {
    const rows = await this.findMany(
      or(
        ilike(usersTable.email, `%${query}%`),
        ilike(usersTable.fullName, `%${query}%`),
        ilike(usersTable.username, `%${query}%`)
      ),
      {
        limit,
      }
    );
    return rows.map(row => this.toEntity(row)!);
  }

  async getActiveUsers(page = 1, limit = 20) {
    const result = await this.paginate({
      page,
      limit,
      where: and(eq(usersTable.status, UserStatus.ACTIVE)),
      orderBy: [{ column: "createdAt", direction: "desc" }],
    });
    return {
      ...result,
      items: result.items.map(row => this.toEntity(row)!),
    };
  }
}
