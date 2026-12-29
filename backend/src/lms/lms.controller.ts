import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { DatabaseService } from '../common/database.service';

@Controller('courses')
export class LmsController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  listCourses() {
    return this.db.query('SELECT id, title, description, published, created_at FROM courses ORDER BY created_at DESC');
  }

  @Post(':id/enroll')
  async enroll(@Param('id') courseId: string, @Body() body: { userId?: string }) {
    const userId = body.userId ?? 'local-dev-user';
    await this.db.query(
      'INSERT INTO course_enrollments (course_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [courseId, userId]
    );
    return { ok: true, courseId, userId };
  }
}

