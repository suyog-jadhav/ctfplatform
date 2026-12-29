import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { DatabaseService } from '../common/database.service';

@Controller('classrooms')
export class ClassroomsController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  listClassrooms() {
    return this.db.query('SELECT id, name, instructor_id, created_at FROM classrooms ORDER BY created_at DESC');
  }

  @Post(':id/join')
  async join(@Param('id') classroomId: string, @Body() body: { userId?: string }) {
    const userId = body.userId ?? 'local-dev-user';
    await this.db.query(
      `INSERT INTO classroom_memberships (classroom_id, user_id, role) VALUES ($1, $2, 'student') ON CONFLICT DO NOTHING`,
      [classroomId, userId]
    );
    return { ok: true, classroomId, userId };
  }

  @Get(':id/assignments')
  listAssignments(@Param('id') classroomId: string) {
    return this.db.query(
      'SELECT id, title, lab_id, due_at, created_at FROM classroom_assignments WHERE classroom_id = $1 ORDER BY created_at DESC',
      [classroomId]
    );
  }
}

