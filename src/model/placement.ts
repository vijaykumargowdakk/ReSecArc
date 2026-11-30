// Where a device goes when it is added by clicking, and the lane geometry the tidy layout shares.
// Kept apart from layout.ts so the palette can place devices without loading the tidy layout.
import type { Rect } from './areas';
import { LANE_HEIGHT, laneTop, NODE_HEIGHT, NODE_WIDTH } from './purdue';
import type { Project, PurdueLevel } from './schema';

/** Left edge of the first device in a lane, clear of the lane label. */
export const LAYOUT_LEFT = 220;
export const LAYOUT_GAP = 30;

const STEP = NODE_WIDTH + LAYOUT_GAP;

type Point = { x: number; y: number };

/** The centre line of a device row for `level`, kept inside `rect` when the row belongs to an area. */
export function rowY(level: PurdueLevel, rect?: Rect): number {
  const top = laneTop(level);
  if (!rect) return top + (LANE_HEIGHT - NODE_HEIGHT) / 2;
  const lo = Math.max(top, rect.y);
  const hi = Math.min(top + LANE_HEIGHT, rect.y + rect.height);
  return (lo + hi) / 2 - NODE_HEIGHT / 2;
}

/**
 * The first spot in a lane, from the left, where a new device would not cover another device or note
 * on the site. Used when a device is added by clicking rather than dropped at a chosen point.
 */
export function freeSpotInLane(project: Project, siteId: string, level: PurdueLevel): Point {
  const y = Math.round(rowY(level));
  const taken = [
    ...project.devices.filter((d) => d.siteId === siteId).map((d) => ({ ...d.position, w: NODE_WIDTH, h: NODE_HEIGHT })),
    ...project.notes.filter((n) => n.siteId === siteId).map((n) => ({ ...n.position, w: n.width, h: NODE_HEIGHT })),
  ];
  for (let x = LAYOUT_LEFT; ; x += STEP) {
    const clash = taken.some((t) => x < t.x + t.w + LAYOUT_GAP / 2 && x + NODE_WIDTH + LAYOUT_GAP / 2 > t.x && y < t.y + t.h && y + NODE_HEIGHT > t.y);
    // Positions are bounded, so the scan always ends; past the bound the last spot is reused.
    if (!clash || x > 900_000) return { x, y };
  }
}

/** True when two device nodes on the same site would overlap; used by tests and as a sanity check. */
export function overlapping(a: Point, b: Point): boolean {
  return Math.abs(a.x - b.x) < NODE_WIDTH && Math.abs(a.y - b.y) < NODE_HEIGHT;
}
