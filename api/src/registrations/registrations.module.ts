import { Module } from '@nestjs/common';
import { RolesGuard } from '../common/guards/roles.guard';
import { RegistrationsController } from './registrations.controller';
import { RegistrationsService } from './registrations.service';
@Module({controllers:[RegistrationsController],providers:[RegistrationsService,RolesGuard]})
export class RegistrationsModule {}
