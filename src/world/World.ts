import { NOTE, onNote } from './bedroom';
import { COVERS } from './content';
import { PLACE, route, tileAt } from './map';
import { project, type P2 } from './paint';
import type { Pose, View } from './person';
import { Shown, pictureOf } from './pictures';
import type { Rect, Sprite } from './place';

/** CSS pixels per unit before the camera zooms. */
const BASE = 50;
const { view: VIEW, spots: SPOTS } = PLACE;
/** The closest a visitor can zoom, in pixels per unit. */
const CLOSEST = 170;
const WALK = 3.1; // units a second
/** How long an animal hops about after being petted, in milliseconds. */
const HAPPY = 3000;
/** How long the wheel has to rest after the walk in before it zooms, in milliseconds. */
const LULL = 180;
/** How far along the walk in the furniture starts to arrive. */
const NEAR = 0.12;
/** The floor under the note. Nobody walks over it. */
const UNDER_NOTE: Rect = around(NOTE.at, 0.7);
/** The furthest corner of the note, which its mark is over. */
const OVER_NOTE: P2 = [project(...NOTE.at)[0], project(...onNote(1, 0))[1]];
/** How near the note a click still counts, in pixels: to either side, up to the top of its mark, and below. */
const REACH = { side: 26, up: 84, down: 24 };

/** Where the note lay in the window when it was picked up: its first corner, the end of its top edge, and the corner under the first. */
export type Lying = [P2, P2, P2];

interface Actor {
  el: HTMLDivElement;
  sprite: Sprite;
  pictures: Shown[];
  z: number;
  timer?: number;
  pet?: Pet;
}

/** Somebody on the floor. */
interface Walker {
  pos: P2;
  path: P2[];
  /** How far they've walked, for their legs. */
  stepped: number;
  /** Everyone is drawn facing left, and mirrored to face right. */
  flip: boolean;
}

/** While the visitor is still on the way in. 0 is out in the yard, 1 is in the room. */
interface Outside {
  at: number;
  /** Where the page is scrolled to, which `at` catches up with. */
  to: number;
  /** Zhi Hang's walk in, and how far along each point of it is, in units. */
  points: P2[];
  far: number[];
  walking: boolean;
  /** What the camera ends up on, if not the whole room. */
  end?: Shot;
  /** On the way out, and still in the room. */
  leaving: boolean;
}

/** What the camera is looking at, and how many pixels a unit takes. */
interface Shot {
  x: number;
  y: number;
  u: number;
}

interface Pet extends Walker {
  name: string;
  actor: Actor;
  /** Holds the pictures, so it can be mirrored while `el` puts it in place. */
  body: HTMLDivElement;
  tag: HTMLButtonElement;
  /** Half the floor it takes up. */
  room: number;
  /** It was just petted, and stops hopping when this timer runs out. */
  happy?: number;
}

interface Options {
  /** Where a click leads: 'shelf', 'desk/bittle', or null to step back. */
  onOpen(path: string | null): void;
  /** Zhi Hang was clicked out in the yard. */
  onComeIn(): void;
  /** An animal got petted. */
  onPet(name: string): void;
  /** Start in the yard rather than in the room. */
  outside: boolean;
  /** The note with the quests is still on the floor. A click on it opens 'note'. */
  note: boolean;
  /** The places to visit, for the keyboard. */
  labels: { id: string; title: string }[];
  still: boolean;
}

const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** Starts and ends gently. */
const ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));

function around([x, y]: P2, r: number): Rect {
  return [x - r, y - r, x + r, y + r];
}

/** Moves somebody along their path. Returns the last direction they went. */
function advance(who: Walker, far: number): P2 | null {
  let way: P2 | null = null;
  while (far > 0 && who.path.length) {
    const [tx, ty] = who.path[0];
    const [dx, dy] = [tx - who.pos[0], ty - who.pos[1]];
    const d = Math.hypot(dx, dy);
    const go = Math.min(d, far);
    who.pos = d <= far ? [tx, ty] : [who.pos[0] + (dx / d) * go, who.pos[1] + (dy / d) * go];
    if (d <= far) who.path.shift();
    who.stepped += go;
    far -= d;
    if (d > 0.02) way = [dx, dy];
  }
  return way;
}

/** The place this many units along a walk. */
function along({ points, far }: Outside, units: number): P2 {
  const i = Math.max(1, far.findIndex((v) => v >= units));
  const [[ax, ay], [bx, by]] = [points[i - 1], points[i]];
  const t = clamp((units - far[i - 1]) / (far[i] - far[i - 1] || 1));
  return [ax + (bx - ax) * t, ay + (by - ay) * t];
}

/** The room: puts the pictures in place, moves the camera, and walks Zhi Hang and the animals around. */
export class World {
  private stage = document.createElement('div');
  private actors: Actor[] = [];
  private floor: HTMLDivElement;
  private tags = new Map<string, HTMLButtonElement>();
  private pets: Pet[] = [];
  private roamer = 0;
  /** The note on the floor, and what bobs above it. */
  private note?: { actor: Actor; mark: HTMLDivElement };
  /** It has been taken off the page. */
  private gone = false;

