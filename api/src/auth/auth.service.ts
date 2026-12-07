import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
const SAFE_USER = { id:true, name:true, email:true, role:true, createdAt:true } as const;
@Injectable()
export class AuthService {
 constructor(private prisma: PrismaService, private jwt: JwtService) {}
 async register(dto: RegisterDto) {
  const email = dto.email.trim().toLowerCase();
  if (await this.prisma.user.findUnique({ where: { email } })) throw new ConflictException('An account with this email already exists.');
  const passwordHash = await bcrypt.hash(dto.password, 12);
  const user = await this.prisma.user.create({ data: { name:dto.name.trim(), email, passwordHash, role:dto.role === 'ORGANIZER' ? Role.ORGANIZER : Role.STUDENT }, select:SAFE_USER });
  return this.authResponse(user);
 }
 async login(dto: LoginDto) {
  const user = await this.prisma.user.findUnique({ where: { email:dto.email.trim().toLowerCase() } });
  if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) throw new UnauthorizedException('Invalid email or password.');
  return this.authResponse({ id:user.id, name:user.name, email:user.email, role:user.role, createdAt:user.createdAt });
 }
 async profile(id: string) {
  const user = await this.prisma.user.findUnique({ where:{id}, select:SAFE_USER });
  if (!user) throw new UnauthorizedException('User account no longer exists.');
  return user;
 }
 private async authResponse(user: {id:string;name:string;email:string;role:Role;createdAt:Date}) {
  const accessToken = await this.jwt.signAsync({ sub:user.id, email:user.email, role:user.role });
  return { accessToken, tokenType:'Bearer', user };
 }
}
