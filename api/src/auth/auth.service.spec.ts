import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BadRequestException,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { hash } from 'bcryptjs';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { JwtService } from '@nestjs/jwt';

describe('AuthService', () => {
  const prismaMock = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  };

  const jwtMock = {
    signAsync: vi.fn(),
  };

  let service: AuthService;

  beforeEach(() => {
    vi.resetAllMocks();

    jwtMock.signAsync.mockResolvedValue('test-jwt-token');

    service = new AuthService(
      prismaMock as unknown as PrismaService,
      jwtMock as unknown as JwtService,
    );
  });

  it('rejects registration with a password shorter than 8 characters', async () => {
    await expect(
      service.register({
        fullName: 'Test Learner',
        email: 'learner@example.com',
        password: 'short',
      }),
    ).rejects.toThrow(BadRequestException);

    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('rejects registration when the email already exists', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: 'existing-user',
      email: 'learner@example.com',
    });

    await expect(
      service.register({
        fullName: 'Test Learner',
        email: 'learner@example.com',
        password: 'securepassword123',
      }),
    ).rejects.toThrow(ConflictException);

    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('registers a learner with a learner profile and returns an authentication token', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    prismaMock.user.create.mockResolvedValue({
      id: 'learner-1',
      fullName: 'Test Learner',
      email: 'learner@example.com',
      role: 'LEARNER',
    });

    const result = await service.register({
      fullName: ' Test Learner ',
      email: ' LEARNER@EXAMPLE.COM ',
      password: 'securepassword123',
    });

    expect(prismaMock.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          fullName: 'Test Learner',
          email: 'learner@example.com',
          role: 'LEARNER',
          learnerProfile: { create: {} },
        }),
      }),
    );

    expect(result.user.role).toBe('LEARNER');
    expect(result.accessToken).toBe('test-jwt-token');
  });

  it('rejects login with an incorrect password', async () => {
    const passwordHash = await hash('correct-password', 4);

    prismaMock.user.findUnique.mockResolvedValue({
      id: 'learner-1',
      fullName: 'Test Learner',
      email: 'learner@example.com',
      password: passwordHash,
      role: 'LEARNER',
      isActive: true,
    });

    await expect(
      service.login({
        email: 'learner@example.com',
        password: 'wrong-password',
      }),
    ).rejects.toThrow(UnauthorizedException);

    expect(jwtMock.signAsync).not.toHaveBeenCalled();
  });

  it('rejects login for an inactive account', async () => {
    const passwordHash = await hash('correct-password', 4);

    prismaMock.user.findUnique.mockResolvedValue({
      id: 'learner-1',
      fullName: 'Test Learner',
      email: 'learner@example.com',
      password: passwordHash,
      role: 'LEARNER',
      isActive: false,
    });

    await expect(
      service.login({
        email: 'learner@example.com',
        password: 'correct-password',
      }),
    ).rejects.toThrow(UnauthorizedException);

    expect(jwtMock.signAsync).not.toHaveBeenCalled();
  });
});
