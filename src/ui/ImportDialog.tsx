import { Upload, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DEVICE_COLUMNS, deviceRowAction, deviceRowErrors, importDevices, LINK_COLUMNS, parseDeviceCsv, type ImportRow } from '../model/csv';
import { FLOW_COLUMNS, importFlows, importLinks, importRules, parseFlowCsv, parseLinkCsv, parseRuleCsv, RULE_COLUMNS } from '../model/csvImport';
import type { Project } from '../model/schema';
import { useProject } from '../store/useProject';

export type ImportKind = 'devices' | 'links' | 'flows' | 'rules';

interface Row {
  line: number;
  name: string;
  ok: boolean;
  errors: string[];
  /** Device rows only: whether the row adds a device or updates one. */
  updates?: boolean;
}

interface Parsed {
  /** The rows to show, given the dialog's option (replace rules, or update existing devices). */
  rows: (option: boolean) => Row[];
  apply: (project: Project, option: boolean) => Project;
}

const TEXT: Record<ImportKind, { title: string; noun: string; help: ReactNode }> = {
  devices: {
    title: 'Import devices from CSV',
    noun: 'device',
    help: (
      <>
        One device per row with a header line. Only <code>name</code> and <code>type</code> are required. Recognised columns:{' '}
        <code>{DEVICE_COLUMNS.filter((c) => c !== 'area').join(', ')}, tags</code>, and <code>field:Name</code> for each custom field. Types and
        kinds may be ids or labels; zones and sites are matched by name; tags are separated by semicolons. Devices without a site go to the
        site that is open now.
      </>
    ),
  },
  links: {
    title: 'Import network links from CSV',
    noun: 'link',
    help: (
      <>
        One link per row with a header line: <code>{LINK_COLUMNS.join(', ')}</code>, as in the links export. Source and target are device
        names. VLANs may be listed or given as ranges (<code>10 20 30-32</code>); the network is matched by name or subnet.
      </>
    ),
  },
  flows: {
    title: 'Import protocol flows from CSV',
    noun: 'flow',
    help: (
      <>
        One flow per row with a header line: <code>{FLOW_COLUMNS.join(', ')}</code>. Source and target are device names. The protocol may be an
        id or a label. Settings are written as <code>name=value; name=value</code>, as in the flows export; unlisted settings and an empty
        port take the protocol's defaults.
      </>
    ),
  },
  rules: {
    title: 'Import firewall rules from CSV',
    noun: 'rule',
    help: (
      <>
        One rule per row with a header line: <code>{RULE_COLUMNS.join(', ')}</code>, as in the firewall rules export. Source and destination
        are <code>any</code>, <code>zone: Name</code> or a device name. Rules are added in <code>order</code> for each firewall.
      </>
    ),
  },
};

function parse(kind: ImportKind, project: Project, text: string, siteId: string): Parsed {
  if (kind === 'devices') {
    const rows = parseDeviceCsv(project, text, siteId);
    const show = (r: ImportRow, update: boolean): Row => {
      const action = deviceRowAction(r, update);
      return { line: r.line, name: r.name, ok: action !== 'skip', errors: deviceRowErrors(r, update), updates: action === 'update' };
    };
    return { rows: (update) => rows.map((r) => show(r, update)), apply: (p, update) => importDevices(p, rows, update) };
  }
  if (kind === 'links') {
    const rows = parseLinkCsv(project, text).map((r) => ({ ...r, ok: r.value !== null }));
    return { rows: () => rows, apply: (p) => importLinks(p, rows) };
  }
  if (kind === 'flows') {
    const rows = parseFlowCsv(project, text).map((r) => ({ ...r, ok: r.value !== null }));
    return { rows: () => rows, apply: (p) => importFlows(p, rows) };
  }
  const rows = parseRuleCsv(project, text).map((r) => ({ ...r, ok: r.value !== null }));
  return { rows: () => rows, apply: (p, replace) => importRules(p, rows, replace) };
}

/** Reads devices, flows or firewall rules from a CSV file, shows which rows are valid, and imports those. */
export function ImportDialog({ kind, onClose }: { kind: ImportKind; onClose: () => void }) {
  const project = useProject((s) => s.project);
  const siteId = useProject((s) => s.activeSiteId);
  const apply = useProject((s) => s.apply);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [parsed, setParsed] = useState<Parsed | null>(null);
  const [fileName, setFileName] = useState('');
  const [replaceRules, setReplaceRules] = useState(true);
  // Re-importing an edited device export should update those devices, not add them again (#76).
  const [updateDevices, setUpdateDevices] = useState(true);
  const option = kind === 'devices' ? updateDevices : replaceRules;
  const text = TEXT[kind];

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const rows = parsed?.rows(option) ?? [];
  const valid = rows.filter((r) => r.ok);
  const invalid = rows.filter((r) => !r.ok);
  const updating = valid.filter((r) => r.updates).length;
  const plural = (n: number) => `${n} ${text.noun}${n === 1 ? '' : 's'}`;

  return (
    <dialog ref={dialog} className="gallery-dialog import-dialog" aria-labelledby="import-title" onClose={onClose}>
      <header>
        <h2 id="import-title">{text.title}</h2>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>
      </header>
      <div className="import-dialog__body">
        <p className="muted">{text.help}</p>
        {/* A real button: a label around a hidden input cannot be reached with the keyboard. */}
        <button type="button" className="button file-button" onClick={() => input.current?.click()}>
          <Upload size={16} />
          {fileName || 'Choose a CSV file…'}
        </button>
        <input
          ref={input}
          type="file"
          accept=".csv,text/csv"
          hidden
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            setFileName(file.name);
            setParsed(parse(kind, project, await file.text(), siteId));
          }}
        />
        {kind === 'rules' && (
          <label className="toggle">
            <input type="checkbox" checked={replaceRules} onChange={(e) => setReplaceRules(e.target.checked)} />
            <span>Replace the existing rules of each firewall named in the file (otherwise add after them)</span>
          </label>
        )}
        {kind === 'devices' && (
          <label className="toggle">
            <input type="checkbox" checked={updateDevices} onChange={(e) => setUpdateDevices(e.target.checked)} />
            <span>Update devices that already exist on this site (matched by name) instead of adding them again</span>
          </label>
        )}
        {parsed && (
          <>
            <p role="status">
              <strong>{plural(valid.length)}</strong> ready to import
              {updating > 0 && (
                <>
                  {' '}
                  ({valid.length - updating} new, {updating} updated)
                </>
              )}
              {invalid.length > 0 && (
                <>
                  , <strong className="text-danger">{invalid.length}</strong> row(s) will be skipped:
                </>
              )}
            </p>
            {invalid.length > 0 && (
              <ul className="import-errors">
                {invalid.map((r) => (
                  <li key={r.line}>
                    Line {r.line}
                    {r.name ? ` (${r.name})` : ''}: {r.errors.join('; ')}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
      <footer className="import-dialog__footer">
        <button type="button" className="button" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="button button--primary"
          disabled={valid.length === 0}
          onClick={() => {
            if (parsed) apply((p) => parsed.apply(p, option));
            onClose();
          }}
        >
          Import {plural(valid.length)}
        </button>
      </footer>
    </dialog>
  );
}
