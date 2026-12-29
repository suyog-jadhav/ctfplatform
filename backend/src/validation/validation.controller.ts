import { Body, Controller, HttpException, HttpStatus, Post } from '@nestjs/common';
import * as crypto from 'node:crypto';
import { DatabaseService } from '../common/database.service';
import { LabsService } from '../labs/labs.service';

const attemptTimestamps = new Map<string, number[]>();

@Controller('validation')
export class ValidationController {
  constructor(
    private readonly labsService: LabsService,
    private readonly db: DatabaseService
  ) {}

  @Post('submit')
  async submit(@Body() body: { userId?: string; labId?: string; flag?: string }) {
    const userId = body.userId ?? 'anon';
    const labId = body.labId ?? 'unknown';
    const key = `${userId}:${labId}`;
    const now = Date.now();
    const recent = (attemptTimestamps.get(key) ?? []).filter((t) => now - t < 60_000);
    if (recent.length >= 5) {
      throw new HttpException('Rate limit exceeded. Try again in 1 minute.', HttpStatus.TOO_MANY_REQUESTS);
    }
    recent.push(now);
    attemptTimestamps.set(key, recent);

    const expected = body.labId ? await this.labsService.getExpectedFlag(body.labId) : null;
    let correct = false;
    if (expected && typeof body.flag === 'string') {
      const a = Buffer.from(body.flag);
      const b = Buffer.from(expected);
      correct = a.length === b.length && crypto.timingSafeEqual(a, b);
    }

    await this.db.query(
      `INSERT INTO submissions (user_id, lab_id, submitted_flag, correct) VALUES ($1, $2, $3, $4)`,
      [userId, labId, body.flag ? '[REDACTED]' : '', correct]
    ).catch(() => {});

    if (correct) {
      await this.db.query(
        `INSERT INTO solves (user_id, lab_id, event_id, points_awarded) VALUES ($1, $2, 'global', 100) ON CONFLICT DO NOTHING`,
        [userId, labId]
      ).catch(() => {});
    }

    return {
      labId: body.labId,
      correct,
      message: correct ? 'Flag accepted! Lab completed.' : 'Incorrect flag.',
    };
  }
}

