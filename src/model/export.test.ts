import { describe, expect, it } from 'vitest';
import { loadTemplate } from '../examples/templates';
import { deviceRowAction, devicesToCsv, flowsToCsv, importDevices, parseDeviceCsv, rulesToCsv } from './csv';
import { projectToMarkdown } from './exportDoc';
import { emptyProject, updateDevice } from './ops';
import { laneTop } from './purdue';
import type { Project } from './schema';

function withZonesAndSites(source: Project): Project {
  return { ...emptyProject('copy'), sites: source.sites.map((s) => ({ ...s })), zones: source.zones.map((z) => ({ ...z })) };
}

describe('device CSV', () => {
  it('round-trips names, kinds, levels, zones, sites and asset details', () => {
    const source = loadTemplate('pipeline');
    const target = withZonesAndSites(source);
    const rows = parseDeviceCsv(target, devicesToCsv(source), target.sites[0].id);
    expect(rows.filter((r) => r.errors.length)).toEqual([]);
    const imported = importDevices(target, rows);
    const key = (p: Project) =>
      p.devices
        .map((d) => [d.label, d.type, d.variant, d.purdueLevel, d.zoneId, d.siteId, d.criticality, d.asset.ip].join('|'))
        .sort();
    expect(key(imported)).toEqual(key(source));
  });

  it('re-importing an edited export updates the devices instead of adding them again (issue #76)', () => {
    const base = loadTemplate('water-treatment');
    const id = base.devices.find((d) => d.label === 'Filtration PLC')!.id;
    const p = updateDevice(base, id, { asset: { ...base.devices.find((d) => d.id === id)!.asset, firmware: 'V4.0' } });
    const plc = p.devices.find((d) => d.id === id)!;
    const edited = devicesToCsv(p).replace(/^Filtration PLC,(.*)$/m, (line) => line.replace('V4.0', 'V9.9'));
    expect(edited).toContain('V9.9');
    const rows = parseDeviceCsv(p, edited, p.sites[0].id);
    expect(rows.every((r) => deviceRowAction(r, true) === 'update')).toBe(true);
    const updated = importDevices(p, rows, true);
    expect(updated.devices).toHaveLength(p.devices.length);
    const after = updated.devices.find((d) => d.id === plc.id)!;
    expect(after.asset.firmware).toBe('V9.9');
    expect(after.position).toEqual(plc.position);
    expect(updated.links).toEqual(p.links);
    // Without the option, the same file adds every device again.
    expect(importDevices(p, rows, false).devices).toHaveLength(2 * p.devices.length);
  });

  it('updates only the columns in the file, moves a device to a new level, and adds unmatched rows', () => {
    const p = loadTemplate('water-treatment');
    const plc = p.devices.find((d) => d.label === 'Filtration PLC')!;
    const csv = 'name,type,level,firmware,tags\nfiltration plc,plc,2,V5.1,\nNew RTU,rtu,1,,line-3\n';
    const rows = parseDeviceCsv(p, csv, plc.siteId);
    expect(rows.map((r) => deviceRowAction(r, true))).toEqual(['update', 'add']);
    const next = importDevices(p, rows, true);
    const after = next.devices.find((d) => d.id === plc.id)!;
    expect(after.asset.firmware).toBe('V5.1');
    expect(after.asset.vendor).toBe(plc.asset.vendor); // not in the file: kept
    expect(after.zoneId).toBe(plc.zoneId);
    expect(after.tags).toEqual([]); // in the file and empty: cleared
    expect(after.purdueLevel).toBe(2);
    expect(after.position.y).toBe(laneTop(2) + 37);
    expect(after.position.x).toBe(plc.position.x);
    expect(next.devices.find((d) => d.label === 'New RTU')!.tags).toEqual(['line-3']);
  });

  it('skips an update that would change the type or cannot tell devices apart', () => {
    let p = loadTemplate('water-treatment');
    const plc = p.devices.find((d) => d.label === 'Filtration PLC')!;
    const typed = parseDeviceCsv(p, 'name,type\nFiltration PLC,hmi\n', plc.siteId);
    expect(deviceRowAction(typed[0], true)).toBe('skip');
    expect(typed[0].updateError).toMatch(/cannot change a device's type/);
    expect(deviceRowAction(typed[0], false)).toBe('add');
    p = { ...p, devices: [...p.devices, { ...plc, id: 'twin' }] };
    const twins = parseDeviceCsv(p, 'name,type\nFiltration PLC,plc\n', plc.siteId);
    expect(deviceRowAction(twins[0], true)).toBe('skip');
    expect(twins[0].updateError).toMatch(/2 devices on this site are named/);
  });

  it('accepts labels and short forms, and lays devices out in their lane', () => {
    const p = withZonesAndSites(loadTemplate('water-treatment'));
    const csv = 'Name,Type,Variant,Level,Zone\nNew PLC,PLC,Compact PLC,L1,Control\nNew HMI,hmi,panel,2,\n';
    const rows = parseDeviceCsv(p, csv, p.sites[0].id);
    expect(rows.map((r) => r.errors)).toEqual([[], []]);
    const [plc, hmi] = rows.map((r) => r.device!);
    expect([plc.type, plc.variant, plc.purdueLevel, plc.zoneId]).toEqual(['plc', 'compact', 1, 'zone-control']);
    expect(plc.position.y).toBe(laneTop(1) + 37);
    expect(hmi.zoneId).toBeNull();
  });

  it('reports every problem with its line number', () => {
    const p = emptyProject();
    const csv = 'name,type,variant,level,zone,site,criticality\n,plc,,,,,\nA,toaster,,,,,\nB,plc,quantum,L9,Nowhere,Mars,extreme\n';
    const rows = parseDeviceCsv(p, csv, p.sites[0].id);
    expect(rows.map((r) => [r.line, r.errors])).toEqual([
      [2, ['name is required']],
      [3, ['unknown type "toaster"']],
      [
        4,
        [
          'unknown PLC kind "quantum"',
          'unknown level "L9"',
          'no zone named "Nowhere"; create it first',
          'no site named "Mars"',
          'criticality must be low, medium or high',
        ],
      ],
    ]);
    expect(rows.every((r) => r.device === null)).toBe(true);
  });

  it('exports flows and firewall rules with readable names', () => {
    const p = loadTemplate('water-treatment');
    expect(flowsToCsv(p).split('\n')[1]).toContain('Filtration HMI,Filtration PLC,Modbus,502');
    expect(rulesToCsv(p)).toContain('IT/OT firewall,1,allow,zone: Enterprise,Remote access jump host,https,443');
  });
});

describe('architecture document', () => {
  it('describes zones, conduits, devices, flows and rules for every site', () => {
    const md = projectToMarkdown(loadTemplate('pipeline'), new Date('2026-10-25T00:00:00Z'));
    expect(md).toContain('# Westridge Gas Pipeline (fictional demo)');
    expect(md).toContain('generated by ReSecArc on 2026-10-25');
    expect(md).toContain('## Site: Compressor station 1');
    expect(md).toContain('### Firewall rules: Station firewall');
    expect(md).toContain('| Station controller | PAC | L1 | Station control |');
    expect(md).toContain('Default action when no rule matches: **deny**.');
    expect(md).not.toMatch(/\| undefined/);
  });

  it('lists the attack paths with their ATT&CK for ICS labels', () => {
    const md = projectToMarkdown(loadTemplate('water-treatment'));
    expect(md).toContain('## Attack paths (MITRE ATT&CK for ICS)');
    expect(md).toContain('(ATT&CK-v20.0)');
    expect(md).toContain(
      '| Office workstation | Pump station RTU | Office workstation: Initial Access · T0865 Spearphishing Attachment → Remote access jump host: Lateral Movement · T0886 Remote Services',
    );
  });
});

describe('CSV safety', () => {
  it('escapes spreadsheet formulas on export and restores them on import', () => {
    const p = loadTemplate('water-treatment');
    const evil = { ...p, devices: p.devices.map((d, i) => (i === 0 ? { ...d, label: '=HYPERLINK("http://x","y")' } : d)) };
    const csv = devicesToCsv(evil);
    expect(csv).toContain(`"'=HYPERLINK(""http://x"",""y"")"`);
    expect(csv).not.toMatch(/(^|,)=HYPERLINK/m);
    const target = withZonesAndSites(evil);
    const rows = parseDeviceCsv(target, csv, target.sites[0].id);
    expect(rows[0].device?.label).toBe('=HYPERLINK("http://x","y")');
  });
});
