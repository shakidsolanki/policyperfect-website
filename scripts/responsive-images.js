import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

/** Keep the originals for large illustrations, custom photos and the PNG fallback. */
export async function writeImageVariants(dist) {
  const input = path.join(dist, 'icons');
  const output = path.join(dist, 'small-icons');
  await mkdir(output, { recursive: true });
  for (const name of await readdir(input)) {
    if (!name.endsWith('.webp')) continue;
    await sharp(path.join(input, name)).resize({ width: 192, withoutEnlargement: true })
      .webp({ quality: 88 }).toFile(path.join(output, name));
  }
  await sharp(path.join(dist, 'logo.png')).webp({ lossless: true, effort: 6 })
    .toFile(path.join(dist, 'brand-lossless.webp'));
}
