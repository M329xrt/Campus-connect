import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, RegistrationStatus, Role } from '@prisma/client';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
const active = { status:RegistrationStatus.REGISTERED };
@Injectable()
export class EventsService {
 constructor(private prisma:PrismaService) {}
 async findAll(search?:string, category?:string) {
  const where:Prisma.EventWhereInput = {
   ...(category ? {category:{equals:category,mode:'insensitive'}} : {}),
   ...(search ? {OR:[{title:{contains:search,mode:'insensitive'}},{description:{contains:search,mode:'insensitive'}},{venue:{contains:search,mode:'insensitive'}}]} : {})
  };
  const rows = await this.prisma.event.findMany({where,orderBy:[{date:'asc'},{startTime:'asc'}],include:{organizer:{select:{id:true,name:true}},_count:{select:{registrations:{where:active}}}}});
  return rows.map(row=>this.availability(row));
 }
 async findOne(id:string) {
  const row = await this.prisma.event.findUnique({where:{id},include:{organizer:{select:{id:true,name:true}},_count:{select:{registrations:{where:active}}}}});
  if (!row) throw new NotFoundException('Event not found.');
  return this.availability(row);
 }
 async create(dto:CreateEventDto,user:AuthenticatedUser) {
  this.validateTimes(dto.startTime,dto.endTime);
  const row = await this.prisma.event.create({data:{title:dto.title.trim(),description:dto.description.trim(),category:dto.category.trim(),venue:dto.venue.trim(),date:new Date(dto.date),startTime:dto.startTime,endTime:dto.endTime,capacity:dto.capacity,organizerId:user.id},include:{organizer:{select:{id:true,name:true}},_count:{select:{registrations:{where:active}}}}});
  return this.availability(row);
 }
 async update(id:string,dto:UpdateEventDto,user:AuthenticatedUser) {
  const current = await this.prisma.event.findUnique({where:{id}});
  if (!current) throw new NotFoundException('Event not found.');
  this.assertOwner(current.organizerId,user);
  this.validateTimes(dto.startTime ?? current.startTime,dto.endTime ?? current.endTime);
  if (dto.capacity !== undefined) {
   const activeCount = await this.prisma.registration.count({where:{eventId:id,status:RegistrationStatus.REGISTERED}});
   if (dto.capacity < activeCount) throw new BadRequestException('Capacity cannot be lower than the current number of registrations.');
  }
  const row = await this.prisma.event.update({where:{id},data:{
   ...(dto.title!==undefined?{title:dto.title.trim()}:{}), ...(dto.description!==undefined?{description:dto.description.trim()}:{}),
   ...(dto.category!==undefined?{category:dto.category.trim()}:{}), ...(dto.venue!==undefined?{venue:dto.venue.trim()}:{}),
   ...(dto.date!==undefined?{date:new Date(dto.date)}:{}), ...(dto.startTime!==undefined?{startTime:dto.startTime}:{}),
   ...(dto.endTime!==undefined?{endTime:dto.endTime}:{}), ...(dto.capacity!==undefined?{capacity:dto.capacity}:{})
  },include:{organizer:{select:{id:true,name:true}},_count:{select:{registrations:{where:active}}}}});
  return this.availability(row);
 }
 async remove(id:string,user:AuthenticatedUser) {
  const event = await this.prisma.event.findUnique({where:{id}});
  if (!event) throw new NotFoundException('Event not found.');
  this.assertOwner(event.organizerId,user);
  await this.prisma.event.delete({where:{id}});
  return {message:'Event deleted successfully.'};
 }
 private assertOwner(ownerId:string,user:AuthenticatedUser) {
  if (user.role!==Role.ADMIN && ownerId!==user.id) throw new ForbiddenException('You can only manage events that you created.');
 }
 private validateTimes(start:string,end:string) {
  if (start>=end) throw new BadRequestException('endTime must be later than startTime.');
 }
 private availability<T extends {capacity:number;_count:{registrations:number}}>(row:T) {
  const registeredCount=row._count.registrations;
  const {_count,...event}=row;
  return {...event,registeredCount,availableSpaces:Math.max(0,row.capacity-registeredCount)};
 }
}
