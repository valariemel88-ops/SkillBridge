import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class SkillsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.skill.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: {
            mentors: true,
            learners: true,
          },
        },
      },
    });
  }

  async create(data: {
    name: string;
    category?: string;
    description?: string;
  }) {
    const name = data.name?.trim();

    if (!name) {
      throw new NotFoundException('Skill name is required.');
    }

    const existing = await this.prisma.skill.findUnique({
      where: { name },
    });

    if (existing) {
      throw new ConflictException('This skill already exists.');
    }

    return this.prisma.skill.create({
      data: {
        name,
        category: data.category,
        description: data.description,
      },
    });
  }

  async remove(id: string) {
    const skill = await this.prisma.skill.findUnique({
      where: { id },
    });

    if (!skill) throw new NotFoundException('Skill not found.');

    await this.prisma.skill.delete({ where: { id } });

    return { message: 'Skill deleted successfully.' };
  }
}