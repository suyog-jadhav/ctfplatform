import { Body, Controller, Get, Param, Post } from '@nestjs/common';

const EVENTS = [
  {
    id: 'evt-2026-winter',
    slug: 'winter-cyber-range-2026',
    title: 'Winter Cyber Range CTF 2026',
    status: 'active',
  },
];

const REGISTRATIONS = new Map<string, Set<string>>();

const ANNOUNCEMENTS: Record<string, Array<{ id: number; title: string; body: string }>> = {
  'evt-2026-winter': [
    { id: 1, title: 'Welcome', body: 'All 7 local-first labs are live. Submit flags in LabWorkspace.' },
  ],
};

@Controller('events')
export class EventsController {
  @Get()
  list() {
    return EVENTS;
  }

  @Post(':id/register')
  register(@Param('id') id: string, @Body() body: { userId?: string }) {
    const uid = body.userId ?? 'local-dev-user';
    if (!REGISTRATIONS.has(id)) REGISTRATIONS.set(id, new Set());
    REGISTRATIONS.get(id)!.add(uid);
    return { ok: true, eventId: id, userId: uid };
  }

  @Get(':id/scoreboard')
  scoreboard(@Param('id') id: string) {
    const players = Array.from(REGISTRATIONS.get(id) ?? []);
    return players.map((userId, idx) => ({
      rank: idx + 1,
      userId,
      score: 0,
    }));
  }

  @Get(':id/announcements')
  announcements(@Param('id') id: string) {
    return ANNOUNCEMENTS[id] ?? [];
  }
}

