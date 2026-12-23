import type { Job, paintArea } from './area';
import type { Picture } from './pictures';

// The countries up close. How much of the map you see depends on the window, so these are painted while the site
// is open, one at a time, on a thread of their own: nothing on the page waits for them.

type Result = Awaited<ReturnType<typeof paintArea>>;

let worker: Worker | null | undefined;
const onWorker = (job: Job) =>
  new Promise<Result>((done, fail) => {
    worker ??= new Worker(new URL('./area.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<Result | null>) => (data ? done(data) : fail());
    worker.onerror = fail;
    worker.postMessage(job);
  });

async function make(job: Job): Promise<Result> {
  if (worker !== null) {
    try {
      return await onWorker(job);
    } catch {
      // An older browser that can't paint there
      worker?.terminate();
      worker = null;
    }
  }
  return (await import('./area')).paintArea(job);
}

const finished = new Map<string, Picture>();
const asked = new Map<string, Promise<void>>();
const line: { job: Job; done(): void }[] = [];
let busy = false;

async function work() {
  if (busy) return;
  busy = true;
  for (let next = line.shift(); next; next = line.shift()) {
    const { job, done } = next;
    try {
      const { blob, ...at } = await make(job);
      const src = URL.createObjectURL(blob);
      const img = new Image();
      img.src = src;
      await img.decode();
      if (asked.has(job.name)) finished.set(job.name, { src, ...at });
      else URL.revokeObjectURL(src);
    } catch {
      asked.delete(job.name); // The world map shows through until it's asked for again
    }
    done();
  }
  busy = false;
}

export const finishedPicture = (name: string) => finished.get(name);

/** Has a painting made, ahead of the others if somebody's looking at it. */
export function order(job: Job, now = false): Promise<void> {
  const at = line.findIndex((one) => one.job.name === job.name);
  if (now && at > 0) line.unshift(...line.splice(at, 1));
  let made = asked.get(job.name);
  if (!made) {
    made = new Promise((done) => line[now ? 'unshift' : 'push']({ job, done }));
    asked.set(job.name, made);
    void work();
  }
  return made;
}

export function forget(name: string) {
  const picture = finished.get(name);
  if (picture) URL.revokeObjectURL(picture.src);
  finished.delete(name);
  asked.delete(name);
}
