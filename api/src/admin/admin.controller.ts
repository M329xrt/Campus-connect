import { Controller, Get, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AdminService } from './admin.service';
@UseGuards(JwtAuthGuard,RolesGuard) @Roles(Role.ADMIN) @Controller('admin')
export class AdminController {
 constructor(private service:AdminService) {}
 @Get('users') users(){return this.service.findUsers();}
 @Get('events') events(){return this.service.findEvents();}
}
