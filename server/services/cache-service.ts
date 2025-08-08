import { db } from "../db";
import { cacheEntries } from "@shared/schema";
import { eq, and, lt, inArray } from "drizzle-orm";
import type { InsertCacheEntry } from "@shared/schema";

export class CacheService {
  // Set cache entry
  static async set(
    key: string,
    data: any,
    ttlSeconds: number = 3600,
    tags: string[] = []
  ): Promise<void> {
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);
    
    try {
      await db
        .insert(cacheEntries)
        .values({
          cacheKey: key,
          data,
          ttl: ttlSeconds,
          tags,
          expiresAt,
        })
        .onConflictDoUpdate({
          target: cacheEntries.cacheKey,
          set: {
            data,
            ttl: ttlSeconds,
            tags,
            expiresAt,
            lastAccessed: new Date(),
            hitCount: 0, // Reset on update
          },
        });
    } catch (error) {
      console.error('Cache set error:', error);
    }
  }

  // Get cache entry
  static async get<T = any>(key: string): Promise<T | null> {
    try {
      const [entry] = await db
        .select()
        .from(cacheEntries)
        .where(
          and(
            eq(cacheEntries.cacheKey, key),
            gt(cacheEntries.expiresAt, new Date())
          )
        );

      if (!entry) {
        return null;
      }

      // Update hit count and last accessed
      await db
        .update(cacheEntries)
        .set({
          hitCount: (entry.hitCount || 0) + 1,
          lastAccessed: new Date(),
        })
        .where(eq(cacheEntries.id, entry.id));

      return entry.data as T;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  // Delete cache entry
  static async delete(key: string): Promise<void> {
    try {
      await db
        .delete(cacheEntries)
        .where(eq(cacheEntries.cacheKey, key));
    } catch (error) {
      console.error('Cache delete error:', error);
    }
  }

  // Invalidate cache by tags
  static async invalidateByTags(tags: string[]): Promise<void> {
    try {
      // In PostgreSQL, we need to check if any of the tags match
      // This is a simplified approach - in production you'd use array operators
      await db
        .delete(cacheEntries)
        .where(
          // This is a placeholder - proper array overlap check would be needed
          inArray(cacheEntries.cacheKey, []) // Placeholder for tag-based deletion
        );
    } catch (error) {
      console.error('Cache invalidate by tags error:', error);
    }
  }

  // Clean up expired entries
  static async cleanup(): Promise<void> {
    try {
      await db
        .delete(cacheEntries)
        .where(lt(cacheEntries.expiresAt, new Date()));
    } catch (error) {
      console.error('Cache cleanup error:', error);
    }
  }

  // Get cache statistics
  static async getStats() {
    try {
      const stats = await db
        .select({
          totalEntries: count(cacheEntries.id),
          totalHits: sum(cacheEntries.hitCount),
        })
        .from(cacheEntries);

      return stats[0] || { totalEntries: 0, totalHits: 0 };
    } catch (error) {
      console.error('Cache stats error:', error);
      return { totalEntries: 0, totalHits: 0 };
    }
  }

  // Check if key exists and is not expired
  static async exists(key: string): Promise<boolean> {
    try {
      const [entry] = await db
        .select({ id: cacheEntries.id })
        .from(cacheEntries)
        .where(
          and(
            eq(cacheEntries.cacheKey, key),
            gt(cacheEntries.expiresAt, new Date())
          )
        );

      return !!entry;
    } catch (error) {
      console.error('Cache exists error:', error);
      return false;
    }
  }

  // Extend TTL for existing entry
  static async extend(key: string, additionalSeconds: number): Promise<boolean> {
    try {
      const [updated] = await db
        .update(cacheEntries)
        .set({
          expiresAt: new Date(Date.now() + additionalSeconds * 1000),
        })
        .where(
          and(
            eq(cacheEntries.cacheKey, key),
            gt(cacheEntries.expiresAt, new Date())
          )
        )
        .returning({ id: cacheEntries.id });

      return !!updated;
    } catch (error) {
      console.error('Cache extend error:', error);
      return false;
    }
  }
}

// Common cache keys and TTL constants
export const CacheKeys = {
  // Builder data
  BUILDER_PROFILE: (id: number) => `builder:profile:${id}`,
  BUILDER_PORTFOLIO: (id: number) => `builder:portfolio:${id}`,
  BUILDER_LIST: (location: string, page: number) => `builder:list:${location}:${page}`,
  
  // User data
  USER_PROFILE: (id: number) => `user:profile:${id}`,
  USER_PERMISSIONS: (id: number) => `user:permissions:${id}`,
  
  // Orders
  ORDER_DETAILS: (id: string) => `order:details:${id}`,
  USER_ORDERS: (userId: number) => `user:orders:${userId}`,
  
  // Statistics
  PLATFORM_STATS: 'platform:stats',
  BUILDER_STATS: (id: number) => `builder:stats:${id}`,
  
  // Search results
  BUILDER_SEARCH: (query: string, filters: string) => `search:builders:${query}:${filters}`,
  
  // Feature flags
  FEATURE_FLAGS: 'feature:flags',
} as const;

export const CacheTTL = {
  SHORT: 300, // 5 minutes
  MEDIUM: 1800, // 30 minutes
  LONG: 3600, // 1 hour
  VERY_LONG: 86400, // 24 hours
} as const;

export const CacheTags = {
  BUILDERS: 'builders',
  USERS: 'users',
  ORDERS: 'orders',
  PORTFOLIO: 'portfolio',
  STATS: 'stats',
  FEATURE_FLAGS: 'feature-flags',
} as const;

// Import required functions that were missing
import { count, sum, gt } from "drizzle-orm";