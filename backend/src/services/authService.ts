import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prismaClient';
import { env } from '@/config/env';
import { Prisma } from '@/generated/prisma/client';
import type { LoginPayload, RegisterPayload, AuthenticatedUser } from '@/types/auth';

export class AuthService {
  private static generateToken(user: AuthenticatedUser): string {
    return jwt.sign({ id: user.id, email: user.email }, env.JWT_SECRET, {
      expiresIn: '7d',
    });
  }

  private static mapToAuthUser(user: any): AuthenticatedUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
    };
  }

  static async register(data: RegisterPayload): Promise<{ user: AuthenticatedUser; token: string }> {
    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: hashedPassword,
      },
    });

    const authUser = this.mapToAuthUser(user);
    const token = this.generateToken(authUser);

    return { user: authUser, token };
  }

  static async login(data: LoginPayload): Promise<{ user: AuthenticatedUser; token: string }> {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (!user) {
      throw new Error('INVALID_CREDENTIALS');
    }

    const isMatch = await bcrypt.compare(data.password, user.passwordHash);
    if (!isMatch) {
      throw new Error('INVALID_CREDENTIALS');
    }

    const authUser = this.mapToAuthUser(user);
    const token = this.generateToken(authUser);
    return { user: authUser, token };
  }

  static async getProfile(userId: string): Promise<AuthenticatedUser> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('USER_NOT_FOUND');
    }

    return this.mapToAuthUser(user);
  }
}
