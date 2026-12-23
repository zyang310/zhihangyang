import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const WORLD = 'src/world';

/** Tells one version of the drawings from another: drawings.ts and everything it's made with. */
export function fingerprint(root) {
  const files = new Map();
  const read = (name) => {
    const path = join(root, WORLD, `${name}.ts`);
    if (files.has(name) || !existsSync(path)) return;
    const code = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
    files.set(name, code);
    for (const [line, from] of code.matchAll(/^(?:import|export) .* from '\.\/([\w-]+)';$/gm)) if (!line.startsWith('import type')) read(from);
  };
  read('drawings');
  const hash = createHash('sha256');
  for (const name of [...files.keys()].sort()) hash.update(name).update(files.get(name));
  return hash.digest('hex').slice(0, 16);
}

/** Vite plugin: the site can't be built with pictures of older drawings. */
export function painted() {
  let root = '';
  const old = () => JSON.parse(readFileSync(join(root, 'src/assets/painted/pictures.json'), 'utf8')).drawings !== fingerprint(root);
  const ADVICE = 'The drawings in src/world have changed since they were painted. Run: npm run paint';
  return {
    name: 'painted',
    configResolved(config) {
      root = config.root;
    },
    buildStart() {
      if (this.meta.watchMode) {
        if (old()) this.warn(ADVICE);
      } else if (old()) this.error(ADVICE);
    },
  };
}
