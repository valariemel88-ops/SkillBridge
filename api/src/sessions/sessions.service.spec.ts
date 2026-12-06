
import {
  beforeEach,
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { SessionsService } from './sessions.service.js';

describe('SessionsService', () => {
  const now = new Date('2026-12-06T17:00:00.000Z');

  let service: SessionsService;

  const prisma = {
    mentorshipSession: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  };

  const session = {
    id: 'session-1',
    scheduledAt: new Date('2026-12-06T16:00:00.000Z'),
    duration: 60,
    status: 'SCHEDULED',
    request: {
      learnerId: 'learner-1',
      mentorId: 'mentor-1',
    },
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);

    prisma.mentorshipSession.findUnique.mockReset();
    prisma.mentorshipSession.update.mockReset();

    service = new SessionsService(prisma as any);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('rejects completion before the session ends', async () => {
    prisma.mentorshipSession.findUnique.mockResolvedValue({
      ...session,
      scheduledAt: new Date('2026-12-06T16:30:00.000Z'),
    });

    await expect(
      service.updateStatus(
        'session-1',
        'learner-1',
        'COMPLETED',
      ),
    ).rejects.toThrow(BadRequestException);

    expect(prisma.mentorshipSession.update).not.toHaveBeenCalled();
  });

  it('allows completion after the full session duration', async () => {
    prisma.mentorshipSession.findUnique.mockResolvedValue(session);

    prisma.mentorshipSession.update.mockResolvedValue({
      ...session,
      status: 'COMPLETED',
    });

    const result = await service.updateStatus(
      'session-1',
      'learner-1',
      'COMPLETED',
    );

    expect(result.status).toBe('COMPLETED');
    expect(prisma.mentorshipSession.update).toHaveBeenCalled();
  });

  it('rejects updates from users who are not participants', async () => {
    prisma.mentorshipSession.findUnique.mockResolvedValue(session);

    await expect(
      service.updateStatus(
        'session-1',
        'stranger-1',
        'COMPLETED',
      ),
    ).rejects.toThrow();

    expect(prisma.mentorshipSession.update).not.toHaveBeenCalled();
  });
});
