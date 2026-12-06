import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard() {
    const [
      totalUsers,
      learners,
      mentors,
      activeUsers,
      totalRequests,
      pendingRequests,
      totalSessions,
      completedSessions,
      totalReviews,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: 'LEARNER' } }),
      this.prisma.user.count({ where: { role: 'MENTOR' } }),
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.mentorshipRequest.count(),
      this.prisma.mentorshipRequest.count({ where: { status: 'PENDING' } }),
      this.prisma.mentorshipSession.count(),
      this.prisma.mentorshipSession.count({ where: { status: 'COMPLETED' } }),
      this.prisma.review.count(),
    ]);

    return {
      users: {
        total: totalUsers,
        learners,
        mentors,
        active: activeUsers,
      },
      mentorshipRequests: {
        total: totalRequests,
        pending: pendingRequests,
      },
      sessions: {
        total: totalSessions,
        completed: completedSessions,
      },
      reviews: totalReviews,
    };
  }

  async getUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateUserStatus(userId: string, isActive: boolean) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    if (user.role === 'ADMIN') {
      throw new NotFoundException('Administrator accounts cannot be changed here.');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        isActive: true,
      },
    });
  }
}