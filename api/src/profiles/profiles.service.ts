import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async getMyProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        learnerProfile: {
          include: { desiredSkills: { include: { skill: true } } },
        },
        mentorProfile: {
          include: { offeredSkills: { include: { skill: true } } },
        },
      },
    });

    if (!user) throw new NotFoundException('User not found.');

    return user;
  }

  async updateMyProfile(
    userId: string,
    data: {
      bio?: string;
      learningGoals?: string;
      experience?: string;
      availability?: string;
      hourlyRate?: number;
      skillIds?: string[];
    },
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true },
    });

    if (!user) throw new NotFoundException('User not found.');

    const { skillIds, ...profileData } = data;

    if (user.role === 'LEARNER') {
      const profile = await this.prisma.learnerProfile.upsert({
        where: { userId },
        create: {
          userId,
          bio: profileData.bio,
          learningGoals: profileData.learningGoals,
          availability: profileData.availability,
        },
        update: {
          bio: profileData.bio,
          learningGoals: profileData.learningGoals,
          availability: profileData.availability,
        },
      });

      if (skillIds !== undefined) {
        await this.prisma.learnerSkill.deleteMany({
          where: { learnerProfileId: profile.id },
        });

        if (skillIds.length) {
          await this.prisma.learnerSkill.createMany({
            data: [...new Set(skillIds)].map((skillId) => ({
              learnerProfileId: profile.id,
              skillId,
            })),
          });
        }
      }
    } else if (user.role === 'MENTOR') {
      if (
        profileData.hourlyRate !== undefined &&
        profileData.hourlyRate < 0
      ) {
        throw new BadRequestException('Hourly rate cannot be negative.');
      }

      const profile = await this.prisma.mentorProfile.upsert({
        where: { userId },
        create: {
          userId,
          bio: profileData.bio,
          experience: profileData.experience,
          availability: profileData.availability,
          hourlyRate: profileData.hourlyRate,
        },
        update: {
          bio: profileData.bio,
          experience: profileData.experience,
          availability: profileData.availability,
          hourlyRate: profileData.hourlyRate,
        },
      });

      if (skillIds !== undefined) {
        await this.prisma.mentorSkill.deleteMany({
          where: { mentorProfileId: profile.id },
        });

        if (skillIds.length) {
          await this.prisma.mentorSkill.createMany({
            data: [...new Set(skillIds)].map((skillId) => ({
              mentorProfileId: profile.id,
              skillId,
            })),
          });
        }
      }
    } else {
      throw new BadRequestException(
        'Administrators do not have learner or mentor profiles.',
      );
    }

    return this.getMyProfile(userId);
  }
}