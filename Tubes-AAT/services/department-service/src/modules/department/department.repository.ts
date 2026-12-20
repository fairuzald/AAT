import { and, desc, eq, ilike, isNull, or } from 'drizzle-orm';
import { db } from '../../config';
import {
  departments,
  type DepartmentInsert,
  type DepartmentSelect,
} from '../../database/schema';

export class DepartmentRepository {
  async create(data: DepartmentInsert): Promise<DepartmentSelect> {
    const [created] = await db.insert(departments).values(data).returning();
    return created;
  }

  async update(
    id: string,
    data: Partial<DepartmentInsert>
  ): Promise<DepartmentSelect | undefined> {
    const [updated] = await db
      .update(departments)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(departments.id, id), isNull(departments.deletedAt)))
      .returning();
    return updated;
  }

  async findById(id: string): Promise<DepartmentSelect | undefined> {
    return await db.query.departments.findFirst({
      where: and(eq(departments.id, id), isNull(departments.deletedAt)),
    });
  }

  async findByCode(code: string): Promise<DepartmentSelect | undefined> {
    return await db.query.departments.findFirst({
      where: and(eq(departments.code, code), isNull(departments.deletedAt)),
    });
  }

  async findByName(name: string): Promise<DepartmentSelect | undefined> {
    return await db.query.departments.findFirst({
      where: and(eq(departments.name, name), isNull(departments.deletedAt)),
    });
  }

  async findByIds(ids: string[]): Promise<DepartmentSelect[]> {
    if (ids.length === 0) return [];
    return await db.query.departments.findMany({
      where: and(
        or(...ids.map(id => eq(departments.id, id))),
        isNull(departments.deletedAt)
      ),
    });
  }

  async delete(id: string): Promise<boolean> {
    const [deleted] = await db
      .update(departments)
      .set({ deletedAt: new Date() })
      .where(and(eq(departments.id, id), isNull(departments.deletedAt)))
      .returning();
    return !!deleted;
  }

  async findMany(params: {
    page: number;
    limit: number;
    search?: string;
    isActive?: boolean;
  }): Promise<{ data: DepartmentSelect[]; total: number }> {
    const { page, limit, search, isActive } = params;
    const offset = (page - 1) * limit;

    const conditions = [isNull(departments.deletedAt)];

    if (isActive !== undefined) {
      conditions.push(eq(departments.isActive, isActive));
    }

    if (search) {
      conditions.push(
        or(
          ilike(departments.name, `%${search}%`),
          ilike(departments.code, `%${search}%`)
        )!
      );
    }

    const where = and(...conditions);

    const data = await db.query.departments.findMany({
      where,
      limit,
      offset,
      orderBy: [desc(departments.createdAt)],
    });

    // In a real app we'd need a separate count query or use SQL count
    // For simplicity using array length of a slightly broader query or separate count
    // Drizzle count:
    const allItems = await db
      .select({ id: departments.id })
      .from(departments)
      .where(where);

    const total = allItems.length;

    return { data, total };
  }
}

export const departmentRepository = new DepartmentRepository();
