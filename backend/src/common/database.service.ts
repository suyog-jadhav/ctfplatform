import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString:
        process.env.DATABASE_URL || 'postgresql://labplatform:labplatform_dev_password@localhost:5432/labplatform',
    });
  }

  async query<T = unknown>(text: string, params?: unknown[]): Promise<T[]> {
    const res = await this.pool.query(text, params);
    return res.rows as T[];
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}

