
import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class SessionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    userId: string,
    data: {
      requestId: string;
      title: string;
      description?: string;
      scheduledAt: string;
      duration?: number;
    },
  ) {
    const request = await this.prisma.mentorshipRequest.findUnique({
      where: { id: data.requestId },
    });

    if (!request || request.status !== 'ACCEPTED') {
      throw new BadRequestException(
        'A session requires an accepted mentorship request.',
      );
    }

    if (request.mentorId !== userId) {
      throw new ForbiddenException(
        'Only the mentor can schedule sessions.',
      );
    }

    const scheduledAt = new Date(data.scheduledAt);

    if (
      !data.scheduledAt ||
      Number.isNaN(scheduledAt.getTime()) ||
      scheduledAt <= new Date()
    ) {
      throw new BadRequestException(
        'Choose a valid future session date.',
      );
    }

    if (!data.title?.trim()) {
      throw new BadRequestException('Session title is required.');
    }

    const duration = data.duration ?? 60;

    if (
      !Number.isInteger(duration) ||
      duration < 15 ||
      duration > 480
    ) {
      throw new BadRequestException(
        'Session duration must be 15–480 minutes.',
      );
    }

    return this.prisma.mentorshipSession.create({
      data: {
        requestId: data.requestId,
        title: data.title.trim(),
        description: data.description,
        scheduledAt,
        duration,
      },
    });
  }

  async findMySessions(userId: string) {
    return this.prisma.mentorshipSession.findMany({
      where: {
        request: {
          OR: [
            { learnerId: userId },
            { mentorId: userId },
          ],
        },
      },
      include: {
        request: {
          include: {
            learner: {
              select: { id: true, fullName: true },
            },
            mentor: {
              select: { id: true, fullName: true },
            },
          },
        },
        review: true,
      },
      orderBy: { scheduledAt: 'asc' },
    });
  }

  async updateStatus(
    sessionId: string,
    userId: string,
    status: string,
  ) {
    const session = await this.prisma.mentorshipSession.findUnique({
      where: { id: sessionId },
      include: { request: true },
    });

    if (!session) {
      throw new NotFoundException('Session not found.');
    }

    const isParticipant =
      session.request.learnerId === userId ||
      session.request.mentorId === userId;

    if (!isParticipant) {
      throw new ForbiddenException(
        'You cannot update this session.',
      );
    }

    if (!['COMPLETED', 'CANCELLED'].includes(status)) {
      throw new BadRequestException('Invalid session status.');
    }

    if (session.status !== 'SCHEDULED') {
      throw new BadRequestException(
        'This session has already been updated.',
      );
    }

    if (status === 'COMPLETED') {
      const sessionEndTime =
        session.scheduledAt.getTime() +
        session.duration * 60 * 1000;

      if (Date.now() < sessionEndTime) {
        throw new BadRequestException(
          'A session can only be marked completed after its scheduled end time.',
        );
      }
    }

    return this.prisma.mentorshipSession.update({
      where: { id: sessionId },
      data: {
        status: status as 'COMPLETED' | 'CANCELLED',
      },
    });
  }
}
