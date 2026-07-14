import { Controller, Post, Body, UseGuards, Request, Get, Param, Patch } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from './prisma.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';
import { Roles } from './roles.decorator';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Controller('auth')
export class AuthController {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService
  ) {}

  @Post('login')
  async login(@Body() body: any) {
    const { agentId, password } = body;
    const user = await this.prisma.user.findUnique({ where: { agentId } });
    if (!user) {
      throw new Error('Invalid agent ID or password');
    }
    if (user.status !== 'ACTIVE') {
      throw new Error('Account is locked or inactive');
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('Invalid agent ID or password');
    }

    const payload = { sub: user.id, username: user.agentId, role: user.role };
    return {
      access_token: this.jwtService.sign(payload, { expiresIn: '1d' }),
      refresh_token: this.jwtService.sign(payload, {
        secret: process.env.JWT_REFRESH_SECRET || 'super-secret-refresh-key-change-in-prod',
        expiresIn: '7d',
      }),
      user: {
        id: user.id,
        agentId: user.agentId,
        name: user.name,
        role: user.role,
      },
    };
  }

  @Post('refresh')
  async refresh(@Body() body: any) {
    const { refresh_token } = body;
    try {
      const payload = this.jwtService.verify(refresh_token, {
        secret: process.env.JWT_REFRESH_SECRET || 'super-secret-refresh-key-change-in-prod',
      });
      const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user || user.status !== 'ACTIVE') {
        throw new Error('User inactive');
      }
      const newPayload = { sub: user.id, username: user.agentId, role: user.role };
      return {
        access_token: this.jwtService.sign(newPayload, { expiresIn: '1d' }),
      };
    } catch (e) {
      throw new Error('Invalid refresh token');
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  async changePassword(@Request() req: any, @Body() body: any) {
    const { oldPassword, newPassword } = body;
    const user = await this.prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) {
      throw new Error('User not found');
    }
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      throw new Error('Old password does not match');
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });
    return { success: true };
  }

  @Post('forgot-password')
  async forgotPassword(@Body() body: any) {
    // Generate a reset link or simulate token reset.
    // In real app: send email/SMS. Here we return a mock token for validation.
    const { agentId } = body;
    const user = await this.prisma.user.findUnique({ where: { agentId } });
    if (!user) throw new Error('Agent ID not registered');
    return { success: true, resetToken: 'mock-reset-token-' + user.agentId };
  }

  @Post('reset-password')
  async resetPassword(@Body() body: any) {
    const { agentId, resetToken, newPassword } = body;
    if (!resetToken.startsWith('mock-reset-token-')) throw new Error('Invalid token');
    const user = await this.prisma.user.findUnique({ where: { agentId } });
    if (!user) throw new Error('Agent not found');
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword, status: 'ACTIVE' },
    });
    return { success: true };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Patch('reset-user/:id')
  async adminResetUserPassword(@Param('id') userId: string, @Body() body: any) {
    const { newPassword } = body;
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
    return { success: true };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN, Role.ADMIN)
  @Patch('unlock-user/:id')
  async unlockUser(@Param('id') userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { status: 'ACTIVE' },
    });
    return { success: true };
  }
}
