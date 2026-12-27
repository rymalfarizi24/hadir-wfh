import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtSigner, JwtVerifier } from '@nestjs/authentication';
import type { JwtClaims } from '@nestjs/authentication';
import type { Env } from '../config/env.js';

/**
 * Signs and verifies the JWT kept in the httpOnly cookie. Signer and verifier
 * are built from the same options, so they cannot drift apart.
 */
@Injectable()
export class JwtTokens {
  private readonly signer: JwtSigner;
  private readonly verifier: JwtVerifier;

  constructor(config: ConfigService<Env, true>) {
    const key = config.get('JWT_SECRET', { infer: true });
    const options = {
      key,
      issuer: 'hadirwfh',
      audience: 'hadirwfh-web',
    } as const;

    this.signer = new JwtSigner({
      ...options,
      ttl: config.get('JWT_TTL', { infer: true }),
    });
    this.verifier = new JwtVerifier(options);
  }

  sign(employeeId: number): string {
    return this.signer.sign({ sub: String(employeeId) });
  }

  verify(token: string): Promise<JwtClaims> {
    return this.verifier.verify(token);
  }
}
