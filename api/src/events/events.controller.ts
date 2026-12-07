import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { CurrentUser, AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { EventsService } from './events.service';
@Controller('events')
export class EventsController {
 constructor(private service:EventsService) {}
 @Get() findAll(@Query('search') search?:string,@Query('category') category?:string) { return this.service.findAll(search?.trim(),category?.trim()); }
 @Get(':id') findOne(@Param('id') id:string) { return this.service.findOne(id); }
 @UseGuards(JwtAuthGuard,RolesGuard) @Roles(Role.ORGANIZER,Role.ADMIN) @Post()
 create(@Body() dto:CreateEventDto,@CurrentUser() user:AuthenticatedUser) { return this.service.create(dto,user); }
 @UseGuards(JwtAuthGuard,RolesGuard) @Roles(Role.ORGANIZER,Role.ADMIN) @Patch(':id')
 update(@Param('id') id:string,@Body() dto:UpdateEventDto,@CurrentUser() user:AuthenticatedUser) { return this.service.update(id,dto,user); }
 @UseGuards(JwtAuthGuard,RolesGuard) @Roles(Role.ORGANIZER,Role.ADMIN) @Delete(':id')
 remove(@Param('id') id:string,@CurrentUser() user:AuthenticatedUser) { return this.service.remove(id,user); }
}
