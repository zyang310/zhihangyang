import { PROFILE } from '../data/profile';
import { Links } from './Links';

const WORDS = matchMedia('(hover: none)').matches ? 'Swipe up to come in' : 'Scroll to come in';

interface Props {
  /** Already on the way in, so there's no need to say how. */
  going: boolean;
  gone: boolean;
  /** There's no space for long lines. */
  cramped: boolean;
  onComeIn(): void;
}

/** The first thing on the page, beside Zhi Hang out in the yard. */
export function Welcome({ going, gone, cramped, onComeIn }: Props) {
  return (
    <section className="welcome" data-gone={gone || undefined}>
      <div>
        <h1>
          Hello, I'm <span className="name">{PROFILE.firstName}.</span> <span lang="zh-Hans">{PROFILE.chineseName}</span>
        </h1>
        <p className="lead">{PROFILE.intro}</p>
        <p>{cramped ? PROFILE.shortTagline : PROFILE.tagline}</p>
        <Links />
      </div>
      {/* Clicking it works too, and so does Enter */}
      <button type="button" className="come-in" data-gone={going || undefined} onClick={onComeIn}>
        {WORDS}
        <svg viewBox="0 0 24 40" aria-hidden="true">
          <path d="M12.5 3c-1.3 6.5.9 12.5-.4 18.5-.6 4.5-.5 9-.1 14M4 27.5c3.2 2.3 6 5.2 8 8.7 1.8-3.7 4.3-6.9 7.7-9.5" />
        </svg>
      </button>
    </section>
  );
}
