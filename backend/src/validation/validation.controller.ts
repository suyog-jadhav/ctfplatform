import { Body, Controller, HttpException, HttpStatus, Post } from '@nestjs/common';
import * as crypto from 'node:crypto';

const EXPECTED_FLAGS: Record<string, string> = {
  'linux-privesc-01': 'FLAG{local_first_lab_verified}',
  'lab-001': 'FLAG{hello_container_001}',
  'lab-002': 'FLAG{kali_station_002}',
  'lab-003': 'FLAG{web_exploitation_003}',
  'lab-004': 'FLAG{internal_network_004}',
  'lab-005': 'FLAG{linux_privesc_005}',
  'lab-006': 'FLAG{multi_service_ctf_006}',
};

const attemptTimestamps = new Map<string, number[]>();

@Controller('validation')
export class ValidationController {
  @Post('submit')
  submit(@Body() body: { userId?: string; labId?: string; flag?: string }) {
    const key = `${body.userId ?? 'anon'}:${body.labId ?? 'unknown'}`;
    const now = Date.now();
    const recent = (attemptTimestamps.get(key) ?? []).filter((t) => now - t < 60_000);
    if (recent.length >= 5) {
      throw new HttpException('Rate limit exceeded. Try again in 1 minute.', HttpStatus.TOO_MANY_REQUESTS);
    }
    recent.push(now);
    attemptTimestamps.set(key, recent);

    const expected = body.labId ? EXPECTED_FLAGS[body.labId] : undefined;
    let correct = false;
    if (expected && typeof body.flag === 'string') {
      const a = Buffer.from(body.flag);
      const b = Buffer.from(expected);
      correct = a.length === b.length && crypto.timingSafeEqual(a, b);
    }
    return {
      labId: body.labId,
      correct,
      message: correct ? 'Flag accepted! Lab completed.' : 'Incorrect flag.',
    };
  }
}

