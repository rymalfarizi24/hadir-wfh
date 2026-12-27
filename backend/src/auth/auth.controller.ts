import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { CurrentUser, Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Env } from '../config/env.js';
import { ACCESS_TOKEN_COOKIE, authCookieOptions } from './auth.cookies.js';
import { AuthPolicy } from './auth.policy.js';
import type { LoginInput } from './auth.schemas.js';
import { loginSchema } from './auth.schemas.js';
import { AuthService } from './auth.service.js';
import type { AuthUser } from './auth-user.js';
import { JwtTokens } from './jwt-tokens.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly tokens: JwtTokens,
    private readonly config: ConfigService<Env, true>,
  ) {}

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('login')
  @HttpCode(200)
  async login(
    @Body({ schema: loginSchema }) body: LoginInput,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ user: AuthUser }> {
    const user = await this.auth.login(body.email, body.password);

    response.cookie(
      ACCESS_TOKEN_COOKIE,
      this.tokens.sign(user.id),
      authCookieOptions(this.config.get('COOKIE_SECURE', { infer: true })),
    );

    return { user };
  }

  // Public so an expired or forged cookie is still cleared.
  @Public()
  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) response: Response): void {
    response.clearCookie(
      ACCESS_TOKEN_COOKIE,
      authCookieOptions(this.config.get('COOKIE_SECURE', { infer: true })),
    );
  }

  @Get('me')
  @Can(AuthPolicy, 'signedIn')
  me(@CurrentUser() user: AuthUser): AuthUser {
    return user;
  }
}
