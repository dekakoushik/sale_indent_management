import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { PrismaModule } from './prisma.module';
import { AuthController } from './auth.controller';
import { MastersController } from './masters.controller';
import { IndentsController } from './indents.controller';
import { DashboardController } from './dashboard.controller';
import { PublicController } from './public.controller';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'super-secret-key-change-in-prod',
      signOptions: { expiresIn: '1d' },
    }),
  ],
  controllers: [
    AuthController,
    MastersController,
    IndentsController,
    DashboardController,
    PublicController,
  ],
  providers: [JwtStrategy],
})
export class AppModule {}