  private me = document.createElement('div');
  private body = document.createElement('div');
  private hello = document.createElement('p');
  private zhi: Walker = { pos: [...PLACE.start], path: [], stepped: 0, flip: false };
  private view: View = 'front';
  private figures = new Map<string, Shown>();
  private shown = '';

  private cam: Shot = { x: 0, y: 0, u: BASE };
  private goal: Shot = { x: 0, y: 0, u: BASE };
  private before: Shot | null = null;
  private out: Outside | null = null;
  /** What's behind the yard, and what's around the room. One fades into the other on the way in. */
  private yard: HTMLDivElement[] = [];
  private around: HTMLDivElement[] = [];
  /** Start downloading the room on the first step, before the furniture comes into view. */
  private startWalk = () => {};
  private walkingIn = new Promise<void>((done) => (this.startWalk = done));
  /** Lets the furniture in. It waits until the room can be seen. */
  private letIn = () => {};
  private near = new Promise<void>((done) => (this.letIn = done));
  /** When the wheel last turned, and whether it's still turning from the walk in. */
  private wheeled = 0;
  private coasting = false;
  /** The place the camera is at. */
  private zone: string | null = null;
  private inset = { right: 0, bottom: 0, top: 0 };
  private moved = false;
  private raf = 0;
  private last = 0;
  private off = new AbortController();
  private watcher: ResizeObserver;
  private lit: string | null = null;

  constructor(private host: HTMLElement, private options: Options) {
    this.stage.className = 'stage';
    host.append(this.stage);

    this.floor = this.layer(1);
    for (const sprite of PLACE.tiles[0].sprites) {
      if (sprite.loose && !options.note) continue;
      const actor: Actor = { el: this.layer(10), sprite, pictures: [], z: 10 };
      this.actors.push(actor);
      if (sprite.loose) this.putNote(actor);
    }

    this.me.className = 'me';
    this.me.hidden = true;
    this.body.className = 'me-body';
    this.me.append(this.body);
    this.stage.append(this.me);

    // Names stay hidden until the keyboard reaches them
    for (const { id, title } of options.labels) {
      if (!SPOTS[id]) continue;
      const tag = this.label(id, title);
      this.move(tag, project(...SPOTS[id].tag));
      tag.addEventListener('click', () => options.onOpen(id));
      tag.addEventListener('focus', () => tag.matches(':focus-visible') && this.reveal(id));
      tag.addEventListener('blur', () => this.light(null));
    }

    for (const actor of this.actors) {
      const { pet: name, at } = actor.sprite;
      if (!name) continue;
      const body = document.createElement('div');
      body.className = 'pet';
      actor.el.append(body);
      const tag = this.label(name, name);
      const pet: Pet = { name, actor, body, tag, room: (at[2] - at[0]) / 2, pos: [(at[0] + at[2]) / 2, (at[1] + at[3]) / 2], path: [], stepped: 0, flip: false };
      actor.pet = pet;
      this.pets.push(pet);
      this.put(pet);
      tag.classList.add('tag-pet');
      tag.setAttribute('aria-label', `Pet ${name}`);
      tag.addEventListener('click', () => this.petIt(pet));
      tag.addEventListener('focus', () => tag.matches(':focus-visible') && this.reveal(name));
      tag.addEventListener('blur', () => this.light(null));
    }

    this.hello.className = 'hello';
    this.hello.textContent = this.note ? 'I left you a note!' : 'Take a look around!';
    this.me.append(this.hello);

    if (options.outside) this.stepOut(0);
    else this.letIn();
    this.sort();
    this.bindPointer();
    document.addEventListener('visibilitychange', this.syncAnimations, { signal: this.off.signal });
    this.watcher = new ResizeObserver(() => this.resize());
    this.watcher.observe(host);
    this.resize(true);
    if (!options.still) this.roam();
  }

  /** The note, with something above it so it gets noticed. */
  private putNote(actor: Actor) {
    const at = project(...NOTE.at);
    actor.el.classList.add('note');
    const glow = document.createElement('i');
    this.move(glow, at);
    actor.el.append(glow);
    const mark = document.createElement('div');
    mark.className = 'mark';
    this.move(mark, OVER_NOTE);
    const img = new Image();
    img.alt = '';
    img.src = pictureOf('note-mark').src;
    mark.append(img);
    this.stage.append(mark);
    this.note = { actor, mark };
    const tag = this.label('note', 'Pick up');
    this.move(tag, at);
    tag.classList.add('tag-note');
    tag.setAttribute('aria-label', 'Pick up the note');
    tag.addEventListener('click', () => this.options.onOpen('note'));
    tag.addEventListener('focus', () => tag.matches(':focus-visible') && this.reveal('note'));
    tag.addEventListener('blur', () => this.light(null));
  }

