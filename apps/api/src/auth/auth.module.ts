import { Body, Controller, Get, Global, Module, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Throttle } from '@nestjs/throttler';
import { IsEmail, IsString, MinLength } from 'class-validator';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard, RolesGuard } from './auth';

class LoginDto { @IsEmail() email: string; @IsString() password: string; }
class ChangePasswordDto { @IsString() current: string; @IsString() @MinLength(8) next: string; }

@Controller('auth')
class AuthController {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  @Post('login') @Throttle({ default: { limit: Number(process.env.LOGIN_LIMIT || 10), ttl: 60000 } })
  async login(@Body() dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (!user || !user.active || !(await bcrypt.compare(dto.password, user.passwordHash))) throw new UnauthorizedException('Invalid credentials');
    const accessToken = await this.jwt.signAsync({ sub: user.id, role: user.role });
    return { accessToken, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
  }

  @Get('me') @UseGuards(JwtAuthGuard)
  me(@Req() req: any) { return req.user; }

  @Post('change-password') @UseGuards(JwtAuthGuard)
  async change(@Req() req: any, @Body() dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: req.user.id } });
    if (!(await bcrypt.compare(dto.current, user.passwordHash))) throw new UnauthorizedException('Current password is wrong');
    await this.prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(dto.next, 12) } });
    return { ok: true };
  }
}

@Global()
@Module({
  imports: [JwtModule.register({ global: true, secret: process.env.JWT_SECRET || 'dev-secret', signOptions: { expiresIn: (process.env.JWT_EXPIRES_IN || '12h') as any } })],
  controllers: [AuthController],
  providers: [JwtAuthGuard, RolesGuard],
  exports: [JwtAuthGuard, RolesGuard],
})
export class AuthModule {}
