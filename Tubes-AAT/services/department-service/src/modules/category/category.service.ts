import { cache } from '../../config';
import { ConflictError, NotFoundError } from '../../core/errors';
import { departmentRepository } from '../department/department.repository';
import type {
  CategoryDAOType,
  CategoryDetailDAOType,
  CategoryListDAOType,
} from './category.dao';
import type {
  CategoryQueryDTOType,
  CreateCategoryDTOType,
  UpdateCategoryDTOType,
} from './category.dto';
import { categoryRepository } from './category.repository';

const CACHE_TTL = 300;

export class CategoryService {
  private toDAO(cat: any): CategoryDAOType {
    return {
      id: cat.id,
      name: cat.name,
      description: cat.description,
      departmentId: cat.departmentId,
      isActive: cat.isActive,
      createdAt: cat.createdAt?.toISOString() ?? new Date().toISOString(),
      updatedAt: cat.updatedAt?.toISOString() ?? new Date().toISOString(),
    };
  }

  private toListDAO(cat: any): CategoryListDAOType {
    return {
      id: cat.id,
      name: cat.name,
      description: cat.description,
      isActive: cat.isActive,
      createdAt: cat.createdAt?.toISOString() ?? new Date().toISOString(),
      updatedAt: cat.updatedAt?.toISOString() ?? new Date().toISOString(),
    };
  }

  private async invalidateCache(id: string): Promise<void> {
    await cache.delete(`cat:${id}`);
    await cache.delete(`cat:detail:${id}`);

    // Invalidate all list caches (pagination variants)
    const keys = await cache.keys('cat:list:*');
    if (keys.length > 0) {
      await Promise.all(keys.map(key => cache.delete(key)));
    }
  }

  async create(data: CreateCategoryDTOType): Promise<CategoryDAOType> {
    const dept = await departmentRepository.findById(data.departmentId);
    if (!dept) throw new NotFoundError('Department');

    const exists = await categoryRepository.findByNameAndDepartment(
      data.name,
      data.departmentId
    );
    if (exists)
      throw new ConflictError(
        'Category name already exists in this department'
      );

    const created = await categoryRepository.create(data);
    await this.invalidateCache(created.id);
    return this.toDAO(created);
  }

  async getById(id: string): Promise<CategoryDetailDAOType> {
    const cached = await cache.get<CategoryDetailDAOType>(`cat:detail:${id}`);
    if (cached) return cached;

    const cat = await categoryRepository.findById(id);
    if (!cat) throw new NotFoundError('Category');

    const dept = await departmentRepository.findById(cat.departmentId);
    if (!dept) throw new NotFoundError('Department');

    const dao: CategoryDetailDAOType = {
      id: cat.id,
      name: cat.name,
      description: cat.description,
      isActive: cat.isActive ?? true,
      department: {
        name: dept.name,
        description: dept.description,
        code: dept.code,
      },
      createdAt: cat.createdAt?.toISOString() ?? new Date().toISOString(),
      updatedAt: cat.updatedAt?.toISOString() ?? new Date().toISOString(),
    };

    await cache.set(`cat:detail:${id}`, dao, CACHE_TTL);
    return dao;
  }

  async update(
    id: string,
    data: UpdateCategoryDTOType
  ): Promise<CategoryDAOType> {
    const cat = await categoryRepository.findById(id);
    if (!cat) throw new NotFoundError('Category');

    if (data.departmentId && data.departmentId !== cat.departmentId) {
      const dept = await departmentRepository.findById(data.departmentId);
      if (!dept) throw new NotFoundError('Department');
    }

    if (data.name && data.name !== cat.name) {
      const checkDeptId = data.departmentId || cat.departmentId;
      const exists = await categoryRepository.findByNameAndDepartment(
        data.name,
        checkDeptId
      );
      if (exists)
        throw new ConflictError(
          'Category name already exists in this department'
        );
    }

    const updated = await categoryRepository.update(id, data);
    if (!updated) throw new NotFoundError('Category');

    const dao = this.toDAO(updated);
    await this.invalidateCache(id);
    return dao;
  }

  async delete(id: string): Promise<void> {
    const deleted = await categoryRepository.delete(id);
    if (!deleted) throw new NotFoundError('Category');
    await this.invalidateCache(id);
  }

  async getMany(
    query: CategoryQueryDTOType
  ): Promise<{ categories: CategoryListDAOType[]; total: number }> {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '10', 10);
    const isActive =
      query.isActive === 'true'
        ? true
        : query.isActive === 'false'
        ? false
        : undefined;

    // Only cache if no search, no filters, no departmentId (default list)
    const shouldCache = !query.search && isActive === undefined && !query.departmentId;
    const cacheKey = shouldCache ? `cat:list:page:${page}:limit:${limit}` : null;

    if (cacheKey) {
      const cached = await cache.get<{ categories: CategoryListDAOType[]; total: number }>(cacheKey);
      if (cached) return cached;
    }

    const { data, total } = await categoryRepository.findMany({
      page,
      limit,
      search: query.search,
      isActive,
      departmentId: query.departmentId,
    });

    const result = { categories: data.map(c => this.toListDAO(c)), total };

    if (cacheKey) {
      await cache.set(cacheKey, result, CACHE_TTL);
    }

    return result;
  }
}

export const categoryService = new CategoryService();
