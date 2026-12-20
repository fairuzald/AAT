import { and, desc, eq, inArray, lt, ne, sql } from 'drizzle-orm';
import { db } from '../../database/client';
import {
  reportAttachments,
  reports,
  reportUpvotes,
} from '../../database/schema/reports';
import type { ReportDAO } from './reports.dao';
import type {
  CreateReportInput,
  ReportQueryInput,
  UpdateReportInput,
} from './reports.dto';

export class ReportRepository {
  private mapToDAO(row: typeof reports.$inferSelect): ReportDAO {
    return {
      id: row.id,
      reporterId: row.reporterId,
      categoryId: row.categoryId,
      title: row.title,
      description: row.description,
      visibility: row.visibility as ReportDAO['visibility'],
      status: row.status as ReportDAO['status'],
      priority: row.priority as ReportDAO['priority'],
      locationLat: row.locationLat,
      locationLng: row.locationLng,
      locationAddress: row.locationAddress,
      upvoteCount: row.upvoteCount,
      reportActionComment: row.reportActionComment,
      isDeleted: row.isDeleted,
      createdAt: row.createdAt?.toISOString() ?? new Date().toISOString(),
      updatedAt: row.updatedAt?.toISOString() ?? new Date().toISOString(),
      resolvedAt: row.resolvedAt?.toISOString() ?? null,
      resolvedBy: row.resolvedBy,
      deletedAt: row.deletedAt?.toISOString() ?? null,
    };
  }

  async create(
    reporterId: string,
    data: CreateReportInput
  ): Promise<ReportDAO> {
    const [result] = await db
      .insert(reports)
      .values({
        reporterId,
        categoryId: data.categoryId,
        title: data.title,
        description: data.description,
        visibility: data.visibility,
        locationLat: data.locationLat,
        locationLng: data.locationLng,
        locationAddress: data.locationAddress,
      })
      .returning();

    if (data.attachmentIds && data.attachmentIds.length > 0) {
      await this.addAttachments(result.id, data.attachmentIds);
    }

    return this.mapToDAO(result);
  }

  async findById(id: string): Promise<ReportDAO | null> {
    const [result] = await db
      .select()
      .from(reports)
      .where(and(eq(reports.id, id), eq(reports.isDeleted, false)));
    if (!result) return null;
    return this.mapToDAO(result);
  }

  async findAll(query: ReportQueryInput) {
    const filters = [eq(reports.isDeleted, false)];
    if (query.status) filters.push(eq(reports.status, query.status));
    if (query.categoryId)
      filters.push(eq(reports.categoryId, query.categoryId));
    if (query.reporterId)
      filters.push(eq(reports.reporterId, query.reporterId));
    if (query.visibility)
      filters.push(eq(reports.visibility, query.visibility));

    const page = query.page || 1;
    const limit = query.limit || 10;
    const offset = (page - 1) * limit;

    const whereClause = and(...filters);

    const [data, countResult] = await Promise.all([
      db
        .select()
        .from(reports)
        .where(whereClause)
        .limit(limit)
        .offset(offset)
        .orderBy(desc(reports.createdAt)),
      db
        .select({ count: sql<number>`count(*)` })
        .from(reports)
        .where(whereClause),
    ]);

    return {
      data: data.map(this.mapToDAO.bind(this)),
      total: Number(countResult[0]?.count || 0),
    };
  }

  async update(
    id: string,
    data: UpdateReportInput,
    updatedBy?: string
  ): Promise<ReportDAO | null> {
    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (data.status) {
      updateData.status = data.status;
      if (data.status === 'resolved') {
        updateData.resolvedAt = new Date();
        if (updatedBy) updateData.resolvedBy = updatedBy;
      }
    }
    if (data.priority) updateData.priority = data.priority;
    if (data.reportActionComment)
      updateData.reportActionComment = data.reportActionComment;

    const [result] = await db
      .update(reports)
      .set(updateData)
      .where(eq(reports.id, id))
      .returning();

    if (!result) return null;

    return this.mapToDAO(result);
  }