  /** Takes the note off the floor. Returns where it was in the window. */
  take(): Lying | null {
    const { note } = this;
    if (!note) return null;
    this.note = undefined;
    this.light(null);
    this.hello.remove();
    note.actor.el.remove();
    note.mark.remove();
    this.tags.get('note')?.remove();
    this.tags.delete('note');
    this.actors = this.actors.filter((actor) => actor !== note.actor);
    const { left, top, width, height } = this.host.getBoundingClientRect();
    const { x, y, u } = this.cam;
    const corner = (a: number, b: number): P2 => {
      const [px, py] = project(...onNote(a, b));
      return [left + width / 2 + (px - x) * u, top + height / 2 + (py - y) * u];
    };
    return [corner(0, 0), corner(1, 0), corner(0, 1)];
  }

  private label(id: string, title: string) {
    const tag = document.createElement('button');
    tag.className = 'tag';
    tag.type = 'button';
    tag.textContent = title;
    this.stage.append(tag);
    this.tags.set(id, tag);
    return tag;
  }
  private move(el: HTMLElement, [x, y]: P2) {
    el.style.left = `${x * BASE}px`;
    el.style.top = `${y * BASE}px`;
  }

  destroy() {
    this.gone = true;
    cancelAnimationFrame(this.raf);
    clearTimeout(this.roamer);
    this.off.abort();
    this.watcher.disconnect();
    this.actors.forEach((a) => clearInterval(a.timer));
    this.pets.forEach((pet) => clearTimeout(pet.happy));
    this.stage.remove();
  }

  // ─── Pictures ─────────────────────────────────────────────────────────────
  private layer(z: number) {
    const el = document.createElement('div');
    el.className = 'sprite';
    el.style.zIndex = String(z);
    this.stage.append(el);
    return el;
  }

  private mount(el: HTMLElement, { img, at: { x, y, w, h } }: Shown) {
    img.style.cssText = `left:${x * BASE}px;top:${y * BASE}px;width:${w * BASE}px;height:${h * BASE}px`;
    el.append(img);
  }

  private flipTo(actor: Actor, frame: number) {
    actor.pictures.forEach((p, i) => (p.img.hidden = i !== frame));
  }

  /** Puts something in its place, with a little drop. */
  private land(el: HTMLElement, pictures: Shown[]) {
    pictures.forEach((p) => this.mount(el, p));
    el.classList.add('land');
  }

  private landActor(actor: Actor) {
    this.flipTo(actor, 0);
    this.land(actor.pet?.body ?? actor.el, actor.pictures);
    this.animate(actor);
  }

  private syncAnimations = () => this.actors.forEach((actor) => this.animate(actor));

  private animate(actor: Actor) {
    const { sprite, pet, timer } = actor;
    const n = this.options.still ? 1 : (sprite.frames ?? 1);
    if (n === 1 || !(pet?.body ?? actor.el).classList.contains('land')) return;
    if (document.hidden || (this.zone && COVERS.includes(this.zone))) {
      clearInterval(timer);
      actor.timer = undefined;
      return;
    }
    if (timer !== undefined) return;
    let i = 0;
    actor.timer = window.setInterval(() => {
      i = (i + 1) % n;
      // Another picture would start the hop over
      if (!pet?.path.length && !pet?.happy) this.flipTo(actor, i);
    }, sprite.every);
  }

  /**
   * The floor first, then everything on it as it arrives: back to front, if the connection keeps up. Whatever else
   * there is to fetch waits until the room is there. For someone starting in the yard, that comes before any of it.
   */
  async load() {
    const { still } = this.options;
    const outside = !!this.out;
    const [tile] = PLACE.tiles;
    for (const { sprite, pet, pictures } of this.actors) {
      // Animals have two more pictures, for walking
      const n = still ? 1 : (sprite.frames ?? 1) + (pet ? 2 : 0);
      for (let i = 0; i < n; i++) pictures.push(new Shown(`room-${sprite.name}${i ? `-${i}` : ''}`));
    }
    const yard = this.loadYard();
    if (outside) {
      await Promise.all([yard, this.figure('front', 0).load()]);
      if (this.gone) return;
      this.appear();
      await this.walkingIn;
      if (this.gone) return;
    }
    const floor = new Shown(`room-${tile.floor}`);
    floor.img.fetchPriority = 'high';
    const laid = floor.load();
    let under: Promise<unknown> = laid;
    // From the yard, walking is the next thing to happen
    if (outside) this.poses();
    const landed = this.actors.map(async (actor, i) => {
      const loaded = Promise.all(actor.pictures.map((p) => p.load()));
      const turn = Promise.all([laid, this.near]).then(() => pause(still ? 0 : 40 * (i + 1)));
      // Something on the furniture waits for the furniture
      const base = actor.sprite.onTop ? under : turn;
      const here = Promise.all([loaded, turn, base]).then(() => this.gone || this.landActor(actor));
      if (!actor.sprite.onTop) under = here;
      return here;
    });
    await laid;
    if (this.gone) return;
    this.land(this.floor, [floor]);
    if (!outside) {
      this.appear();
      this.poses();
    }
    const scenery = this.loadScenery();
    await Promise.all(landed);
    if (!this.gone) this.stage.classList.add('ready');
    await scenery;
  }

  /** Everything Zhi Hang needs for walking. */
  private poses() {
    if (this.options.still) return;
    for (const view of ['front', 'back'] as View[]) for (const pose of [0, 1, 2] as Pose[]) void this.figure(view, pose).load();
  }

