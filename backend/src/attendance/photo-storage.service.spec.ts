import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { vi } from 'vitest';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  PhotoStorageService,
  UnsupportedPhotoError,
} from './photo-storage.service.js';

// A 1x1 PNG and a tiny JPEG, enough for magic-number detection.
const PNG_BYTES = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);
const JPEG_BYTES = Buffer.from(
  '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==',
  'base64',
);

describe('PhotoStorageService', () => {
  const root = mkdtempSync(join(tmpdir(), 'hadirwfh-photos-'));
  const config = { get: () => root } as unknown as ConfigService;
  const storage = new PhotoStorageService(config);

  afterAll(() => rmSync(root, { recursive: true, force: true }));

  it('stores a PNG under a random name and reports image/png', async () => {
    const name = await storage.save(PNG_BYTES);

    expect(name).toMatch(/^[0-9a-f-]{36}\.png$/);
    expect(readFileSync(storage.pathOf(name))).toEqual(PNG_BYTES);
    expect(storage.contentTypeOf(name)).toBe('image/png');
  });

  it('stores a JPEG and reports image/jpeg', async () => {
    const name = await storage.save(JPEG_BYTES);

    expect(name).toMatch(/\.jpg$/);
    expect(storage.contentTypeOf(name)).toBe('image/jpeg');
  });

  it('refuses bytes that are not an image', async () => {
    await expect(
      storage.save(Buffer.from('this is a text file, not a photo')),
    ).rejects.toBeInstanceOf(UnsupportedPhotoError);
  });

  it('refuses a non-JPG/PNG image type (e.g. GIF)', async () => {
    const gif = Buffer.from(
      '47494638396101000100800000ffffff00000021f90401000000',
      'hex',
    );

    await expect(storage.save(gif)).rejects.toBeInstanceOf(
      UnsupportedPhotoError,
    );
  });

  it('refuses a filename that contains a path', () => {
    expect(() => storage.pathOf('../secret.png')).toThrow(/Invalid photo/);
    expect(() => storage.pathOf('a\\b.png')).toThrow(/Invalid photo/);
  });

  it('remove() swallows a missing file', async () => {
    const warn = vi
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => undefined);

    await expect(storage.remove('missing.png')).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalledOnce();

    warn.mockRestore();
  });

  it('remove() deletes a stored file', async () => {
    const name = await storage.save(PNG_BYTES);

    await storage.remove(name);

    expect(() => readFileSync(storage.pathOf(name))).toThrow(/ENOENT/);
  });
});
