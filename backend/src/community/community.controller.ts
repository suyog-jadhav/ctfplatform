import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { DatabaseService } from '../common/database.service';

@Controller('community/proposals')
export class CommunityController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  listProposals() {
    return this.db.query(
      'SELECT id, author_id, title, description, status, created_at FROM challenge_proposals ORDER BY created_at DESC'
    );
  }

  @Post()
  async submitProposal(@Body() body: { authorId?: string; title: string; description: string; manifest: unknown }) {
    const id = `prop-${Date.now()}`;
    await this.db.query(
      `INSERT INTO challenge_proposals (id, author_id, title, description, manifest) VALUES ($1, $2, $3, $4, $5::jsonb)`,
      [id, body.authorId ?? 'local-dev-user', body.title, body.description, JSON.stringify(body.manifest ?? {})]
    );
    return { ok: true, id, status: 'pending' };
  }

  @Post(':id/review')
  async reviewProposal(
    @Param('id') proposalId: string,
    @Body() body: { reviewerId?: string; decision: 'approved' | 'rejected'; comments?: string }
  ) {
    await this.db.query(
      `INSERT INTO challenge_reviews (proposal_id, reviewer_id, decision, comments) VALUES ($1, $2, $3, $4)`,
      [proposalId, body.reviewerId ?? 'admin', body.decision, body.comments ?? null]
    );
    await this.db.query(`UPDATE challenge_proposals SET status = $1 WHERE id = $2`, [body.decision, proposalId]);
    return { ok: true, proposalId, status: body.decision };
  }
}