  /** The grass, the stones and what's behind them. */
  private loadYard() {
    const { ground, backdrop } = PLACE.way;
    return Promise.all(
      [...backdrop, ...ground].map(async (piece) => {
        const behind = backdrop.includes(piece);
        const el = this.layer(behind ? 0 : 8);
        if (behind) this.yard.push(el);
        this.fade();
        const picture = new Shown(`room-${piece.name}`);
        await picture.load();
        if (this.gone) return;
        el.classList.add('yard');
        if (piece.fades) el.classList.add('fades');
        this.mount(el, picture);
      }),
    );
  }

  /** The hills and clouds around the scene, behind it or in front of its lower edge. */
  private loadScenery() {
    return Promise.all(
      PLACE.scenery.map(async (piece, i) => {
        const picture = new Shown(`room-${piece.name}`);
        await picture.load();
        if (this.gone) return;
        const el = this.layer(piece.front ? 9 : 0);
        this.around.push(el);
        this.fade();
        el.classList.add('scenery', piece.still ? 'still' : 'drift');
        if (piece.fades) el.classList.add('fades');
        el.style.animationDelay = `${-i * 2.7}s`;
        this.mount(el, picture);
      }),
    );
  }

  // ─── What's in front of what ──────────────────────────────────────────────
  private sort() {
    type Node = { at: Rect; set: (z: number) => void; walks?: boolean; seen?: boolean };
    const nodes: Node[] = [{ at: around(this.zhi.pos, 0.12), set: (z) => (this.me.style.zIndex = String(z)), walks: true }];
    this.actors.forEach((actor, i) => {
      const { sprite } = actor;
      const set = (z: number) => {
        actor.z = z;
        actor.el.style.zIndex = String(z);
      };
      if (sprite.back) return set(10 + (sprite.opens ? 1 : 0));
      if (sprite.onTop) return;
      if (actor.pet) return void nodes.push({ at: around(actor.pet.pos, actor.pet.room), set, walks: true });
      const riders: Actor[] = [];
      for (let k = i + 1; this.actors[k]?.sprite.onTop; k++) riders.push(this.actors[k]);
      nodes.push({
        at: sprite.at,
        set: (z) => {
          set(z);
          riders.forEach((rider) => {
            rider.z = z + 1;
            rider.el.style.zIndex = String(z + 1);
          });
        },
      });
    });
    const behind = (a: Node, b: Node) => {
      const before = a.at[2] <= b.at[0] + 0.02 || a.at[3] <= b.at[1] + 0.02;
      const after = b.at[2] <= a.at[0] + 0.02 || b.at[3] <= a.at[1] + 0.02;
      // Two walkers in the same spot: whoever is further down the picture is in front
      if (before === after && a.walks && b.walks) return a.at[0] + a.at[1] + a.at[2] + a.at[3] < b.at[0] + b.at[1] + b.at[2] + b.at[3];
      return before && !after;
    };
    let z = 20;
    const visit = (node: Node) => {
      if (node.seen) return;
      node.seen = true;
      for (const other of nodes) if (other !== node && behind(other, node)) visit(other);
      node.set((z += 2));
    };
    nodes.forEach(visit);
  }

  // ─── Zhi Hang ─────────────────────────────────────────────────────────────
  private showMe() {
    const { pos, path, stepped, flip } = this.zhi;
    const pose = ((this.out ? this.out.walking : path.length) ? 1 + (Math.floor(stepped / 0.42) % 2) : 0) as Pose;
    const key = `${this.view}-${pose}`;
    const [x, y] = project(...pos);
    this.me.style.transform = `translate(${x * BASE}px, ${y * BASE}px)`;
    this.body.style.scale = flip ? '-1 1' : '';
    if (key === this.shown) return;
    const next = this.figure(this.view, pose);
    // Until it's here, the last one will do
    if (!next.img.naturalWidth) return void next.load().then(() => next.img.naturalWidth && this.showMe());
    this.shown = key;
    if (!next.img.parentNode) this.mount(this.body, next);
    this.figures.forEach((p) => (p.img.hidden = p !== next));
  }
  private appear() {
    this.me.hidden = false;
    this.body.classList.add('land');
    this.showMe();
  }
  private figure(view: View, pose: Pose) {
    const name = `me-${view}-${pose}`;
    const figure = this.figures.get(name) ?? new Shown(name);
    this.figures.set(name, figure);
    return figure;
  }

  walkTo(to: P2) {
    const path = route(this.zhi.pos, to, undefined, [...this.pets.map((pet) => around(pet.pos, pet.room)), ...(this.note ? [UNDER_NOTE] : [])]);
    if (!path.length) return;
    if (this.options.still) {
      this.zhi.pos = path[path.length - 1];
      this.sort();
      this.showMe();
      return;
    }
    this.zhi.path = path;
    this.wake();
  }

  /** Stands still, facing whoever's there. */
  private stop() {
    this.zhi.path = [];
    this.view = 'front';
    this.showMe();
  }

