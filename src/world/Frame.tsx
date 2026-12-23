import { useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react';

// The windows on the computer and beside the map. The title bar moves one; its edges and corners resize it.

export interface Win {
  x: number;
  y: number;
  w: number;
  /** As tall as its contents until it's resized. */
  h?: number;
  z: number;
  full?: boolean;
}

/** Where a window and the pointer were when a drag began. */
interface Grip extends Record<'x' | 'y' | 'w' | 'h' | 'px' | 'py', number> {
  moved?: boolean;
}
type Drag = (dx: number, dy: number, from: Grip) => Partial<Win>;

const EDGES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
const between = (low: number, v: number, high: number) => Math.max(low, Math.min(high, v));

interface Props {
  title: string;
  win: Win;
  front: boolean;
  className?: string;
  /** As tall as it gets on its own, until it's resized. */
  limit?: number;
  /** It sits at the foot of the screen, and pulling on the title bar makes it taller. */
  sheet?: boolean;
  onFront?(): void;
  onClose(): void;
  onChange(change: Partial<Win>): void;
  /** Called once it's been let go. */
  onDone?(): void;
  children: ReactNode;
}

export function Frame({ title, win, front, className = '', limit, sheet, onFront, onClose, onChange, onDone, children }: Props) {
  const self = useRef<HTMLElement>(null);
  const grip = useRef<Grip | null>(null);

  useEffect(() => {
    if (front) self.current?.focus({ preventScroll: true });
  }, [front]);

  const drag = (move: Drag) => {
    const letGo = () => {
      if (grip.current?.moved) onDone?.();
      grip.current = null;
    };
    return {
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        if (e.button || (e.target as HTMLElement).closest('button') || !self.current) return;
        const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = self.current;
        grip.current = { x, y, w, h, px: e.clientX, py: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      },
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        const from = grip.current;
        if (!from || (!from.moved && Math.hypot(e.clientX - from.px, e.clientY - from.py) < 3)) return;
        from.moved = true;
        onChange(move(e.clientX - from.px, e.clientY - from.py, from));
      },
      onPointerUp: letGo,
      onPointerCancel: letGo,
    };
  };
  const area = () => self.current?.parentElement?.getBoundingClientRect() ?? { width: 0, height: 0 };

  const move: Drag = (dx, dy, from) => {
    const { width, height } = area();
    if (sheet) return { full: false, h: between(120, from.h - dy, height - 8) };
    return { full: false, x: between(80 - from.w, from.x + dx, width - 80), y: between(0, from.y + dy, height - 44) };
  };

  /** Pulls on some of its sides; the others stay where they are. */
  const resize =
    (edge: string): Drag =>
    (dx, dy, { x, y, w, h }) => {
      const { width, height } = area();
      const [narrowest, shortest] = [Math.min(280, w), Math.min(160, h)];
      const next: Partial<Win> = { x, y, w };
      if (edge.includes('e')) next.w = between(narrowest, w + dx, Math.max(w, width - x - 8));
      if (edge.includes('s')) next.h = between(shortest, h + dy, Math.max(h, height - y - 12));
      if (edge.includes('w')) {
        next.x = between(Math.min(x, 8), x + dx, x + w - narrowest);
        next.w = x + w - next.x;
      }
      if (edge.includes('n')) {
        next.y = between(0, y + dy, y + h - shortest);
        next.h = y + h - next.y;
      }
      return next;
    };

  const style = {
    '--x': `${win.x}px`,
    '--y': `${win.y}px`,
    '--w': `${win.w}px`,
    '--h': win.h ? `${win.h}px` : 'auto',
    '--limit': limit ? `${limit}px` : '100%',
    zIndex: win.z,
  } as CSSProperties;
  return (
    <section
      ref={self}
      className={`window${front ? ' front' : ''}${win.full ? ' full' : ''} ${className}`}
      style={style}
      role="dialog"
      aria-label={title}
      tabIndex={-1}
      onPointerDownCapture={() => !front && onFront?.()}
    >
      <header {...drag(move)} onDoubleClick={() => onChange({ full: !win.full })}>
        <h2>{title}</h2>
        <button type="button" className="grow" aria-label={win.full ? 'Make smaller' : 'Fill the screen'} onClick={() => onChange({ full: !win.full })}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            {win.full ? <path d="M5.5 3.5h7v7M3.5 5.5h7v7h-7z" /> : <path d="M3.5 3.5h9v9h-9z" />}
          </svg>
        </button>
        <button type="button" aria-label={`Close ${title}`} onClick={onClose}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
          </svg>
        </button>
      </header>
      <div className="window-body">{children}</div>
      {EDGES.map((edge) => (
        <i key={edge} className={`edge edge-${edge}`} {...drag(resize(edge))}>
          {edge === 'se' && (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M13 5l-8 8M13 9.5L9.5 13" />
            </svg>
          )}
        </i>
      ))}
    </section>
  );
}
