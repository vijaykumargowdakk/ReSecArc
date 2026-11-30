// Values computed from the project that several components need. Each is cached per project
// object, so it is computed once per change however many panels read it.
import { findingsByItem, runChecks, type Finding } from '../model/checks';
import { deriveConduits, type Conduit } from '../model/conduits';
import type { Project } from '../model/schema';
import { useProject } from './useProject';

export function cached<T>(compute: (p: Project) => T): (p: Project) => T {
  const cache = new WeakMap<Project, T>();
  return (p) => {
    let value = cache.get(p);
    if (value === undefined) {
      value = compute(p);
      cache.set(p, value);
    }
    return value;
  };
}

export const conduitsOf = cached(deriveConduits);
export const findingsOf = cached(runChecks);
export const findingsByItemOf = cached((p) => findingsByItem(p, findingsOf(p)));

export function useConduits(): Conduit[] {
  return conduitsOf(useProject((s) => s.project));
}

export function useFindings(): Finding[] {
  return findingsOf(useProject((s) => s.project));
}

/** Findings per device, link and flow id. */
export function useFindingsByItem(): Map<string, Finding[]> {
  return findingsByItemOf(useProject((s) => s.project));
}
