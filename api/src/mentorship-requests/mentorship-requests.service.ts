import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class MentorshipRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(learnerId: string, data: {
    mentorId: string;
    message?: string;
  }) {
    if (learnerId === data.mentorId) {
      throw new BadRequestException('You cannot request yourself.');
    }

    const mentor = await this.prisma.user.findFirst({
      where: {
        id: data.mentorId,
        role: 'MENTOR',
        isActive: true,
      },
    });

    if (!mentor) {
      throw new NotFoundException('Mentor not found.');
    }

    const existing = await this.prisma.mentorshipRequest.findFirst({
      where: {
        learnerId,
        mentorId: data.mentorId,
        status: { in: ['PENDING', 'ACCEPTED'] },
      },
    });

    if (existing) {
      throw new BadRequestException(
        'You already have an active request with this mentor.',
      );
    }

    return this.prisma.mentorshipRequest.create({
      data: {
        learnerId,
        mentorId: data.mentorId,
        message: data.message,
      },
    });
  }

  async findMyRequests(userId: string) {
    return this.prisma.mentorshipRequest.findMany({
      where: {
        OR: [{ learnerId: userId }, { mentorId: userId }],
      },
      include: {
        learner: {
          select: { id: true, fullName: true, email: true },
        },
        mentor: {
          select: { id: true, fullName: true, email: true },
        },
        sessions: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(
    requestId: string,
    userId: string,
    role: string,
    status: string,
  ) {
    const request = await this.prisma.mentorshipRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Mentorship request not found.');
    }

    if (status === 'ACCEPTED' || status === 'DECLINED') {
      if (role !== 'MENTOR' || request.mentorId !== userId) {
        throw new ForbiddenException(
          'Only the assigned mentor can accept or decline this request.',
        );
      }

      if (request.status !== 'PENDING') {
        throw new BadRequestException('This request is no longer pending.');
      }
    } else if (status === 'CANCELLED') {
      if (role !== 'LEARNER' || request.learnerId !== userId) {
        throw new ForbiddenException(
          'Only the learner can cancel this request.',
        );
      }

      if (request.status !== 'PENDING') {
        throw new BadRequestException(
          'Only pending requests can be cancelled.',
        );
      }
    } else if (status === 'COMPLETED') {
      if (role !== 'MENTOR' || request.mentorId !== userId) {
        throw new ForbiddenException(
          'Only the assigned mentor can complete this request.',
        );
      }

      if (request.status !== 'ACCEPTED') {
        throw new BadRequestException(
          'Only accepted requests can be completed.',
        );
      }
    } else {
      throw new BadRequestException('Invalid request status.');
    }

    return this.prisma.mentorshipRequest.update({
      where: { id: requestId },
      data: { status: status as any },
    });
  }
}