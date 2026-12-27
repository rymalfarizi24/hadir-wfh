import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthController } from './auth.controller.js';
import { AuthPolicy } from './auth.policy.js';
import { AuthRepository } from './auth.repository.js';
import { AuthService } from './auth.service.js';
import { JwtCookieProvider } from './jwt-cookie.provider.js';
import { JwtTokens } from './jwt-tokens.js';

@Module({
  imports: [
    // Both windows apply only where ThrottlerGuard guards a route (login).
    ThrottlerModule.forRoot({
      throttlers: [
        { name: 'login-burst', ttl: 60_000, limit: 10 },
        { name: 'login-hourly', ttl: 3_600_000, limit: 50 },
      ],
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthRepository,
    AuthPolicy,
    JwtTokens,
    JwtCookieProvider,
  ],
  exports: [AuthPolicy],
})
export class AuthModule {}
