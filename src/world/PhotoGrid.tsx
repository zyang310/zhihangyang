import type { Photo } from './photos';

const STILL = matchMedia('(prefers-reduced-motion: reduce)');

/** Photos laid out on the paper of a window. More fit side by side as it gets wider. */
export const PhotoGrid = ({ photos }: { photos: Photo[] }) => (
  <div className="photos">
    <div>
      {photos.map(({ src, alt, caption, wide, clip }) => (
        <figure key={src} className={wide ? (wide < 1 ? 'wide tall' : 'wide') : undefined}>
          {clip ? (
            <video style={{ aspectRatio: wide }} src={clip} poster={src} aria-label={alt} controls muted loop playsInline autoPlay={!STILL.matches} />
          ) : (
            <img style={{ aspectRatio: wide }} src={src} alt={alt} loading="lazy" />
          )}
          {caption && <figcaption>{caption}</figcaption>}
        </figure>
      ))}
    </div>
  </div>
);
