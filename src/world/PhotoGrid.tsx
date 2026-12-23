import { useEffect, useRef } from 'react';
import type { Photo } from './photos';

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
  return <video ref={ref} style={{ aspectRatio: wide }} src={clip} poster={src} aria-label={alt} preload="none" controls muted loop playsInline />;
}

/** Photos laid out on the paper of a window. More fit side by side as it gets wider. */
export const PhotoGrid = ({ photos }: { photos: Photo[] }) => (
  <div className="photos">
    <div>
      {photos.map((photo) => {
        const { src, alt, caption, wide, clip } = photo;
        return (
          <figure key={src} className={wide ? (wide < 1 ? 'wide tall' : 'wide') : undefined}>
            {clip ? <Clip {...photo} /> : <img style={{ aspectRatio: wide }} src={src} alt={alt} loading="lazy" />}
            {caption && <figcaption>{caption}</figcaption>}
          </figure>
        );
      })}
    </div>
  </div>
);
