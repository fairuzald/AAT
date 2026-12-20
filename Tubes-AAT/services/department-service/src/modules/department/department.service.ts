import { cache } from '../../config';
import { ConflictError, NotFoundError } from '../../core/errors';
import type { DepartmentDAOType } from './department.dao';
import type {
  CreateDepartmentDTOType,
  DepartmentQueryDTOType,
  UpdateDepartmentDTOType,
} from './department.dto';
import { departmentRepository } from './department.repository';

const CACHE_TTL = 300; // 5 minutes

export class DepartmentService {
  private toDAO(dept: any): DepartmentDAOType {
    return {
      id: dept.id,
      name: dept.name,
      description: dept.description,
      code: dept.code,
      email: dept.email,
      phone: dept.phone,
      isActive: dept.isActive,
      createdAt: dept.createdAt?.toISOString() ?? new Date().toISOString(),
      updatedAt: dept.updatedAt?.toISOString() ?? new Date().toISOString(),
    };
  }

  private async invalidateCache(id: string): Promise<void> {
    await cache.delete(`dept:${id}`);

    // Invalidate all list caches (pagination variants)
    const keys = await cache.keys('dept:list:*');
    if (keys.length > 0) {
      await Promise.all(keys.map(key => cache.delete(key)));
    }
  }

  async create(data: CreateDepartmentDTOType): Promise<DepartmentDAOType> {
    const exists = await departmentRepository.findByCode(data.code);
    if (exists) throw new ConflictError('Department code already exists');

    const nameExists = await departmentRepository.findByName(data.name);
    if (nameExists) throw new ConflictError('Department name already exists');

    const created = await departmentRepository.create(data);
    await this.invalidateCache(created.id);
    return this.toDAO(created);
  }

  async getById(id: string): Promise<DepartmentDAOType> {
    const cached = await cache.get<DepartmentDAOType>(`dept:${id}`);
    if (cached) return cached;

    const dept = await departmentRepository.findById(id);
    if (!dept) throw new NotFoundError('Department');

    const dao = this.toDAO(dept);
    await cache.set(`dept:${id}`, dao, CACHE_TTL);
    return dao;
  }

  async update(
    id: string,
    data: UpdateDepartmentDTOType
  ): Promise<DepartmentDAOType> {
    const dept = await departmentRepository.findById(id);
    if (!dept) throw new NotFoundError('Department');

    // Check uniqueness if updating unique fields
    if (data.code && data.code !== dept.code) {
      const exists = await departmentRepository.findByCode(data.code);
      if (exists) throw new ConflictError('Department code already exists');
    }
    if (data.name && data.name !== dept.name) {
      const exists = await departmentRepository.findByName(data.name);
      if (exists) throw new ConflictError('Department name already exists');
    }

    const updated = await departmentRepository.update(id, data);
    if (!updated) throw new NotFoundError('Department');

    const dao = this.toDAO(updated);
    await this.invalidateCache(id);
    return dao;
  }

  async delete(id: string): Promise<void> {
    const deleted = await departmentRepository.delete(id);
    if (!deleted) throw new NotFoundError('Department');
    await this.invalidateCache(id);
  }

  async getMany(
    query: DepartmentQueryDTOType
  ): Promise<{ departments: DepartmentDAOType[]; total: number }> {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '10', 10);
    const isActive =
      query.isActive === 'true'
        ? true
        : query.isActive === 'false'
        ? false
        : undefined;

    // Only cache if no search and no filters (default list)
    const shouldCache = !query.search && isActive === undefined;
    const cacheKey = shouldCache ? `dept:list:page:${page}:limit:${limit}` : null;

    if (cacheKey) {
      const cached = await cache.get<{ departments: DepartmentDAOType[]; total: number }>(cacheKey);
      if (cached) return cached;
    }

    const { data, total } = await departmentRepository.findMany({
      page,
      limit,
      search: query.search,
      isActive,
    });

    const result = { departments: data.map(d => this.toDAO(d)), total };

    if (cacheKey) {
      await cache.set(cacheKey, result, CACHE_TTL);
    }

    return result;
  }
}

export const departmentService = new DepartmentService();
