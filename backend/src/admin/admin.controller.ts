import { Controller, Get, UseGuards } from '@nestjs/common';
import { DatabaseService } from '../common/database.service';
import { PermissionsGuard, RequirePermissions } from '../common/guards/permissions.guard';

@Controller('admin')
@UseGuards(PermissionsGuard)
export class AdminController {
  constructor(private readonly db: DatabaseService) {}

  @Get('stats')
  @RequirePermissions('users.read')
  async getStats() {
    const [labs, users, solves] = await Promise.all([
      this.db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM labs'),
      this.db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM users'),
      this.db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM solves'),
    ]);
    return {
      totalLabs: Number(labs[0]?.count ?? 0),
      totalUsers: Number(users[0]?.count ?? 0),
      totalSolves: Number(solves[0]?.count ?? 0),
    };
  }

  @Get('audit-logs')
  @RequirePermissions('audit_logs.read')
  async getAuditLogs() {
    return this.db.query(
      'SELECT id, actor_id, action, target_type, target_id, metadata, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 100'
    );
  }
}

