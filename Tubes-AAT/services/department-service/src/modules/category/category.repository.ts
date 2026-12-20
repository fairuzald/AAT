import { and, desc, eq, ilike, isNull, or } from 'drizzle-orm';
import { db } from '../../config';
import {
  categories,
  type CategoryInsert,
  type CategorySelect,
} from '../../database/schema';

export class CategoryRepository {
  async create(data: CategoryInsert): Promise<CategorySelect> {
    const [created] = await db.insert(categories).values(data).returning();
    return created;
  }

  async update(
    id: string,
    data: Partial<CategoryInsert>
  ): Promise<CategorySelect | undefined> {
    const [updated] = await db
      .update(categories)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(categories.id, id), isNull(categories.deletedAt)))
      .returning();
    return updated;
  }

  async findById(id: string): Promise<CategorySelect | undefined> {
    return await db.query.categories.findFirst({
      where: and(eq(categories.id, id), isNull(categories.deletedAt)),
    });
  }

  async findByNameAndDepartment(
    name: string,
    departmentId: string
  ): Promise<CategorySelect | undefined> {
    return await db.query.categories.findFirst({
      where: and(
        eq(categories.name, name),
        eq(categories.departmentId, departmentId),
        isNull(categories.deletedAt)
      ),
    });
  }

  async findByIds(ids: string[]): Promise<CategorySelect[]> {
    if (ids.length === 0) return [];
    return await db.query.categories.findMany({
      where: and(
        or(...ids.map(id => eq(categories.id, id))),
        isNull(categories.deletedAt)
      ),
    });
  }

  async delete(id: string): Promise<boolean> {
    const [deleted] = await db
      .update(categories)
      .set({ deletedAt: new Date() })
      .where(and(eq(categories.id, id), isNull(categories.deletedAt)))
      .returning();
    return !!deleted;
  }

  async findMany(params: {
    page: number;
    limit: number;
    search?: string;
    isActive?: boolean;
    departmentId?: string;
  }): Promise<{ data: CategorySelect[]; total: number }> {
    const { page, limit, search, isActive, departmentId } = params;
    const offset = (page - 1) * limit;

    const conditions = [isNull(categories.deletedAt)];

    if (isActive !== undefined) {
      conditions.push(eq(categories.isActive, isActive));
    }

    if (departmentId) {
      conditions.push(eq(categories.departmentId, departmentId));
    }

    if (search) {
      conditions.push(ilike(categories.name, `%${search}%`));
    }

    const where = and(...conditions);

    const data = await db.query.categories.findMany({
      where,
      limit,
      offset,
      orderBy: [desc(categories.createdAt)],
    });

    const allItems = await db
      .select({ id: categories.id })
      .from(categories)
      .where(where);

    const total = allItems.length;

    return { data, total };
  }
}

export const categoryRepository = new CategoryRepository();
