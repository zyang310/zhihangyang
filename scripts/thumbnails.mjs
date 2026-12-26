import { mkdir, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

// Keep the full-size WebPs for the viewer. Only rebuild previews whose source has changed.
const media = 'src/assets/media';
const output = 'src/assets/thumbnails';
const files = (await readdir(media)).filter((name) => name.endsWith('.webp') && !/^(room\.|cover-|host-)/.test(name));
for (const width of [360, 720]) {
  const dir = join(output, String(width));
  await mkdir(dir, { recursive: true });
  for (const name of files) {
    const source = join(media, name);
    const target = join(dir, name);
    const previous = await stat(target).catch(() => null);
    if (previous && previous.mtimeMs >= (await stat(source)).mtimeMs) continue;
    const img = sharp(source);
    if ((await img.metadata()).width <= width) continue;
    await img.resize({ width }).webp({ quality: 79 }).toFile(target);
  }
}
