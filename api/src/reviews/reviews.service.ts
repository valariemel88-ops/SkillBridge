import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    reviewerId: string,
    data: {
      sessionId: string;
      rating: number;
      comment?: string;
    },
  ) {
    if (!Number.isInteger(data.rating) || data.rating < 1 || data.rating > 5) {
      throw new BadRequestException('Rating must be between 1 and 5.');
    }

    const session = await this.prisma.mentorshipSession.findUnique({
  where: { id: data.sessionId },
  include: {
    request: true,
    review: true,
  },
});

    if (!session) {
      throw new NotFoundException('Session not found.');
    }

    if (session.request.learnerId !== reviewerId) {
      throw new ForbiddenException('Only the learner can review this session.');
    }

    if (session.status !== 'COMPLETED') {
      throw new BadRequestException(
        'Only completed sessions can be reviewed.',
      );
    }

    if (session.review) {
      throw new BadRequestException('This session has already been reviewed.');
    }

    return this.prisma.review.create({
      data: {
        sessionId: data.sessionId,
        reviewerId,
        mentorId: session.request.mentorId,
        rating: data.rating,
        comment: data.comment,
      },
    });
  }

  async findMentorReviews(mentorId: string) {
    return this.prisma.review.findMany({
      where: { mentorId },
      include: {
        reviewer: {
          select: { id: true, fullName: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}