import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { World } from './World';

/** How long the whole walk takes when it isn't scrolled by hand, in milliseconds. */
const STROLL = 5200;
/** How far along the walk the name shows up in its corner: once there's no furniture behind it. */
const PAST = 0.84;

/** How much there is to scroll. */
const length = () => document.documentElement.scrollHeight - window.innerHeight;

/** Scrolls the page to `to` at a walking pace, until the visitor takes over. */
function stroll(to: () => number) {
  const from = window.scrollY;
  const start = performance.now();
  const long = STROLL * Math.max(0.25, Math.abs(to() - from) / (length() || 1));
  let raf = 0;
  const stop = () => {
    cancelAnimationFrame(raf);
    for (const type of ['wheel', 'touchstart', 'keydown']) window.removeEventListener(type, stop);
  };
  const tick = (now: number) => {
    const t = Math.min(1, Math.max(0, now - start) / long);
    window.scrollTo(0, from + (to() - from) * (t * t * (3 - 2 * t)));
    if (t < 1) raf = requestAnimationFrame(tick);
    else stop();
  };
  raf = requestAnimationFrame(tick);
  for (const type of ['wheel', 'touchstart', 'keydown']) window.addEventListener(type, stop, { passive: true });
  return stop;
}

interface Options {
  world: RefObject<World | null>;
  /** The address is somewhere in the room, rather than out in the yard. */
  inside: boolean;
  /** It's a place in the room to go straight to. */
  direct: boolean;
  still: boolean;
  /** The visitor scrolled all the way in. */
  onArrive(): void;
}

/**
 * Scrolling the page is the walk from the yard into the room. Once inside, the page stays put at its end and the wheel
 * is for zooming.
 */
export function useWayIn({ world, inside, direct, still, onArrive }: Options) {
  const [going, setGoing] = useState(inside);
  const [past, setPast] = useState(inside);
  const walkOut = useRef(false);
  const stop = useRef(() => {});

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('inside', inside);
    if (inside) {
      setGoing(true);
      setPast(true);
      world.current?.comeIn(direct || still);
      window.scrollTo(0, length());
      return;
    }
    // Leaving starts at the end of the page, where another step would only lead back in
    let turned = !walkOut.current;
    const onScroll = () => {
      const t = Math.min(1, Math.max(0, window.scrollY / (length() || 1)));
      if (t < 0.97) turned = true;
      setGoing(t > 0.02);
      setPast(t > PAST);
      if (still) return void (t > 0.4 && turned && onArrive());
      world.current?.approach(t);
      if (t > 0.995 && turned) onArrive();
    };
    world.current?.goOut(!walkOut.current || still);
    if (walkOut.current && !still) {
      window.scrollTo(0, length());
      stop.current = stroll(() => 0);
    } else window.scrollTo(0, 0);
    walkOut.current = false;
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      stop.current();
      window.removeEventListener('scroll', onScroll);
    };
  }, [world, inside, direct, still, onArrive]);

  return {
    /** On the way. */
    going,
    /** Nearly there. */
    past,
    /** Walks in without scrolling. */
    comeIn: useCallback(() => {
      stop.current();
      if (still) onArrive();
      else stop.current = stroll(length);
    }, [still, onArrive]),
    /** Call this just before the address changes to the yard, to walk there instead of being there. */
    walkOut: useCallback(() => void (walkOut.current = true), []),
  };
}