  async softDelete(id: string): Promise<boolean> {
    const [result] = await db
      .update(reports)
      .set({ isDeleted: true, deletedAt: new Date(), updatedAt: new Date() })
      .where(eq(reports.id, id))
      .returning();
    return !!result;
  }

  async upvote(reportId: string, userId: string): Promise<boolean> {
    const [existing] = await db
      .select()
      .from(reportUpvotes)
      .where(
        and(
          eq(reportUpvotes.reportId, reportId),
          eq(reportUpvotes.userId, userId)
        )
      );

    if (existing) return false;

    await Promise.all([
      db.insert(reportUpvotes).values({ reportId, userId }),
      db
        .update(reports)
        .set({ upvoteCount: sql`${reports.upvoteCount} + 1` })
        .where(eq(reports.id, reportId)),
    ]);
    return true;
  }

  async removeUpvote(reportId: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(reportUpvotes)
      .where(
        and(
          eq(reportUpvotes.reportId, reportId),
          eq(reportUpvotes.userId, userId)
        )
      );

    if (result.rowCount && result.rowCount > 0) {
      await db
        .update(reports)
        .set({ upvoteCount: sql`${reports.upvoteCount} - 1` })
        .where(eq(reports.id, reportId));
      return true;
    }
    return false;
  }

  async addAttachments(
    reportId: string,
    attachmentIds: string[]
  ): Promise<void> {
    if (attachmentIds.length === 0) return;

    const values = attachmentIds.map(attachmentId => ({
      reportId,
      attachmentId,
    }));

    await db.insert(reportAttachments).values(values);
  }

  async getAttachmentIds(reportId: string): Promise<string[]> {
    const results = await db
      .select({ attachmentId: reportAttachments.attachmentId })
      .from(reportAttachments)
      .where(eq(reportAttachments.reportId, reportId));

    return results.map(r => r.attachmentId);
  }

  async removeAttachments(
    reportId: string,
    attachmentIds: string[]
  ): Promise<void> {
    if (attachmentIds.length === 0) return;

    await db
      .delete(reportAttachments)
      .where(
        and(
          eq(reportAttachments.reportId, reportId),
          inArray(reportAttachments.attachmentId, attachmentIds)
        )
      );
  }

  async replaceAttachments(
    reportId: string,
    attachmentIds: string[]
  ): Promise<void> {
    await db
      .delete(reportAttachments)
      .where(eq(reportAttachments.reportId, reportId));
    if (attachmentIds.length > 0) {
      await this.addAttachments(reportId, attachmentIds);
    }
  }

  async findExpiredReports(days: number): Promise<ReportDAO[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const results = await db
      .select()
      .from(reports)
      .where(
        and(
          eq(reports.isDeleted, false),
          ne(reports.status, 'resolved'),
          ne(reports.status, 'rejected'),
          ne(reports.priority, 'critical'),
          lt(reports.createdAt, cutoffDate)
        )
      );

    return results.map(this.mapToDAO.bind(this));
  }

  async getPerformanceStats() {
    const resolvedStats = await db
      .select({
        count: sql<number>`count(*)`,
        avgTime: sql<number>`avg(extract(epoch from (resolved_at - created_at)))`,
      })
      .from(reports)
      .where(eq(reports.status, 'resolved'));

    const officerStats = await db
      .select({
        officerId: reports.resolvedBy,
        count: sql<number>`count(*)`,
        avgTime: sql<number>`avg(extract(epoch from (resolved_at - created_at)))`,
      })
      .from(reports)
      .where(eq(reports.status, 'resolved'))
      .groupBy(reports.resolvedBy);

    return {
      totalResolved: Number(resolvedStats[0]?.count || 0),
      avgResolutionTimeSeconds: Number(resolvedStats[0]?.avgTime || 0),
      officerStats: officerStats.map(s => ({
        officerId: s.officerId,
        count: Number(s.count),
        avgTime: Number(s.avgTime),
      })),
    };
  }
}
