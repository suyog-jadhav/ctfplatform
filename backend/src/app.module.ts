import { Module } from '@nestjs/common';
import { AuthController } from './auth/auth.controller';
import { DatabaseService } from './common/database.service';
import { EventsController } from './events/events.controller';
import { LabsController } from './labs/labs.controller';
import { ValidationController } from './validation/validation.controller';

@Module({
  controllers: [AuthController, EventsController, LabsController, ValidationController],
  providers: [DatabaseService],
})
export class AppModule {}

