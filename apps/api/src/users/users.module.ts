import { Body, Controller, Delete, Get, Module, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { IsBoolean, IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard, RolesGuard, Roles } from '../auth/auth';

enum RoleEnum { ADMIN = 'ADMIN', EDITOR = 'EDITOR', AUTHOR = 'AUTHOR' }
class CreateUserDto {
  @IsEmail() email: string; @IsString() name: string; @IsString() @MinLength(8) password: string;
  @IsOptional() @IsEnum(RoleEnum) role?: RoleEnum;
}
class UpdateUserDto {
  @IsOptional() @IsEmail() email?: string; @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() @MinLength(8) password?: string; @IsOptional() @IsEnum(RoleEnum) role?: RoleEnum;
  @IsOptional() @IsBoolean() active?: boolean;
}
const pub = { id: true, email: true, name: true, role: true, active: true, createdAt: true };

@Controller('admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
class UsersController {
  constructor(private prisma: PrismaService) {}
  @Get() list() { return this.prisma.user.findMany({ select: pub, orderBy: { createdAt: 'asc' } }); }
  @Get(':id') get(@Param('id') id: string) { return this.prisma.user.findUniqueOrThrow({ where: { id }, select: pub }); }
  @Post() async create(@Body() d: CreateUserDto) {
    return this.prisma.user.create({ data: { email: d.email.toLowerCase(), name: d.name, role: d.role, passwordHash: await bcrypt.hash(d.password, 12) }, select: pub });
  }
  @Patch(':id') async update(@Param('id') id: string, @Body() d: UpdateUserDto) {
    const { password, email, ...rest } = d;
    return this.prisma.user.update({ where: { id }, select: pub, data: { ...rest, ...(email && { email: email.toLowerCase() }), ...(password && { passwordHash: await bcrypt.hash(password, 12) }) } });
  }
  @Delete(':id') async remove(@Param('id') id: string) { await this.prisma.user.delete({ where: { id } }); return { ok: true }; }
}
@Module({ controllers: [UsersController] })
export class UsersModule {}
