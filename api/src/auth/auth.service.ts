import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { hash, compare } from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(data: {
    fullName: string;
    email: string;
    password: string;
    role?: 'LEARNER' | 'MENTOR';
  }) {
    const fullName = data.fullName?.trim();
    const email = data.email?.trim().toLowerCase();

    if (!fullName || !email || !data.password) {
      throw new BadRequestException(
        'Full name, email and password are required.',
      );
    }

    if (data.password.length < 8) {
      throw new BadRequestException(
        'Password must contain at least 8 characters.',
      );
    }

    const role = data.role ?? 'LEARNER';

    if (!['LEARNER', 'MENTOR'].includes(role)) {
      throw new BadRequestException('Invalid registration role.');
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('An account with this email already exists.');
    }

    const hashedPassword = await hash(data.password, 12);

    const user = await this.prisma.user.create({
      data: {
        fullName,
        email,
        password: hashedPassword,
        role,
        ...(role === 'LEARNER'
          ? { learnerProfile: { create: {} } }
          : { mentorProfile: { create: {} } }),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
      },
    });

    return this.createAuthResponse(user);
  }

  async login(data: { email: string; password: string }) {
    const email = data.email?.trim().toLowerCase();

    if (!email || !data.password) {
      throw new BadRequestException('Email and password are required.');
    }

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user || !(await compare(data.password, user.password))) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('This account is inactive.');
    }

    return this.createAuthResponse({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    });
  }

  private async createAuthResponse(user: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  }) {
    const token = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      message: 'Authentication successful.',
      accessToken: token,
      user,
    };
  }
}