  private step(dt: number) {
    const way = advance(this.zhi, WALK * dt);
    if (way) {
      const [dx, dy] = way;
      this.view = dx + dy < -0.01 ? 'back' : 'front';
      if (Math.abs(dx - dy) > 0.01) this.zhi.flip = this.view === 'front' ? dx - dy > 0 : dx - dy < 0;
    }
    if (!this.zhi.path.length) this.view = 'front';
    this.showMe();
  }

  // ─── The way in ───────────────────────────────────────────────────────────
  /** Puts Zhi Hang on the path between the yard and where they are now. */
  private stepOut(at: number, end?: Shot, leaving = false) {
    const { wait, door } = PLACE.way;
    const { pos } = this.zhi;
    const points: P2[] = [wait, door, ...route(door, pos).slice(0, -1), [...pos]];
    let sum = 0;
    const far = points.map(([x, y], i) => (sum += i ? Math.hypot(x - points[i - 1][0], y - points[i - 1][1]) : 0));
    this.out = { at, to: at, points, far, walking: false, end, leaving };
    this.host.classList.add('outside');
    this.comeAlong(0);
  }

  /** The page was scrolled this far: 0 is out in the yard, 1 is in the room. */
  approach(to: number) {
    if (!this.out) return;
    if (to > 0) this.startWalk();
    this.out.to = clamp(to);
    this.wake();
  }

  /** Into the room, however far along they are. `now` skips the rest of the walk. */
  comeIn(now = false) {
    const { out } = this;
    if (!out) return;
    this.startWalk();
    out.to = 1;
    if (now) {
      out.at = 1;
      this.comeAlong(0);
    }
    this.wake();
  }

  /** Back out to the yard from the room. The scrolling takes it from there. */
  goOut(now = false) {
    if (this.out) return;
    this.zone = null;
    this.before = null;
    this.zhi.path = [];
    for (const pet of this.pets) pet.path = [];
    this.stepOut(1, { ...this.cam }, true);
    if (now) this.out!.at = this.out!.to = 0;
    this.comeAlong(0);
  }

  /** Moves Zhi Hang along, and the camera with them. Returns whether they've caught up with the page. */
  private comeAlong(dt: number) {
    const out = this.out!;
    const { zhi } = this;
    out.at += (out.to - out.at) * (this.options.still ? 1 : 1 - Math.exp(-dt * 8));
    const there = Math.abs(out.to - out.at) < 0.0008;
    if (there) out.at = out.to;
    // The camera has a moment to itself at either end
    const t = clamp((out.at - 0.05) / 0.85);
    zhi.stepped = t * out.far[out.far.length - 1];
    const pos = along(out, zhi.stepped);
    const [dx, dy] = [pos[0] - zhi.pos[0], pos[1] - zhi.pos[1]];
    zhi.pos = pos;
    out.walking = !there && t > 0 && t < 1;
    if (!out.walking) this.view = 'front';
    else if (dx || dy) {
      this.view = dx + dy < 0 ? 'back' : 'front';
      if (dx !== dy) zhi.flip = this.view === 'front' ? dx > dy : dx < dy;
    }
    // In the yard they look at what's written beside them
    if (t === 0) zhi.flip = true;
    this.sort();
    this.showMe();
    this.fade();
    if (out.at > NEAR) this.letIn();
    if (out.at < 0.97) out.leaving = false;
    // However close they were before they left, they come back to the whole room
    if (out.at === 0) out.end = undefined;
    this.cam = this.follow(out);
    this.goal = { ...this.cam };
    if (out.at === 1 && !out.leaving) {
      this.out = null;
      this.host.classList.remove('outside');
      this.moved = !!out.end;
      this.wheeled = performance.now();
      this.coasting = true;
    }
    this.place();
    return there;
  }

  private fade() {
    const at = this.out?.at ?? 1;
    for (const el of this.yard) el.style.opacity = String(1 - ease(at / 0.28));
    for (const el of this.around) el.style.opacity = String(ease((at - 0.1) / 0.3));
  }

  /** The camera on the way in. It stays with Zhi Hang, and pulls back until the room fits. */
  private follow({ at, points, end = this.overview() }: Outside): Shot {
    const { w, h } = this.size;
    const wide = w > 720 && w > h;
    // Where Zhi Hang's feet are in the window, out in the yard and halfway
    const first = wide ? { x: w * 0.305, y: h * 0.72, u: Math.min(h * 0.19, w * 0.105) } : { x: w * 0.64, y: h * 0.775, u: Math.min(h * 0.108, w * 0.205) };
    const mid = { x: w * 0.72, y: h * 0.74 };
    const [hx, hy] = project(...points[points.length - 1]);
    const last = { x: w / 2 + (hx - end.x) * end.u, y: h / 2 + (hy - end.y) * end.u };
    const e = ease(at);
    const curve = (a: number, b: number, c: number) => (1 - e) ** 2 * a + 2 * e * (1 - e) * b + e * e * c;
    const u = first.u * (end.u / first.u) ** ease((at - 0.1) / 0.9);
    const [x, y] = project(...this.zhi.pos);
    return { u, x: x - (curve(first.x, mid.x, last.x) - w / 2) / u, y: y - (curve(first.y, mid.y, last.y) - h / 2) / u };
  }

