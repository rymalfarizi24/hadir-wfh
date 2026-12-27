import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileTypeFromBuffer } from 'file-type';
import type { Env } from '../config/env.js';

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const ALLOWED_PHOTO_MIME = new Set(['image/jpeg', 'image/png']);

/**
 * Attendance photos live outside any web root, under `UPLOAD_DIR`. Names are
 * random; the format is decided from the bytes, never from the filename or
 * the client's content type.
 */
@Injectable()
export class PhotoStorageService {
  private readonly logger = new Logger(PhotoStorageService.name);
  private readonly root: string;

  constructor(config: ConfigService<Env, true>) {
    this.root = resolve(
      config.get('UPLOAD_DIR', { infer: true }),
      'attendances',
    );
  }

  async save(buffer: Buffer): Promise<string> {
    const detected = await fileTypeFromBuffer(buffer);

    if (!detected || !ALLOWED_PHOTO_MIME.has(detected.mime)) {
      throw new UnsupportedPhotoError();
    }

    const filename = `${randomUUID()}.${detected.ext}`;

    await mkdir(this.root, { recursive: true });
    await writeFile(join(this.root, filename), buffer);

    // Stored relative to the root; the database keeps only this name.
    return filename;
  }

  /** Reads a stored photo; `null` when the row points at a missing file. */
  pathOf(filename: string): string {
    // Defense in depth: a stored name is generated above, never a path.
    if (filename.includes('/') || filename.includes('\\')) {
      throw new Error('Invalid photo filename in storage');
    }

    return join(this.root, filename);
  }

  contentTypeOf(filename: string): string {
    return filename.endsWith('.png') ? 'image/png' : 'image/jpeg';
  }

  /** Best effort: a failed cleanup leaves an orphan, never a failed request. */
  async remove(filename: string): Promise<void> {
    try {
      await unlink(this.pathOf(filename));
    } catch (error) {
      this.logger.warn(`Could not remove photo ${filename}: ${String(error)}`);
    }
  }
}

export class UnsupportedPhotoError extends Error {
  constructor() {
    super('Photo must be a JPG or PNG image');
  }
}
