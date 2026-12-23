import { parseBody } from '../data/library';
import { pathTo, whereIs } from './content';

/** Paragraphs, with [[id|text]] turned into links around the room, or left as text if that place isn't here. */
export function Words({ text }: { text: string }) {
  return (
    <div className="words">
      {parseBody(text).map((paragraph, i) => (
        <p key={i}>
          {paragraph.map((part, k) =>
            typeof part === 'string' ? (
              part
            ) : !whereIs(part.id) ? (
              part.text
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
