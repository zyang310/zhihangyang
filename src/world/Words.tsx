import { parseBody } from '../data/library';
import { pathTo } from './content';

/** Paragraphs, with [[id|text]] turned into links around the room. */
export function Words({ text }: { text: string }) {
  return (
    <div className="words">
      {parseBody(text).map((paragraph, i) => (
        <p key={i}>
          {paragraph.map((part, k) =>
            typeof part === 'string' ? (
              part
            ) : (
              <a key={k} href={`#${pathTo(part.id)}`}>
                {part.text}
              </a>
            ),
          )}
        </p>
      ))}
    </div>
  );
}
