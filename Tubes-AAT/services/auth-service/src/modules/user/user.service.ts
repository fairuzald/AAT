import { cache } from '../../config';
import { ConflictError, NotFoundError } from '../../core/errors';
import type { UserSelect } from '../../database/schema';
import type { UserDAOType, UserProfileDAOType } from './user.dao';
import type {
  CreateUserDTOType,
  UpdateUserDTOType,
  UserQueryDTOType,
} from './user.dto';
import { userRepository } from './user.repository';

const PROFILE_CACHE_TTL = 300;

export class UserService {
  private getProfileCacheKey(userId: string): string {
    return `user:profile:${userId}`;
  }

  private async invalidateProfileCache(userId: string): Promise<void> {
    await cache.delete(this.getProfileCacheKey(userId));
  }

  private toDAO(user: UserSelect): UserDAOType {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role!,
      departmentId: user.departmentId,
      isVerified: user.isVerified ?? false,
      isActive: user.isActive ?? true,
      createdAt: user.createdAt?.toISOString() ?? new Date().toISOString(),
      updatedAt: user.updatedAt?.toISOString() ?? new Date().toISOString(),
    };
  }

  private toProfileDAO(user: UserSelect): UserProfileDAOType {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role!,
      isVerified: user.isVerified ?? false,
    };
  }

  async create(data: CreateUserDTOType): Promise<UserDAOType> {
    const exists = await userRepository.emailExists(data.email);
    if (exists) {
      throw new ConflictError('Email already registered');
    }

    const user = await userRepository.create({
      email: data.email,
      password: data.password,
      fullName: data.fullName,
      phone: data.phone,
      role: data.role,
      departmentId: data.departmentId,
      isVerified: true,
    });

    return this.toDAO(user);
  }

  async getById(id: string): Promise<UserDAOType> {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User');
    }
    return this.toDAO(user);
  }

  async getProfile(id: string): Promise<UserProfileDAOType> {
    const cacheKey = this.getProfileCacheKey(id);
    const cached = await cache.get<UserProfileDAOType>(cacheKey);
    if (cached) return cached;

    const user = await userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User');
    }

    const profile = this.toProfileDAO(user);
    await cache.set(cacheKey, profile, PROFILE_CACHE_TTL);
    return profile;
  }

  async updateOwnProfile(
    id: string,
    data: Pick<UpdateUserDTOType, 'fullName' | 'phone'>
  ): Promise<UserProfileDAOType> {
    const user = await userRepository.update(id, {
      fullName: data.fullName,
      phone: data.phone,
    });

    if (!user) {
      throw new NotFoundError('User');
    }

    const profile = this.toProfileDAO(user);
    await cache.set(this.getProfileCacheKey(id), profile, PROFILE_CACHE_TTL);
    return profile;
  }

  async delete(id: string): Promise<void> {
    const deleted = await userRepository.softDelete(id);
    if (!deleted) {
      throw new NotFoundError('User');
    }
    await this.invalidateProfileCache(id);
  }

  async getMany(
    query: UserQueryDTOType
  ): Promise<{ users: UserDAOType[]; total: number }> {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '10', 10);
    const isActive =
      query.isActive === 'true'
        ? true
        : query.isActive === 'false'
        ? false
        : undefined;

    const { users, total } = await userRepository.findMany({
      page,
      limit,
      role: query.role,
      departmentId: query.departmentId,
      search: query.search,
      isActive,
    });

    return { users: users.map(u => this.toDAO(u)), total };
  }
}

export const userService = new UserService();
