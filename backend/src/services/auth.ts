import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import { BBSUser } from '../../../shared/types';

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12');

export class AuthService {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async registerUser(username: string, password: string): Promise<{ success: boolean; user?: BBSUser; error?: string }> {
    try {
      // Validate username
      if (!username || username.length < 3 || username.length > 20) {
        return { success: false, error: 'Username must be 3-20 characters long' };
      }

      if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
        return { success: false, error: 'Username can only contain letters, numbers, underscore, and dash' };
      }

      // Check if username already exists
      const existingUser = await this.prisma.user.findUnique({
        where: { username: username.toLowerCase() }
      });

      if (existingUser) {
        return { success: false, error: 'Username already taken' };
      }

      // Validate password
      if (!password || password.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters long' };
      }

      // Hash password
      const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

      // Create user
      const user = await this.prisma.user.create({
        data: {
          username: username.toLowerCase(),
          passwordHash,
          role: 'USER',
          accessLevel: 1,
          totalLogins: 0,
        },
        include: {
          profile: true
        }
      });

      // Create empty profile
      await this.prisma.userProfile.create({
        data: {
          userId: user.id,
        }
      });

      const bbsUser: BBSUser = {
        id: user.id,
        username: user.username,
        role: user.role as 'USER' | 'MODERATOR' | 'SYSOP',
        accessLevel: user.accessLevel,
        lastLogin: user.lastLogin || undefined,
        totalLogins: user.totalLogins,
        createdAt: user.createdAt,
      };

      return { success: true, user: bbsUser };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: 'System error during registration' };
    }
  }

  async authenticateUser(username: string, password: string): Promise<{ success: boolean; user?: BBSUser; error?: string }> {
    try {
      // Find user
      const user = await this.prisma.user.findUnique({
        where: { username: username.toLowerCase() }
      });

      if (!user) {
        return { success: false, error: 'Invalid username or password' };
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.passwordHash);
      if (!isValidPassword) {
        return { success: false, error: 'Invalid username or password' };
      }

      // Update login stats
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          lastLogin: new Date(),
          totalLogins: { increment: 1 }
        }
      });

      const bbsUser: BBSUser = {
        id: user.id,
        username: user.username,
        role: user.role as 'USER' | 'MODERATOR' | 'SYSOP',
        accessLevel: user.accessLevel,
        lastLogin: new Date(),
        totalLogins: user.totalLogins + 1,
        createdAt: user.createdAt,
      };

      return { success: true, user: bbsUser };
    } catch (error) {
      console.error('Authentication error:', error);
      return { success: false, error: 'System error during authentication' };
    }
  }

  async isUsernameAvailable(username: string): Promise<boolean> {
    try {
      const existingUser = await this.prisma.user.findUnique({
        where: { username: username.toLowerCase() }
      });
      return !existingUser;
    } catch (error) {
      console.error('Username check error:', error);
      return false;
    }
  }
} 