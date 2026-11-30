// The IP plan's derived values (address warnings, link warnings), cached per project like the ones in
// derived.ts. Kept apart so the IP plan code loads only with the panels that show it, not at startup.
import { addressReport, linkIssues, type AddressReport } from '../model/ipam';
import { cached } from './derived';
import { useProject } from './useProject';

export const addressReportOf = cached(addressReport);
export const linkIssuesOf = cached((p) => linkIssues(p, addressReportOf(p)));

export function useAddressReport(): AddressReport {
  return addressReportOf(useProject((s) => s.project));
}

export function useLinkIssues(): Map<string, string[]> {
  return linkIssuesOf(useProject((s) => s.project));
}
