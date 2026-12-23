import { useRef, type MouseEvent, type PointerEvent } from 'react';

/**
 * A click anywhere in a view that isn't on something steps back out of it. `things` lists what counts as something,
 * besides links and buttons. Letting go out there after dragging or selecting inside doesn't count.
 */
export function useOutside(things: string, onOut: () => void) {
  const began = useRef(false);
  const outside = (e: { target: EventTarget }) => !(e.target as Element).closest(`a, button, ${things}`);
  return {
    onPointerDown: (e: PointerEvent) => {
      began.current = outside(e);
    },
    // A double click is still one step
    onClick: (e: MouseEvent) => {
      if (began.current && outside(e) && e.detail < 2) onOut();
    },
  };
}
