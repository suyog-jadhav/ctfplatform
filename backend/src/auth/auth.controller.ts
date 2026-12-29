import { Body, Controller, Post, UnauthorizedException } from '@nestjs/common';
import * as crypto from 'node:crypto';

@Controller('auth')
export class AuthController {
  @Post('login')
  login(@Body() body: { email?: string; password?: string }) {
    if (!body?.email || !body?.password) {
      throw new UnauthorizedException('Email and password are required');
    }
    return {
      accessToken: crypto.randomBytes(24).toString('hex'),
      user: {
        id: 'usr_' + crypto.createHash('sha256').update(body.email).digest('hex').slice(0, 8),
        email: body.email,
        displayName: body.email.split('@')[0],
      },
    };
  }
}

