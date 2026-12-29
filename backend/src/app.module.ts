import { Module } from '@nestjs/common';
import { AdminController } from './admin/admin.controller';
import { AuthController } from './auth/auth.controller';
import { DatabaseService } from './common/database.service';
import { EventsController } from './events/events.controller';
import { LabsController } from './labs/labs.controller';
import { LabsService } from './labs/labs.service';
import { ValidationController } from './validation/validation.controller';

@Module({
  controllers: [AdminController, AuthController, EventsController, LabsController, ValidationController],
  providers: [DatabaseService, LabsService],
})
export class AppModule {}

