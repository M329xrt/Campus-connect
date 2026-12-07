import { Module } from '@nestjs/common';
import { RolesGuard } from '../common/guards/roles.guard';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
@Module({controllers:[EventsController],providers:[EventsService,RolesGuard],exports:[EventsService]})
export class EventsModule {}
