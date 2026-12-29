import { Module } from '@nestjs/common';
import { AdminController } from './admin/admin.controller';
import { AuthController } from './auth/auth.controller';
import { ClassroomsController } from './classrooms/classrooms.controller';
import { DatabaseService } from './common/database.service';
import { CommunityController } from './community/community.controller';
import { EventsController } from './events/events.controller';
import { LabsController } from './labs/labs.controller';
import { LabsService } from './labs/labs.service';
import { LmsController } from './lms/lms.controller';
import { ValidationController } from './validation/validation.controller';

@Module({
  controllers: [
    AdminController,
    AuthController,
    ClassroomsController,
    CommunityController,
    EventsController,
    LabsController,
    LmsController,
    ValidationController,
  ],
  providers: [DatabaseService, LabsService],
})
export class AppModule {}

