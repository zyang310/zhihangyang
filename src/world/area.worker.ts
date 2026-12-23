import { paintArea, type Job } from './area';

self.onmessage = async ({ data }: MessageEvent<Job>) => self.postMessage(await paintArea(data).catch(() => null));
