import { Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RegistrationsService } from './registrations.service';
@UseGuards(JwtAuthGuard,RolesGuard) @Controller()
export class RegistrationsController {
 constructor(private service:RegistrationsService) {}
 @Roles(Role.STUDENT) @Post('events/:id/register') register(@Param('id') id:string,@CurrentUser() user:AuthenticatedUser){return this.service.register(id,user);}
 @Roles(Role.STUDENT) @Delete('events/:id/register') cancel(@Param('id') id:string,@CurrentUser() user:AuthenticatedUser){return this.service.cancel(id,user);}
 @Roles(Role.STUDENT) @Get('registrations/my') mine(@CurrentUser() user:AuthenticatedUser){return this.service.findMine(user);}
 @Roles(Role.ORGANIZER,Role.ADMIN) @Get('events/:id/registrations') forEvent(@Param('id') id:string,@CurrentUser() user:AuthenticatedUser){return this.service.findForEvent(id,user);}
}
