import { useEffect, useRef, type CSSProperties } from 'react';
import { WALL_BOX, wall } from './closeup';
import { titleOf, whereIs } from './content';
import { Drawing } from './Drawing';
import { useOutside } from './outside';
import { BED_BOX, CASE_BOX, FLOOR_BOX, KEPT, bed, bookcase, floor } from './shelf';
import { StepBack } from './StepBack';

/** Sharp at the size it's shown. */
const DETAIL = window.devicePixelRatio >= 1.5 ? 1.5 : 1.2;

interface Props {
  /** A book is open beside the bookcase. */
  open: boolean;
  onBack(): void;
}

/** The bookcase, up close and facing you. */
export function ShelfView({ open, onBack }: Props) {
  const self = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) self.current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <section {...useOutside(open ? '.kept' : '.kept, .shelf-case', onBack)} ref={self} className={`shelf${open ? ' shelf-open' : ''}`} tabIndex={-1} aria-label="Zhihang’s bookshelf">
      <div className="shelf-room">
        <Drawing name="desk-wall" draw={wall} detail={0.5} box={WALL_BOX} className="shelf-wall" />
        <div className="shelf-scene">
          <Drawing name="shelf-floor" draw={floor} detail={0.6} box={FLOOR_BOX} className="shelf-floor" />
          <Drawing name="shelf-bed" draw={bed} box={BED_BOX} className="shelf-bed" />
          <Drawing name="shelf-case" draw={bookcase} detail={DETAIL} box={CASE_BOX} className="shelf-case" />
          {KEPT.map(({ name, draw, box, x, foot, opens }) => {
            const style = { '--x': x, '--y': foot - box.h, '--w': box.w } as CSSProperties;
            const picture = <Drawing name={name} draw={draw} detail={DETAIL} box={box} />;
            const where = opens && whereIs(opens);
            return where ? (
              <a key={name} className="kept" href={`#${opens}`} style={style}>
                {picture}
                <span className="kept-name">{titleOf(where)}</span>
              </a>
            ) : (
              <div key={name} className="kept" style={style}>
                {picture}
              </div>
            );
          })}
        </div>
      </div>
      <StepBack to="Back to the room" onClick={onBack} />
    </section>
  );
}
