import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class MentorsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(search?: string, skillId?: string) {
    const mentors = await this.prisma.user.findMany({
      where: {
        role: 'MENTOR',
        isActive: true,
        ...(search
          ? {
              fullName: {
                contains: search,
                mode: 'insensitive',
              },
            }
          : {}),
        ...(skillId
          ? {
              mentorProfile: {
                is: {
                  offeredSkills: {
                    some: { skillId },
                  },
                },
              },
            }
          : {}),
      },
      select: {
        id: true,
        fullName: true,
        mentorProfile: {
          include: {
            offeredSkills: {
              include: { skill: true },
            },
          },
        },
        reviewsReceived: {
          select: { rating: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return mentors.map((mentor) => {
      const ratings = mentor.reviewsReceived.map((review) => review.rating);
      const averageRating = ratings.length
        ? ratings.reduce((total, rating) => total + rating, 0) /
          ratings.length
        : 0;

      return {
        id: mentor.id,
        fullName: mentor.fullName,
        profile: mentor.mentorProfile,
        averageRating: Number(averageRating.toFixed(1)),
        reviewCount: ratings.length,
      };
    });
  }

  async findOne(id: string) {
    const mentor = await this.prisma.user.findFirst({
      where: {
        id,
        role: 'MENTOR',
        isActive: true,
      },
      select: {
        id: true,
        fullName: true,
        mentorProfile: {
          include: {
            offeredSkills: {
              include: { skill: true },
            },
          },
        },
        reviewsReceived: {
          select: {
            rating: true,
            comment: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return mentor;
  }
}