import bcrypt from 'bcryptjs';
import { and, count, desc, eq, ilike, or } from 'drizzle-orm';
import { db, env } from '../../config';
import { users, type UserInsert, type UserSelect } from '../../database/schema';
import type { UserRole } from './user.enum';

export class UserRepository {
  async create(
    data: Omit<UserInsert, 'passwordHash'> & { password: string }
  ): Promise<UserSelect> {
    const passwordHash = await bcrypt.hash(
      data.password,
      env.BCRYPT_SALT_ROUNDS
    );
    const [user] = await db
      .insert(users)
      .values({
        email: data.email.toLowerCase(),
        passwordHash,
        fullName: data.fullName,
        phone: data.phone,
        role: data.role,
        departmentId: data.departmentId,
        isVerified: data.isVerified,
      })
      .returning();
    return user;
  }

  async findById(id: string): Promise<UserSelect | null> {
    const [user] = await db
      .select()
      .from(users)
      .where(and(eq(users.id, id), eq(users.isDeleted, false)));
    return user || null;
  }

  async findByEmail(email: string): Promise<UserSelect | null> {
    const [user] = await db
      .select()
      .from(users)
      .where(
        and(eq(users.email, email.toLowerCase()), eq(users.isDeleted, false))
      );
    return user || null;
  }

  async emailExists(email: string): Promise<boolean> {
    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email.toLowerCase()));
    return !!user;
  }

  async verifyPassword(user: UserSelect, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.passwordHash);
  }

  async update(
    id: string,
    data: Partial<Omit<UserInsert, 'passwordHash'>>
  ): Promise<UserSelect | null> {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(users.id, id), eq(users.isDeleted, false)))
      .returning();
    return user || null;
  }

  async updatePassword(id: string, newPassword: string): Promise<boolean> {
    const passwordHash = await bcrypt.hash(newPassword, env.BCRYPT_SALT_ROUNDS);
    const result = await db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(and(eq(users.id, id), eq(users.isDeleted, false)));
    return (result.rowCount ?? 0) > 0;
  }

  async verifyEmail(id: string): Promise<boolean> {
    const result = await db
      .update(users)
      .set({ isVerified: true, updatedAt: new Date() })
      .where(and(eq(users.id, id), eq(users.isDeleted, false)));
    return (result.rowCount ?? 0) > 0;
  }

  async softDelete(id: string): Promise<boolean> {
    const result = await db
      .update(users)
      .set({ isDeleted: true, isActive: false, updatedAt: new Date() })
      .where(eq(users.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async findMany(options: {
    page: number;
    limit: number;
    role?: UserRole;
    departmentId?: string;
    search?: string;
    isActive?: boolean;
  }): Promise<{ users: UserSelect[]; total: number }> {
    const { page, limit, role, departmentId, search, isActive } = options;
    const offset = (page - 1) * limit;

    const conditions = [eq(users.isDeleted, false)];

    if (role) {
      conditions.push(eq(users.role, role));
    }

    if (departmentId) {
      conditions.push(eq(users.departmentId, departmentId));
    }

    if (isActive !== undefined) {
      conditions.push(eq(users.isActive, isActive));
    }

    if (search) {
      conditions.push(
        or(
          ilike(users.fullName, `%${search}%`),
          ilike(users.email, `%${search}%`)
        ) ?? eq(users.id, users.id)
      );
    }

    const whereClause = and(...conditions);

    const [countResult] = await db
      .select({ count: count() })
      .from(users)
      .where(whereClause);

    const userList = await db
      .select()
      .from(users)
      .where(whereClause)
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);

    return { users: userList, total: countResult?.count ?? 0 };
  }
}

export const userRepository = new UserRepository();
