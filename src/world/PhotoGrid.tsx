import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Photo } from './photos';
import './photos.css';

// Match URLs after Vite hashes the filenames, including photos shared with the computer.
const originals = import.meta.glob<string>('../assets/media/*.webp', { eager: true, import: 'default', query: '?url' });
const previews = import.meta.glob<string>('../assets/thumbnails/*/*.webp', { eager: true, import: 'default', query: '?url' });
const bySource = new Map(Object.entries(originals).map(([path, src]) => {
  const small = previews[path.replace('/media/', '/thumbnails/360/')];
  const medium = previews[path.replace('/media/', '/thumbnails/720/')];
  return [src, { small, medium }];
}));

const STILL = matchMedia('(prefers-reduced-motion: reduce)');

/** A clip that plays while it's on screen. It isn't loaded before then: until it plays, its first look shows. */
function Clip({ src, clip, alt, wide }: Photo) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || STILL.matches) return;
    // One stopped by hand stays stopped
    let playing = true;
    const seen = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (isIntersecting) {
          if (playing) void video.play().catch(() => {});
        } else if (video.currentTime > 0) {
          playing = !video.paused;
          video.pause();
        }
      },
      { threshold: 0.2 },
    );
    seen.observe(video);
    return () => seen.disconnect();
  }, []);
  return <video ref={ref} style={{ aspectRatio: wide }} src={clip} poster={bySource.get(src)?.small ?? src} aria-label={alt} preload="none" controls muted loop playsInline />;
}

/** Native modal focus containment also keeps keyboard navigation out of the window underneath. */
function Viewer({ photos, initial, onDismiss }: { photos: Photo[]; initial: number; onDismiss(): void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(initial);
  const { src, alt, caption } = photos[index];
  const step = (by: number) => setIndex((i) => (i + by + photos.length) % photos.length);

  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label="Photo viewer"
      className="photo-viewer"
      onCancel={(e) => {
        e.preventDefault();
        onDismiss();
      }}
      onKeyDown={(e) => {
        // Escape closes this dialog without also leaving the map or computer.
        e.stopPropagation();
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === 'ArrowRight') step(1);
      }}
      onClick={(e) => e.target === e.currentTarget && onDismiss()}
    >
      <button type="button" className="photo-close" onClick={onDismiss}>Close ×</button>
      <img
        key={src}
        src={src}
        alt={alt}
        draggable={false}
        onTouchStart={({ touches }) => {
          start.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
        }}
        onTouchCancel={() => (start.current = null)}
        onTouchEnd={({ changedTouches }) => {
          const from = start.current;
          start.current = null;
          if (!from) return;
          const dx = changedTouches[0].clientX - from.x;
          const dy = changedTouches[0].clientY - from.y;
          if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
        }}
      />
      <footer>
        {photos.length > 1 && <button type="button" aria-label="Previous photo" onClick={() => step(-1)}>←</button>}
        <p aria-live="polite" aria-atomic="true">
          {photos.length > 1 && <small>{index + 1} / {photos.length}</small>}
          {caption ?? alt}
        </p>
        {photos.length > 1 && <button type="button" aria-label="Next photo" onClick={() => step(1)}>→</button>}
      </footer>
    </dialog>
  );
}

/** Videos keep their inline controls. Only stills open the full-resolution viewer. */
export function PhotoGrid({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<Photo | null>(null);
  const stills = photos.filter((photo) => !photo.clip);
  return (
    <>
      <div className="photos">
        <div>
          {photos.map((photo) => {
            const { src, alt, caption, wide, clip } = photo;
            const preview = bySource.get(src);
            return (
              <figure key={src} className={wide ? (wide < 1 ? 'wide tall' : 'wide') : undefined}>
                {clip ? <Clip {...photo} /> : (
                  <button className="photo-open" type="button" onClick={() => setOpen(photo)} aria-label={`Enlarge photo: ${alt}`}>
                    <img
                      style={{ aspectRatio: wide }}
                      src={preview?.small ?? src}
                      srcSet={preview?.small && preview.medium ? `${preview.small} 360w, ${preview.medium} 720w` : undefined}
                      sizes={wide ? 'auto, (max-width: 720px) 92vw, 540px' : 'auto, (max-width: 720px) 45vw, 260px'}
                      alt={alt}
                      loading="lazy"
                      decoding="async"
                    />
                  </button>
                )}
                {caption && <figcaption>{caption}</figcaption>}
              </figure>
            );
          })}
        </div>
      </div>
      {open && <Viewer photos={stills} initial={stills.indexOf(open)} onDismiss={() => setOpen(null)} />}
    </>
  );
}
