import type { ReactNode, Ref } from 'react';
import { PROFILE } from '../data/profile';
import { ABOUT, PIANO_NOTE, READING } from './content';
import { LEARNED, LISTENING, SHEETS, langOf, type Song } from './music';
import { Words } from './Words';

interface CardProps {
  label: string;
  onClose(): void;
  panel: Ref<HTMLElement>;
  children: ReactNode;
}

function Card({ label, onClose, panel, children }: CardProps) {
  return (
    <aside ref={panel} className="card" tabIndex={-1} aria-label={label}>
      <button type="button" className="close" onClick={onClose}>
        Close
      </button>
      {children}
    </aside>
  );
}

type Props = Omit<CardProps, 'label' | 'children'>;

export function AboutCard(props: Props) {
  return (
    <Card label={`About ${PROFILE.name}`} {...props}>
      <h2>
        {PROFILE.name} <span lang="zh-Hans">{PROFILE.chineseName}</span>
      </h2>
      <Words text={ABOUT} />
      <p className="links">
        {PROFILE.links.map((link) => (
          <a key={link.label} href={link.href}>
            {link.label}
          </a>
        ))}
      </p>
    </Card>
  );
}

export function BookCard(props: Props) {
  return (
    <Card label={READING.title} {...props}>
      <p className="over">Reading now</p>
      <h2>{READING.title}</h2>
      <p className="by">{READING.by}</p>
      {READING.cover && <img className="cover" src={READING.cover.src} alt={READING.cover.alt} />}
      <Words text={READING.note} />
    </Card>
  );
}

// Until the songs in music.ts are filled in, these show how they'll look. Never on the live site.
const SAMPLE = import.meta.env.DEV;
const SAMPLE_SONGS: Song[] = [{ title: 'Your first song', artist: 'Artist' }, { title: 'Your second song', artist: 'Artist' }];

const Title = ({ title, link }: { title: string; link?: string }) => (link ? <a href={link}>{title}</a> : <>{title}</>);

export function PianoCard(props: Props) {
  const songs = LISTENING.length || !SAMPLE ? LISTENING : SAMPLE_SONGS;
  return (
    <Card label="Music" {...props}>
      <h2>Music</h2>
      <Words text={PIANO_NOTE} />
      {SHEETS.length > 0 && (
        <section>
          <h3>On the music stand</h3>
          {SHEETS.map((sheet) => (
            <article key={sheet.title} className="sheet">
              <h4>
                <Title {...sheet} />
              </h4>
              <p>
                <span>{sheet.note}</span>
                <span>{sheet.composer}</span>
              </p>
              <div className="staff" aria-hidden="true" />
              <div className="staff" aria-hidden="true" />
            </article>
          ))}
        </section>
      )}
      {LEARNED.length > 0 && (
        <section>
          <h3>Learned before</h3>
          <ul className="songs">
            {LEARNED.map((sheet) => (
              <li key={sheet.title}>
                <b lang={langOf(sheet.title)}>
                  <Title {...sheet} />
                </b>
                <span lang={langOf(sheet.composer)}>{sheet.composer}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {songs.length > 0 && (
        <section>
          <h3>Listening to</h3>
          <ul className="songs">
            {songs.map((song) => (
              <li key={song.title}>
                <b>
                  <Title {...song} />
                </b>
                <span>{song.artist}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {songs !== LISTENING && <p className="sample">Sample entries. Visitors won’t see them; the real ones go in src/world/music.ts.</p>}
    </Card>
  );
}
