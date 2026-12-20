import { describe, expect, it, jest, spyOn, beforeEach } from "bun:test";
import { NotificationService } from "../notifications.service";
import { notificationRepository } from "../notifications.repository";
import { websocketService } from "../../../services/websocket.service";
import { NotFoundError } from "../../../core/errors";

describe('NotificationService', () => {
    let service: NotificationService;

    beforeEach(() => {
        service = new NotificationService();
        jest.restoreAllMocks();
    });

    const mockNotification = {
        id: '123',
        userId: 'user-1',
        title: 'Test Notification',
        message: 'This is a test',
        reportId: 'report-1',
        isRead: false,
        createdAt: new Date(),
    };

    describe('createNotification', () => {
        it('should create database entry and send websocket message', async () => {
            const createSpy = spyOn(notificationRepository, 'create').mockResolvedValue(mockNotification);
            const wsSpy = spyOn(websocketService, 'sendToUser').mockImplementation(() => {});

            const dto = { userId: 'user-1', title: 'Test', message: 'test' };
            const result = await service.createNotification(dto);

            expect(result).toEqual(mockNotification);
            expect(createSpy).toHaveBeenCalledWith(dto);
            expect(wsSpy).toHaveBeenCalledWith('user-1', 'NOTIFICATION_NEW', mockNotification);
        });
    });

    describe('getUserNotifications', () => {
        it('should return paginated notifications', async () => {
            spyOn(notificationRepository, 'findAll').mockResolvedValue({
                data: [mockNotification],
                total: 1
            });

            const result = await service.getUserNotifications('user-1', { page: 1, limit: 10 });

            expect(result.data).toHaveLength(1);
            expect(result.meta).toBeDefined();
            expect(result.meta.totalItems).toBe(1);
        });
    });

    describe('getNotificationById', () => {
        it('should return notification if it exists and belongs to user', async () => {
            spyOn(notificationRepository, 'findById').mockResolvedValue(mockNotification);
            const result = await service.getNotificationById('123', 'user-1');
            expect(result).toEqual(mockNotification);
        });

        it('should throw NotFoundError if notification does not exist', async () => {
            spyOn(notificationRepository, 'findById').mockResolvedValue(undefined);
            expect(service.getNotificationById('123', 'user-1')).rejects.toThrow(NotFoundError);
        });

        it('should throw NotFoundError if notification belongs to another user', async () => {
            spyOn(notificationRepository, 'findById').mockResolvedValue(mockNotification);
            expect(service.getNotificationById('123', 'user-2')).rejects.toThrow(NotFoundError);
        });
    });

    describe('markAsRead', () => {
        it('should mark notification as read', async () => {
            spyOn(service, 'getNotificationById').mockResolvedValue(mockNotification);
            const updateSpy = spyOn(notificationRepository, 'markAsRead').mockResolvedValue({ ...mockNotification, isRead: true });

            const result = await service.markAsRead('123', 'user-1');
            expect(result.isRead).toBe(true);
            expect(updateSpy).toHaveBeenCalledWith('123');
        });
    });
});