  // ─── The animals ──────────────────────────────────────────────────────────
  /** Every now and then one of them gets up, wanders somewhere near and settles down again. */
  private roam() {
    this.roamer = window.setTimeout(() => {
      const covered = !!this.zone && COVERS.includes(this.zone);
      const idle = this.pets.filter((pet) => !pet.path.length && !pet.happy && pet.actor.pictures.length && this.lit !== pet.name);
      const pet = idle[Math.floor(Math.random() * idle.length)];
      if (pet && !covered && !this.out && !document.hidden) this.wander(pet);
      this.roam();
    }, 7000 + Math.random() * 9000);
  }

  wander(pet: Pet) {
    const [x0, y0, x1, y1] = PLACE.roam ?? [0, 0, ...PLACE.size];
    const others = [around(this.zhi.pos, 0.3), ...this.pets.filter((p) => p !== pet).map((p) => around(p.path[p.path.length - 1] ?? p.pos, p.room)), ...(this.note ? [UNDER_NOTE] : [])];
    for (let tries = 0; tries < 12; tries++) {
      const turn = Math.random() * Math.PI * 2;
      const far = 1.3 + Math.random() * 2.2;
      const to: P2 = [pet.pos[0] + Math.cos(turn) * far, pet.pos[1] + Math.sin(turn) * far];
      if (to[0] < x0 || to[0] > x1 || to[1] < y0 || to[1] > y1) continue;
      const path = route(pet.pos, to, pet.room, others);
      const end = path[path.length - 1];
      // Not a long way round, or up against the furniture
      if (!end || path.length > 3 || Math.hypot(end[0] - to[0], end[1] - to[1]) > 0.3) continue;
      pet.path = path;
      this.wake();
      return;
    }
  }

  private stepPet(pet: Pet, dt: number) {
    const way = advance(pet, (pet.actor.sprite.pace ?? 1) * dt);
    if (way && Math.abs(way[0] - way[1]) > 0.05) pet.flip = way[0] - way[1] > 0;
    this.put(pet);
    const still = pet.actor.pictures.length - 2;
    this.flipTo(pet.actor, pet.path.length ? still + (Math.floor(pet.stepped / 0.2) % 2) : 0);
  }
  /** Puts an animal where it is now, with its name. */
  private put({ actor, body, tag, pos, flip }: Pet) {
    const at = project(...pos);
    this.move(actor.el, at);
    this.move(tag, at);
    body.classList.toggle('turned', flip);
  }

  // ─── Camera ───────────────────────────────────────────────────────────────
  private get size() {
    return { w: this.host.clientWidth, h: this.host.clientHeight };
  }
  /** Units that make the whole scene fill the window. */
  private get fit() {
    const { w, h } = this.size;
    return Math.min((w - 24) / (VIEW.x1 - VIEW.x0), (h - 32) / (VIEW.y1 - VIEW.y0));
  }
  private overview() {
    const u = this.fit;
    // On a phone the whole scene would be tiny, so start closer in.
    if (u < 27) return { ...PLACE.phone };
    return { x: (VIEW.x0 + VIEW.x1) / 2, y: (VIEW.y0 + VIEW.y1) / 2, u };
  }
  private resize(jump = false) {
    if (this.out) return void this.comeAlong(0);
    if (!this.moved && !this.before) this.goal = this.overview();
    if (jump) this.cam = { ...this.goal };
    else this.cam = { ...this.goal };
    this.place();
  }
  private place() {
    const { w, h } = this.size;
    const { x, y, u } = this.cam;
    const k = u / BASE;
    this.stage.style.transform = `translate(${w / 2 - x * u}px, ${h / 2 - y * u}px) scale(${k})`;
    this.stage.style.setProperty('--unscale', String(1 / k));
  }
  private limit() {
    const g = this.goal;
    g.u = Math.max(Math.min(this.fit, 24) * 0.9, Math.min(g.u, CLOSEST));
    g.x = Math.max(VIEW.x0, Math.min(VIEW.x1, g.x));
    g.y = Math.max(VIEW.y0, Math.min(VIEW.y1, g.y));
  }
  private wake() {
    if (this.raf) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }
  private tick = (now: number) => {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (this.out) {
      this.raf = this.comeAlong(dt) ? 0 : requestAnimationFrame(this.tick);
      return;
    }
    const pets = this.pets.filter((pet) => pet.path.length);
    const walking = this.zhi.path.length > 0 || pets.length > 0;
    if (this.zhi.path.length) this.step(dt);
    for (const pet of pets) this.stepPet(pet, dt);
    if (walking) this.sort();
    const { cam, goal } = this;
    const k = this.options.still ? 1 : 1 - Math.exp(-dt * 7);
    cam.x += (goal.x - cam.x) * k;
    cam.y += (goal.y - cam.y) * k;
    cam.u += (goal.u - cam.u) * k;
    const settled = Math.abs(goal.x - cam.x) + Math.abs(goal.y - cam.y) < 0.004 && Math.abs(goal.u - cam.u) < 0.04;
    if (settled) this.cam = { ...goal };
    this.place();
    this.raf = settled && !walking ? 0 : requestAnimationFrame(this.tick);
  };

