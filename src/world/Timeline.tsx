import type { Step } from './story';
import { itemById } from './content';
import { Drawing } from './Drawing';
import { Words } from './Words';

/** Steps down a line, from the first to the latest. */
export const Timeline = ({ steps }: { steps: Step[] }) => (
  <div className="timeline">
    <ol>
      {steps.map(({ when, title, body, see = [], ahead }) => (
        <li key={when} className={ahead ? 'ahead' : undefined}>
          <p className="when">{when}</p>
          <div>
            <h4>{title}</h4>
            {body && <Words text={body} />}
            {see.length > 0 && (
              <p className="see">
                {see.map((id) => (
                  <a key={id} href={`#desk/${id}`}>
                    <Drawing name={`icon-${id}`} className="icon" />
                    {itemById(id)?.title}
                  </a>
                ))}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  </div>
);
