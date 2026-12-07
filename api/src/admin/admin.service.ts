import { Injectable } from '@nestjs/common';
import { RegistrationStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class AdminService {
 constructor(private prisma:PrismaService) {}
 findUsers(){return this.prisma.user.findMany({select:{id:true,name:true,email:true,role:true,createdAt:true},orderBy:{createdAt:'desc'}});}
 async findEvents(){
  const rows=await this.prisma.event.findMany({orderBy:{createdAt:'desc'},include:{organizer:{select:{id:true,name:true}},_count:{select:{registrations:{where:{status:RegistrationStatus.REGISTERED}}}}}});
  return rows.map(r=>{const {_count,...event}=r;const registeredCount=_count.registrations;return {...event,registeredCount,availableSpaces:Math.max(0,event.capacity-registeredCount)};});
 }
}