  zoom(factor: number, at?: P2) {
    const { w, h } = this.size;
    const [px, py] = at ?? [(w - this.inset.right) / 2, (h - this.inset.bottom + this.inset.top) / 2];
    const from = this.goal;
    const wx = from.x + (px - w / 2) / from.u;
    const wy = from.y + (py - h / 2) / from.u;
    const u = Math.max(Math.min(this.fit, 24) * 0.9, Math.min(from.u * factor, CLOSEST));
    this.goal = { u, x: wx - (px - w / 2) / u, y: wy - (py - h / 2) / u };
    this.moved = true;
    this.limit();
    this.wake();
  }
  reset() {
    this.moved = false;
    this.before = null;
    this.goal = this.overview();
    this.wake();
  }

  /** Goes up to a place, keeping it in the part of the window that `inset` leaves free. */
  focus(zone: string | null, inset = { right: 0, bottom: 0, top: 0 }) {
    this.inset = inset;
    this.zone = zone;
    this.syncAnimations();
    this.light(null);
    if (zone === null) {
      if (this.before) this.goal = this.before;
      this.before = null;
      this.wake();
      return;
    }
    this.hello.remove();
    this.before ??= { ...this.goal };
    const spot = SPOTS[zone];
    const [x, y] = spot ? project(...(spot.look ?? spot.tag)) : project(this.zhi.pos[0], this.zhi.pos[1], 0.8);
    const { w, h } = this.size;
    const u = spot?.fit ? Math.min((w - inset.right) / spot.fit[0], (h - inset.top - inset.bottom) / spot.fit[1]) : Math.max(this.fit * 1.35, 38, spot?.u ?? 0);
    this.goal = { u, x: x + inset.right / 2 / u, y: y + (inset.bottom - inset.top) / 2 / u };
    if (spot) this.walkTo(spot.stand);
    else this.stop();
    this.wake();
  }

  /** Pets an animal by name, from wherever the camera is. */
  pet(name: string) {
    const pet = this.pets.find((p) => p.name === name);
    if (!pet?.actor.pictures.length) return;
    this.show(project(...pet.pos));
    this.petIt(pet);
  }
  /** Everything there is to do has been done. */
  celebrate(words: string) {
    this.pets.forEach((pet, i) => window.setTimeout(() => this.gone || this.petIt(pet), i * 160));
    this.hello.textContent = words;
    this.me.append(this.hello);
  }

  /** A few hops and a heart. */
  private petIt(pet: Pet) {
    this.options.onPet(pet.name);
    const { tag, body, actor } = pet;
    pet.path = [];
    this.flipTo(actor, 0);
    tag.classList.add('called');
    window.setTimeout(() => tag.classList.remove('called'), 1600);
    body.classList.remove('hop');
    void body.offsetWidth;
    body.classList.add('hop');
    clearTimeout(pet.happy);
    pet.happy = window.setTimeout(() => {
      pet.happy = undefined;
      body.classList.remove('hop');
    }, HAPPY);
    const [x, y] = project(...pet.pos);
    const love = this.layer(899);
    love.classList.add('love');
    this.move(love, [x + (pet.flip ? 0.3 : -0.3), y + actor.pictures[0].at.y]);
    const heart = new Shown('heart');
    void heart.load().then(() => {
      this.mount(love, heart);
      window.setTimeout(() => love.remove(), 1300);
    });
  }

  /** Keeps a tag reached with the keyboard on screen. */
  private reveal(id: string) {
    this.light(id);
    const pet = this.pets.find((p) => p.name === id);
    this.show(pet ? project(...pet.pos) : id === 'note' ? project(...NOTE.at) : project(...SPOTS[id].tag));
  }
  private show([x, y]: P2) {
    if (this.out) return;
    const { w, h } = this.size;
    const sx = w / 2 + (x - this.goal.x) * this.goal.u;
    const sy = h / 2 + (y - this.goal.y) * this.goal.u;
    if (sx > 40 && sx < w - this.inset.right - 40 && sy > this.inset.top + 40 && sy < h - this.inset.bottom - 40) return;
    this.goal = { ...this.goal, x: x + this.inset.right / 2 / this.goal.u, y: y + (this.inset.bottom - this.inset.top) / 2 / this.goal.u };
    this.moved = true;
    this.wake();
  }
  focusTag(id: string) {
    this.tags.get(id)?.focus({ preventScroll: true });
  }

  // ─── Pointer ──────────────────────────────────────────────────────────────
  /** Where a click on this would lead from here. */
  private leads(sprite: Sprite): string | null {
    const { opens } = sprite;
    return opens && opens.split('/')[0] !== this.zone ? opens : null;
  }
  /** Raises whatever leads to this place, or shows an animal's name. */
  light(id: string | null) {
    if (id === this.lit) return;
    this.lit = id;
    for (const { el, sprite } of this.actors) el.classList.toggle('lift', !!id && this.leads(sprite) === id);
    this.tags.forEach((tag, key) => tag.classList.toggle('lit', key === id));
  }

