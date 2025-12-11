import { Injectable, Inject } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq, and, ilike, or } from 'drizzle-orm';
import { BaseRepository } from '../base';
import { usersTable } from '../schema';
import { User } from '../types';
import { PROFILE_IMGS_COLLECTIONS_LIST, PROFILE_IMGS_NAME_LIST } from '@common/constants';

@Injectable()
export class UserRepository extends BaseRepository<typeof usersTable, User> {
  constructor(@Inject('DRIZZLE') db: NodePgDatabase) {
    super(db, usersTable);
  }

  // ─────────────────────────────────────────────────────────────
  // FINDERS
  // ─────────────────────────────────────────────────────────────
  async findById(id: number): Promise<User | null> {
    return this.findById(id); // already in BaseRepository, but typed
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.findOne(eq(usersTable.email, email));
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.findOne(eq(usersTable.username, username));
  }

  async findByProvider(provider: string, providerId: string): Promise<User | null> {
    return this.findOne(
      and(
        eq(usersTable.provider, provider as any),
        eq(usersTable.providerId, providerId),
      ),
    );
  }

  async findByEmailOrUsername(identifier: string): Promise<User | null> {
    return this.findOne(
      or(
        eq(usersTable.email, identifier),
        eq(usersTable.username, identifier),
      ),
    );
  }

  // ─────────────────────────────────────────────────────────────
  // CREATE / UPDATE
  // ─────────────────────────────────────────────────────────────
  async createUser(data: {
    email: string;
    fullName: string;
    passwordHash?: string;
    username?: string;
    phone?: string;
    yearOfExams?: number;
    department?: string;
    provider?: 'EMAIL' | 'GOOGLE' | 'APPLE';
    providerId?: string;
  }): Promise<User> {
    const [user] = await this.db
      .insert(usersTable)
      .values({
        email: data.email,
        fullName: data.fullName,
        passwordHash: data.passwordHash || null,
        username: data.username || null,
        phone: data.phone || null,
        avatarUrl: `https://api.dicebear.com/6.x/${PROFILE_IMGS_COLLECTIONS_LIST[Math.floor(Math.random() * PROFILE_IMGS_COLLECTIONS_LIST?.length)]}/svg?seed=${PROFILE_IMGS_NAME_LIST[Math.floor(Math.random() * PROFILE_IMGS_NAME_LIST?.length)]}` || null,
        yearOfExams: data.yearOfExams || null,
        department: data.department || null,
        provider: data.provider || 'EMAIL',
        providerId: data.providerId || null,
        isEmailVerified: data.provider !== 'EMAIL', // auto-verify social logins
      })
      .returning();

    return user;
  }

  async updateLastLogin(userId: number): Promise<void> {
    await this.updateById(userId, {
      lastLoginAt: new Date(),
    });
  }

  async verifyEmail(userId: number): Promise<User | null> {
    return this.updateById(userId, { isEmailVerified: true });
  }

  async upgradeToPro(userId: number): Promise<User | null> {
    return this.updateById(userId, { isPro: true });
  }

  async suspendUser(userId: number): Promise<User | null> {
    return this.updateById(userId, { status: 'SUSPENDED' });
  }

  async activateUser(userId: number): Promise<User | null> {
    return this.updateById(userId, { status: 'ACTIVE' });
  }

  // ─────────────────────────────────────────────────────────────
  // SEARCH & LIST
  // ─────────────────────────────────────────────────────────────
  async searchUsers(query: string, limit = 20) {
    return this.findMany(
      or(
        ilike(usersTable.email, `%${query}%`),
        ilike(usersTable.fullName, `%${query}%`),
        ilike(usersTable.username, `%${query}%`),
      ),
      {
        limit,
      },
    );
  }

  async getActiveUsers(page = 1, limit = 20) {
    return this.paginate({
      page,
      limit,
      where: and(
        eq(usersTable.status, 'ACTIVE'),
      ),
      orderBy: [{ column: 'createdAt', direction: 'desc' }],
    });
  }

  async getProUsers() {
    return this.findMany(eq(usersTable.isPro, true));
  }
}