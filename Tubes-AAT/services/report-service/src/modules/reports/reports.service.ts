import { EventTypes, cache, env, publishEvent } from '../../config';
import { ConflictError, NotFoundError } from '../../core/errors';
import type { PaginationMeta } from '../../core/response';
import type { ReportDAO, ReportWithAttachmentsDAO } from './reports.dao';
import type {
  CreateReportInput,
  ReportQueryInput,
  UpdateReportInput,
} from './reports.dto';
import { ReportRepository } from './reports.repository';

const CACHE_TTL = 300;
const CACHE_PREFIX = 'reports';

export class ReportService {
  private repository: ReportRepository;

  constructor() {
    this.repository = new ReportRepository();
  }

  async createReport(
    reporterId: string,
    data: CreateReportInput
  ): Promise<ReportWithAttachmentsDAO> {
    const report = await this.repository.create(reporterId, data);
    await this.invalidateListCache();

    const attachmentIds = data.attachmentIds || [];

    publishEvent(EventTypes.REPORT_CREATED, {
      eventType: EventTypes.REPORT_CREATED,
      reportId: report.id,
      reporterId: report.reporterId,
      timestamp: new Date().toISOString(),
      data: {
        categoryId: report.categoryId,
        title: report.title,
        visibility: report.visibility,
        attachmentIds,
      },
    });

    return { ...report, attachmentIds };
  }

  async getReportById(id: string): Promise<ReportWithAttachmentsDAO> {
    const cacheKey = `${CACHE_PREFIX}:${id}`;
    const cached = await cache.get<ReportWithAttachmentsDAO>(cacheKey);
    if (cached) return cached;

    const report = await this.repository.findById(id);
    if (!report) throw new NotFoundError('Report');

    const attachmentIds = await this.repository.getAttachmentIds(id);
    const result = { ...report, attachmentIds };

    if (result.visibility === 'anonim') {
      result.reporterId = '00000000-0000-0000-0000-000000000000';
    }

    await cache.set(cacheKey, result, CACHE_TTL);
    return result;
  }

  async getAllReports(
    query: ReportQueryInput
  ): Promise<{ data: ReportDAO[]; meta: PaginationMeta }> {
    const cacheKey = `${CACHE_PREFIX}:list:${JSON.stringify(query)}`;

    if (query.visibility === 'public' || !query.visibility) {
      const cached = await cache.get<{
        data: ReportDAO[];
        meta: PaginationMeta;
      }>(cacheKey);
      if (cached) return cached;
    }

    const { data, total } = await this.repository.findAll(query);
    const totalPages = Math.ceil(total / (query.limit || 10));

    const maskedData = data.map(report => {
      if (report.visibility === 'anonim') {
        return {
          ...report,
          reporterId: '00000000-0000-0000-0000-000000000000',
        };
      }
      return report;
    });

    const result = {
      data: maskedData,
      meta: {
        totalItems: total,
        page: query.page || 1,
        limit: query.limit || 10,
        totalPages,
        hasNextPage: (query.page || 1) < totalPages,
        hasPrevPage: (query.page || 1) > 1,
      },
    };

    if (query.visibility === 'public' || !query.visibility) {
      await cache.set(cacheKey, result, CACHE_TTL);
    }

    return result;
  }

  async updateReport(
    id: string,
    data: UpdateReportInput,
    updatedBy?: string
  ): Promise<ReportWithAttachmentsDAO> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundError('Report');

    const oldStatus = existing.status;
    const result = await this.repository.update(id, data, updatedBy);
    if (!result) throw new NotFoundError('Report');

    await cache.delete(`${CACHE_PREFIX}:${id}`);
    await this.invalidateListCache();

    const attachmentIds = await this.repository.getAttachmentIds(id);

    if (data.status && data.status !== oldStatus) {
      publishEvent(EventTypes.REPORT_STATUS_CHANGED, {
        eventType: EventTypes.REPORT_STATUS_CHANGED,
        reportId: result.id,
        reporterId: result.reporterId,
        timestamp: new Date().toISOString(),
        data: {
          oldStatus,
          newStatus: data.status,
          updatedBy,
          comment: data.reportActionComment,
        },
      });
    } else {
      publishEvent(EventTypes.REPORT_UPDATED, {
        eventType: EventTypes.REPORT_UPDATED,
        reportId: result.id,
        reporterId: result.reporterId,
        timestamp: new Date().toISOString(),
        data: { changes: data, updatedBy },
      });
    }

    return { ...result, attachmentIds };
  }

  async escalateReport(
    id: string,
    escalatedBy: string,
    reason: string
  ): Promise<ReportWithAttachmentsDAO> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundError('Report');

    const result = await this.repository.update(id, { priority: 'critical' });
    if (!result) throw new NotFoundError('Report');

    await cache.delete(`${CACHE_PREFIX}:${id}`);
    await this.invalidateListCache();

    const attachmentIds = await this.repository.getAttachmentIds(id);

    publishEvent(EventTypes.REPORT_ESCALATED, {
      eventType: EventTypes.REPORT_ESCALATED,
      reportId: result.id,
      reporterId: result.reporterId,
      timestamp: new Date().toISOString(),
      data: { escalatedBy, reason, newPriority: 'critical' },
    });

    return { ...result, attachmentIds };
  }

  async deleteReport(id: string): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundError('Report');

    const result = await this.repository.softDelete(id);
    if (!result) throw new NotFoundError('Report');

    await cache.delete(`${CACHE_PREFIX}:${id}`);
    await this.invalidateListCache();

    publishEvent(EventTypes.REPORT_DELETED, {
      eventType: EventTypes.REPORT_DELETED,
      reportId: id,
      reporterId: existing.reporterId,
      timestamp: new Date().toISOString(),
      data: {},
    });
  }

  async upvoteReport(id: string, userId: string): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundError('Report');

    const result = await this.repository.upvote(id, userId);
    if (!result) throw new ConflictError('Already upvoted');

    await cache.delete(`${CACHE_PREFIX}:${id}`);

    const updatedReport = await this.repository.findById(id);
    const newUpvoteCount = updatedReport?.upvoteCount || 0;

    if (
      newUpvoteCount >= env.UPVOTE_NOTIFICATION_THRESHOLD &&
      newUpvoteCount % env.UPVOTE_NOTIFICATION_THRESHOLD === 0
    ) {
      publishEvent(EventTypes.REPORT_UPVOTED, {
        eventType: EventTypes.REPORT_UPVOTED,
        reportId: id,
        reporterId: existing.reporterId,
        timestamp: new Date().toISOString(),
        data: {
          upvotedBy: userId,
          totalUpvotes: newUpvoteCount,
          thresholdReached: true,
        },
      });
    }
  }

  async removeUpvote(id: string, userId: string): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundError('Report');

    const result = await this.repository.removeUpvote(id, userId);
    if (!result) throw new NotFoundError('Upvote');

    await cache.delete(`${CACHE_PREFIX}:${id}`);
  }

  private async invalidateListCache(): Promise<void> {
    await cache.deletePattern(`${CACHE_PREFIX}:list:*`);
  }

  async getPerformanceStats() {
    return this.repository.getPerformanceStats();
  }

  async autoEscalate(): Promise<void> {
    const expiredReports = await this.repository.findExpiredReports(3);
    for (const report of expiredReports) {
      await this.escalateReport(
        report.id,
        'system',
        'Auto-escalation due to inactivity (3 days)'
      );
    }
  }
}