  private toScene(px: number, py: number): P2 {
    const { w, h } = this.size;
    return [this.cam.x + (px - w / 2) / this.cam.u, this.cam.y + (py - h / 2) / this.cam.u];
  }

  private pick(px: number, py: number): Actor | 'me' | null {
    const [x, y] = this.toScene(px, py);
    const [mx, my] = project(...this.zhi.pos);
    const mine = Math.abs(x - mx) < 0.34 && y > my - 1.95 && y < my + 0.1;
    const myZ = Number(this.me.style.zIndex);
    // Out in the yard, the room is still a long way off
    if (this.out) return mine ? 'me' : null;
    if (this.note?.actor.el.classList.contains('land')) {
      const [nx, ny] = project(...NOTE.at);
      const [dx, dy] = [(x - nx) * this.cam.u, (y - ny) * this.cam.u];
      if (Math.abs(dx) < REACH.side && (y - OVER_NOTE[1]) * this.cam.u > -REACH.up && dy < REACH.down) return this.note.actor;
    }
    let best: Actor | null = null;
    for (const actor of this.actors) {
      let at: P2 = [x, y];
      if (actor.pet) {
        const [ox, oy] = project(...actor.pet.pos);
        at = [actor.pet.flip ? ox - x : x - ox, y - oy];
      }
      if ((!best || actor.z >= best.z) && actor.pictures.some((p) => !p.img.hidden && p.hit(...at))) best = actor;
    }
    return mine && (!best || myZ > best.z) ? 'me' : best;
  }

  private bindPointer() {
    const { host } = this;
    const { signal } = this.off;
    const held = new Map<number, P2>();
    let dragged = 0;
    const local = (e: { clientX: number; clientY: number }): P2 => {
      const r = host.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const onTag = (e: Event) => (e.target as HTMLElement).closest?.('.tag');

    host.addEventListener('pointerdown', (e) => {
      if (onTag(e) || e.button) return;
      held.set(e.pointerId, local(e));
      dragged = 0;
      // Out in the yard, a finger scrolls the page
      if (!this.out) host.setPointerCapture(e.pointerId);
    }, { signal });

    host.addEventListener('pointermove', (e) => {
      const at = local(e);
      const from = held.get(e.pointerId);
      if (!from) {
        if (onTag(e) || e.pointerType === 'touch') return;
        const hit = this.pick(...at);
        const id = hit === 'me' ? 'about' : hit && (hit.sprite.pet ?? this.leads(hit.sprite));
        this.light(id);
        host.classList.toggle('can-open', !!id);
        host.classList.toggle('looking', !!this.zone && hit !== 'me' && hit?.sprite.opens?.split('/')[0] === this.zone);
        return;
      }
      const dx = at[0] - from[0];
      const dy = at[1] - from[1];
      dragged += Math.hypot(dx, dy);
      if (dragged < 5 || this.out) return;
      host.classList.add('dragging');
      if (held.size === 2) {
        const other = [...held].find(([id]) => id !== e.pointerId)![1];
        const was = Math.hypot(from[0] - other[0], from[1] - other[1]);
        const is = Math.hypot(at[0] - other[0], at[1] - other[1]);
        if (was > 10) this.zoom(is / was, [(at[0] + other[0]) / 2, (at[1] + other[1]) / 2]);
      }
      this.goal.x -= dx / held.size / this.goal.u;
      this.goal.y -= dy / held.size / this.goal.u;
      this.moved = true;
      this.limit();
      this.cam = { ...this.goal };
      this.place();
      held.set(e.pointerId, at);
    }, { signal });

    const release = (e: PointerEvent) => {
      if (!held.delete(e.pointerId)) return;
      host.classList.remove('dragging');
      if (e.type !== 'pointerup' || dragged >= 5 || held.size) return;
      const at = local(e);
      const hit = this.pick(...at);
      if (this.out) return void (hit && this.options.onComeIn());
      this.hello.remove();
      if (hit === 'me') return this.options.onOpen('about');
      if (hit?.pet) return this.petIt(hit.pet);
      const path = hit && this.leads(hit.sprite);
      if (path) return this.options.onOpen(path);
      if (this.zone) {
        // Anywhere else steps back, except the thing being looked at
        if (hit?.sprite.opens?.split('/')[0] !== this.zone) this.options.onOpen(null);
        return;
      }
      const [x, y] = this.toScene(...at);
      const to: P2 = [y + x / 2, y - x / 2];
      if (tileAt(...to)) this.walkTo(to);
    };
    host.addEventListener('pointerup', release, { signal });
    host.addEventListener('pointercancel', release, { signal });
    host.addEventListener('pointerleave', () => this.light(null), { signal });
    host.addEventListener('wheel', (e) => {
      if (this.out) return;
      e.preventDefault();
      // The scrolling that brought them in runs on for a bit. That isn't zooming.
      const rested = e.timeStamp - this.wheeled > LULL;
      this.wheeled = e.timeStamp;
      if (this.coasting && !rested) return;
      this.coasting = false;
      this.zoom(Math.exp(-Math.max(-80, Math.min(80, e.deltaY)) * (e.ctrlKey ? 0.01 : 0.0022)), local(e));
    }, { signal, passive: false });
  }
}
