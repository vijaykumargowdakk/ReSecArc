# ReSecArc

[![CI](https://github.com/vijaykumargowdakk/ReSecArc/actions/workflows/ci.yml/badge.svg)](https://github.com/vijaykumargowdakk/ReSecArc/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/vijaykumargowdakk/ReSecArc)](https://github.com/vijaykumargowdakk/ReSecArc/releases/latest)
[![Licence: AGPL-3.0](https://img.shields.io/badge/licence-AGPL--3.0-blue)](LICENSE)
[![Good first issues](https://img.shields.io/github/issues/vijaykumargowdakk/ReSecArc/good%20first%20issue?label=good%20first%20issues&color=7057ff)](https://github.com/vijaykumargowdakk/ReSecArc/labels/good%20first%20issue)

**Design, document and share operational technology (OT) network architectures in the browser.**

ReSecArc is a visual editor for industrial network architectures. You place controllers, field devices, servers and network gear on the levels of the Purdue reference model, then group them into IEC 62443 security zones. You draw the network links and industrial protocol flows between them and write the firewall rules that govern them. The result is one validated JSON file that you can save, version, compare, share as a link and export as diagrams, spreadsheets or a written architecture record.

Everything runs in your browser. There is no server, no account, no tracking, and the app makes no network requests after it has loaded.

**Live app:** [resecarc.vijaykumarkk.in](https://resecarc.vijaykumarkk.in/)

![Animated demo: in the fictional Riverbend water treatment plant, a link is drawn from the office workstation (L4) straight to the pump station RTU (L1). The Security count goes from 3 to 4 with an IEC 62443 communication violation, and the Attack paths tab highlights the office workstation to pump station RTU path on the canvas, each step labelled with MITRE ATT&CK for ICS](docs/images/demo.gif)

---

## Contents

1. [Why ReSecArc exists](#1-why-resecarc-exists)
2. [Core ideas in five minutes](#2-core-ideas-in-five-minutes)
3. [A tour of the screen](#3-a-tour-of-the-screen)
4. [Feature guide](#4-feature-guide)
5. [Typical workflows](#5-typical-workflows)
6. [How the app is built](#6-how-the-app-is-built)
7. [Source code map](#7-source-code-map)
8. [Data model and file format](#8-data-model-and-file-format)
9. [How an edit flows through the app](#9-how-an-edit-flows-through-the-app)
10. [Drawing the canvas](#10-drawing-the-canvas)
11. [Opening files: migration and validation](#11-opening-files-migration-and-validation)
12. [Autosave and restore](#12-autosave-and-restore)
13. [Revisions and the change diff](#13-revisions-and-the-change-diff)
14. [IP and VLAN planning](#14-ip-and-vlan-planning)
15. [Share links](#15-share-links)
16. [CSV import and export](#16-csv-import-and-export)
17. [Tidy layout](#17-tidy-layout)
18. [Catalogs: devices, protocols, templates](#18-catalogs-devices-protocols-templates)
19. [Themes and accessibility](#19-themes-and-accessibility)
20. [Privacy and security](#20-privacy-and-security)
21. [Technology choices](#21-technology-choices)
22. [Development guide](#22-development-guide)
23. [Testing](#23-testing)
24. [Project history](#24-project-history)
25. [Known limitations](#25-known-limitations)
26. [Keyboard shortcuts](#26-keyboard-shortcuts)
27. [Licence](#27-licence)

---

## 1. Why ReSecArc exists

Industrial plants, utilities, pipelines and buildings run on control systems: PLCs, RTUs, HMIs, SCADA servers, historians, safety controllers. The networks that connect them are often described in general-purpose drawing files and separate spreadsheets. Over time those drift apart:

- the diagram shows a device that the asset list does not;
- nobody can say which zones talk to each other, or over which protocol;
- firewall rules live in yet another document;
- a change made last month is not visible anywhere.

ReSecArc keeps **one structured model** of the architecture and generates every view from it, so the diagram, the inventory, the IP plan and the written record always agree.

```mermaid
flowchart TB
    D1["Network drawing"]
    D2["Asset spreadsheet"]
    D3["IP address list"]
    D4["Firewall rule export"]
    D5["Change notes in email"]
    M[("ReSecArc project file<br/>one validated model")]
    D1 & D2 & D3 & D4 & D5 -- "consolidated into" --> M
    M --> V1["Diagram per site"]
    M --> V2["Inventory tables"]
    M --> V3["IP plan"]
    M --> V4["Firewall rules"]
    M --> V5["Revisions and<br/>change records"]

    classDef old fill:#fee2e2,stroke:#b91c1c,color:#450a0a
    classDef model fill:#ccfbf1,stroke:#0f766e,color:#042f2e
    classDef view fill:#e0f2fe,stroke:#0369a1,color:#082f49
    class D1,D2,D3,D4,D5 old
    class M model
    class V1,V2,V3,V4,V5 view
```

### Design goals

| Goal | How it shows up |
|------|-----------------|
| **Speak the domain's language** | Purdue levels, IEC 62443 zones and conduits, real industrial protocols and their settings, device kinds that engineers recognise |
| **One source of truth** | Every view (diagram, tables, exports, IP plan, change list) is computed from the same project model |
| **Private by default** | Designs contain IP addresses and firewall rules, so nothing leaves the browser; share links keep the design out of server requests |
| **Plain, durable files** | A readable JSON file with a documented schema, automatic upgrades from older versions, and strict validation on open |
| **Usable by everyone** | Full keyboard operation, screen-reader labels, light, dark and high-contrast themes |
| **Safe to experiment** | Undo and redo, autosave, named revisions, and confirmation before anything destructive |

### What it is not

ReSecArc is a design and documentation tool. It does not connect to, scan or configure real devices. Its security checks read the design only: they are hints based on IEC 62443 zone and conduit principles, not an audit or a compliance assessment.

---

## 2. Core ideas in five minutes

### 2.1 The Purdue reference model

The canvas of each site is divided into horizontal **lanes**, one per Purdue level. A device's level follows the lane it is placed in: drag it into another lane and its level changes with it.

```mermaid
flowchart TB
    L5["L5 · Enterprise network<br/>corporate IT, internet, vendor access"]
    L4["L4 · Business planning and logistics<br/>office workstations, ERP, routers"]
    L35["L3.5 · Industrial DMZ<br/>jump hosts, replica historians, brokers"]
    L3["L3 · Site operations<br/>SCADA servers, historians, engineering stations"]
    L2["L2 · Supervisory control<br/>HMIs, operator stations, control switches"]
    L1["L1 · Basic control<br/>PLCs, RTUs, safety controllers"]
    L0["L0 · Physical process<br/>sensors, valves, pumps, drives"]
    L5 --- L4 --- L35 --- L3 --- L2 --- L1 --- L0

    classDef it fill:#e2e8f0,stroke:#64748b,color:#0f172a
    classDef dmz fill:#ede9fe,stroke:#7c3aed,color:#2e1065
    classDef ot fill:#dcfce7,stroke:#15803d,color:#052e16
    class L5,L4 it
    class L35 dmz
    class L3,L2,L1,L0 ot
```

### 2.2 Zones and conduits (IEC 62443)

A **zone** is a group of devices with shared security requirements. It has a colour, a *trusted* flag and a target security level (SL 1 to 4). A **conduit** is any pair of zones joined directly by a network link or protocol flow. Conduits are never typed in by hand: ReSecArc derives them from the connections you draw.

```mermaid
flowchart LR
    subgraph ENT["Zone: Enterprise · SL 1"]
        WS["Office workstation"]
    end
    subgraph DMZ["Zone: Industrial DMZ · SL 2"]
        JH["Jump host"]
        HR["Historian replica"]
    end
    subgraph OPS["Zone: Operations · SL 2"]
        SC["SCADA server"]
        HI["Site historian"]
    end
    subgraph CTL["Zone: Control · SL 3"]
        PLC["Filtration PLC"]
    end
    WS -- "HTTPS" --> JH
    JH -- "RDP" --> SC
    HI -- "replication" --> HR
    SC -- "Modbus" --> PLC
```

From that drawing the app lists three conduits: Enterprise ↔ DMZ, DMZ ↔ Operations and Operations ↔ Control.

**Zones are not Purdue levels.** Levels come from the Purdue model and say what a device does; zones and conduits come from IEC 62443 and group devices by their security requirements. One level can hold several zones, and one zone can span several levels: in the water treatment demo, the Control zone holds the HMI (L2), the PLCs and RTU (L1) and the field devices (L0). ReSecArc keeps the two separate. A device's level and zone are set independently, and each security finding names whichever one its check looks at: levels for the IT/OT and remote access checks, zones for the zone boundary, protocol and safety separation checks. Company policy findings name whatever their rule selects on. The IT/OT check reads levels on purpose: the level tells a business system (L4–L5) from a control system (L0–L3), and IEC 62443-3-2 ZCR 3.2 asks for those two kinds of asset to be kept in separate zones.

### 2.3 The building blocks of a design

```mermaid
mindmap
  root((Project))
    Sites
      Purdue lanes
      Areas
        cells, lines, substations
      Text notes
    Devices
      19 types
      85 kinds
      Asset details
      Remote services
      Firewall rules
    Connections
      Network links
        Ethernet, serial, wireless
      Protocol flows
        12 protocols with settings
    Zones
      trust and target SL
      derived conduits
    Networks
      subnet and VLAN
      zone and site
    Revisions
      named snapshots
```

---

## 3. A tour of the screen

```mermaid
flowchart TB
    subgraph Screen["ReSecArc window"]
        direction TB
        T["Toolbar: Find · Undo and Redo · Snap · Connect as link or flow · Protocol · New · Open · Save · Export · Display (theme, text size) · Help · Autosave status"]
        N["Notice bar: restore unsaved work · shared link · comparison"]
        subgraph Work["Workspace"]
            direction LR
            P["Palette<br/>device types and kinds<br/>text note<br/>your blocks<br/>(folds to a strip)"]
            subgraph Mid["Centre column"]
                direction TB
                B["Canvas bar: Diagram, Inventory or Outline · Site tabs · Tidy or Undo tidy · Filters"]
                C["Canvas, Inventory tables or Outline tree"]
            end
            I["Properties panel<br/>selected item, or project overview:<br/>zones · networks · conduits · revisions<br/>(folds to a strip)"]
        end
        T --> N --> Work
    end
```

![The ReSecArc editor showing the fictional Riverbend water treatment plant on Purdue levels](docs/images/diagram.png)

| Area | What it is for |
|------|----------------|
| **Toolbar** | Find, undo and redo, how new connections are drawn (Link or Flow, and the protocol), Security, file commands, export and share, the **More** menu (snap to grid, edit history, theme and text size), help. From 1280 px wide every button keeps its word on one row |
| **Palette** (left) | Drag a device type or a specific kind onto a lane, or click to add it. Also holds the text note tool and your saved blocks |
| **Canvas** (centre) | The diagram for the open site: lanes, areas, devices, links, flows, notes and stubs for devices on other sites |
| **Inventory** (centre, second view) | Sortable, editable tables of devices, flows, firewall rules and the IP plan |
| **Outline** (centre, third view) | The whole design as a tree: site, Purdue level, device, then each device's links and flows; also areas, notes and zones. Built for keyboard and screen-reader use |
| **Properties panel** (right) | Edits whatever is selected. With nothing selected it shows the project: zones, networks, conduits and revisions |

**Side panels, as in a code editor.** The button in each panel's header, or **Ctrl + B** (palette) and **Ctrl + Alt + B** (properties), folds the panel into a thin strip so the canvas gets the room; the strip's button opens it again. Drag a panel's inner edge to make it wider or narrower (or focus the edge and use the arrow keys); double-click the edge, or press Enter on it, for the default width. Every section heading in both panels folds its section too, such as a palette group, Asset details or Security zones. Folded panels and sections and panel widths are remembered in this browser. Opening the Security panel, the change list or a device from the Outline opens a folded properties panel. Below 900 px the panels are slide-over drawers instead, opened from the toolbar.

![Properties panel for a selected PLC, showing the network its address belongs to](docs/images/device-panel.png)

---

## 4. Feature guide

### 4.1 Modelling

- **Devices:** 19 types and 85 kinds, for example a compact, modular or micro PLC, a PAC, a protection relay, a merging unit, a data diode or a cellular router. Each kind has its own original two-tone icon.
- **Asset details:** vendor, model, firmware, serial number, one or more IP addresses, and notes.
- **Custom fields and tags:** define your own device attributes (text, date or a choice list), such as owner, cabinet or support end date, and add free tags such as `patch-pending`. Both can be edited per device, for many devices at once, or in the inventory, and they are searchable, filterable and exported.
- **Criticality:** low, medium or high, shown as a lettered badge on the device.
- **Remote-access services:** RDP, SSH, VNC or HTTPS listeners with their ports.
- **Network links:** undirected Ethernet, serial or wireless connections. Each records the port or interface at both ends (shown on the canvas), its VLANs (one for an access port, several for a trunk) and the planned network it carries. A warning appears when an end device has no address in that network, or when the link does not carry the network's VLAN.
- **Protocol flows:** directed sessions with protocol-specific roles (client → server, master → outstation, publisher → subscriber) and settings such as TLS, access mode or security mode. Each protocol has its own colour *and* dash pattern.
- **Firewall rules:** an ordered, first-match list of allow and deny rules per firewall, with a default action. Sources and destinations can be *any*, a zone or a device.
- **Zones and conduits:** see [section 2.2](#22-zones-and-conduits-iec-62443).
- **Text notes:** free text on the canvas for legends, remarks and open questions.

### 4.2 Large estates

- **Sites:** each site has its own tab and its own lanes. A connection to a device on another site is drawn to a small *stub* in a column on the right, and clicking the stub opens that site.
- **Areas:** dashed frames for cells, production lines or substations. Devices inside an area move with it, and an area can **collapse** into a single node whose connections are merged.
- **Level tabs:** each lane label has a button that opens that Purdue level in a tab of its own, beside the **Overview** tab (the command palette can do it too). The tab shows only that level, grouped by area, in rows of up to six that wrap, so a level with many devices stays readable. Devices keep a separate position in their level tab: arranging a level never moves anything in the overview. Links to devices on other levels end at stubs, above the level for higher levels and below it for lower ones; clicking a stub opens the other device's level. Tidy in a level tab lays the level out as that grid again. The palette and properties panel work as usual, and a device added in a level tab joins that level. Notes stay in the overview. Level tabs are not saved in the file and close when you switch site.
- **Stacks:** the second button on a lane label stacks similar devices on that level in the overview: devices of the same type and kind, area and zone, that are not locked, are drawn as one card with more cards behind it and a **×N** badge. Their links and flows merge into one with a count, and their security finding counts add up. Clicking a stack selects all its devices for bulk editing, and double-clicking it opens the level tab, where every device is drawn. Stacking is saved per site and level in the project file, so share links, the report and the draw.io export show the same stacks; Tidy in the overview gives each stack one place.
- **Search** (Ctrl + K or /): finds devices on every site by name, kind, IP address, vendor, model, notes, tags or custom field values.
- **Filters:** by zone, device type, level, protocol or tag. Items that do not match are dimmed, not hidden, so the layout stays readable. From 1440 px wide each kind is its own chip in the canvas bar; on narrower screens they share one **Filter** menu with a section per kind. On a crowded bar the current site's tab always stays in view, and the other tabs scroll.
- **Merge sites from another project:** the button beside the site tabs (or the command palette) reads another ReSecArc file and copies the sites you tick into this design, as one undo step. Everything copied gets a new id, so a file can even be merged with a copy of itself. Zones and custom fields are matched by name, and networks that span every site by subnet; anything without a match is added, and a site whose name is taken is added as "Name (2)". Links and flows to sites you did not tick are left out, and so are firewall rules that name a device on those sites, so no rule is ever widened. The dialog says what will be added and left out before you merge. Company policies, switched-off checks and revisions of the other file are not merged.

![The multi-site pipeline template in the dark theme, with stubs for devices on the control centre site](docs/images/dark-multisite.png)

![Fifteen temperature sensors on L0 drawn as one stack marked ×15, with one link and one Modbus flow marked ×15](docs/images/stacks.png)

![The L0 level tab: the fifteen sensors in wrapped rows, with stubs above for the switch and PLC on L1](docs/images/level-tab.png)

### 4.3 Editing

- Undo and redo (100 steps; rapid edits to the same field merge into one step).
- **Edit history:** **More → Edit history** lists recent steps by name ("Added device HMI", "Moved 3 devices", "Filtration PLC: firmware: — → V4.2") and jumps back or forward to any of them.
- **Command palette** (Ctrl + Shift + P or Alt + P): run any action by typing part of its name, such as "export csv", "dark" or "tidy".
- Copy, paste, duplicate, select all, and box selection with Shift + drag.
- **Connect from the keyboard:** with a device focused or selected, press L for a link or F for a flow, move the highlight to another device with the arrow keys, and press Enter (Esc cancels). See [section 19](#19-themes-and-accessibility).
- Bulk editing of zone, criticality and site, plus align and distribute.
- Snap to grid (in the **More** menu), a right-click (or long-press) menu on devices, and **Tidy layout** for a whole site or, in a level tab, for that level; a second click on the button, now **Undo tidy**, puts the previous layout back.
- **Bend points:** double-click a link or flow to bend it, drag the handle to move it, and double-click the handle to remove it; **Straighten** in the properties panel removes them all.
- **Lock** devices, notes and areas so they cannot be dragged; Tidy, align and distribute leave them in place.
- **View menu:** show or hide network links, protocol flows, flow labels, port names, notes and area frames. The choice is remembered in the browser.
- **Reusable blocks:** save a group of devices with their links and flows, then insert copies from the palette.
- **Autosave** to the browser one second after each change, with an offer to restore it next time. Ctrl + S saves the project file.
- **First-run tour:** six short steps introduce the palette, Purdue levels, connections, properties, the inventory and sharing. It can be replayed from the help dialog or the command palette. Clicking a device in the palette places it in the first free spot of its lane.

### 4.4 Templates

Five fictional reference architectures, chosen from **New**:

![Template gallery with water treatment, substation, manufacturing, building and pipeline templates](docs/images/templates.png)

### 4.5 Inventory

A table view of the same model, with tabs for devices, links (ports, VLANs, networks), protocol flows, firewall rules and the IP plan. Edits made here go through the same undoable operations as the diagram.

![Inventory view with the device table](docs/images/inventory.png)

### 4.6 IP and VLAN planning

Define the IPv4 and IPv6 networks in use, with subnet, VLAN, zone and site. Every device address is matched to its network. The app warns about:

- duplicate addresses;
- malformed addresses;
- network or broadcast addresses (for IPv6, the subnet-router anycast address);
- addresses outside every planned network;
- addresses whose network belongs to another zone.

The **IP plan** tab lists every address in numeric order, IPv4 first, then IPv6. See [section 14](#14-ip-and-vlan-planning) for the rules.

![IP plan table listing every address with its network, VLAN and zone](docs/images/ip-plan.png)

### 4.7 Revisions and change records

Save the design under a name such as "Baseline" and compare later work against it:

- added items get a solid green outline and a "New" tag;
- changed items get a dashed amber outline and a "Changed" tag;
- removed items are listed in the Changes panel.

The change list can be downloaded as a Markdown change record. See [section 13](#13-revisions-and-the-change-diff).

![Comparing with a saved revision: one device changed, one added, one removed](docs/images/compare.png)

### 4.8 Import, export and sharing

| Output | Format | Notes |
|--------|--------|-------|
| Project file | `.resecarc.json` (files saved before the rename end in `.conduitot.json`; both open) | The complete design, including revisions |
| Diagram | SVG, PNG | The open site, as drawn |
| Printable diagram | PDF via the browser's print dialog | Uses a print stylesheet |
| Full report | HTML, or PDF via **Print full report / save as PDF…** | `<project>-report.html`: every site's diagram, devices, links, flows, firewall rules and notes; zones and conduits; networks and address warnings; security findings and policies; attack paths with ATT&CK links; revisions. See below |
| All sites for draw.io | `.drawio` | One page per site, editable in draw.io (diagrams.net). See below |
| Architecture record | Markdown | Zones, networks, conduits, security findings, attack paths, and per site: devices, flows, firewall rules and notes |
| Attack paths | MITRE Attack Flow (STIX 2.1 JSON) | `<project>-attack-flow.json`; see [section 4.10](#410-attack-paths-mitre-attck-for-ics) |
| Change record | Markdown | Changes since a chosen revision |
| Tables | CSV | Devices, links, flows, firewall rules, IP plan |
| Share link | URL | The whole design inside the link; see [section 15](#15-share-links) |

| Input | Format |
|-------|--------|
| Project file | `.json` from any ReSecArc version |
| Devices, links, flows, firewall rules | CSV in the same columns as the exports |
| Shared design | A share link opened in the browser |
| Sites from another project | `.json` project file, through **Merge sites from another project** ([section 4.2](#42-large-estates)) |

**The full report** is one self-contained HTML file: it opens offline and prints to PDF from any browser. Its diagrams are drawn from the project itself by a static SVG renderer (`src/export/siteSvg.ts`), not captured from the screen, so every site is included whichever one is open. They look like the canvas, with zone colours, criticality, icons, port names and flow labels; links and flows in a high-severity finding are red, and devices show how many findings they have. Areas are always drawn open, so no device is hidden. When printed, each diagram gets a landscape page of its own. The attack paths use the default entry points and targets, because choices made in the Security panel are not saved in the project. **Print full report / save as PDF…** loads the report into a hidden frame and opens the browser's print dialog for it, without leaving the app.

**The draw.io file** has a page per site, named after it. Each page has layers: *Purdue levels* (locked, so the lanes are not moved by accident), *Areas*, *Network links*, *Protocol flows*, *Devices* and *Notes*. Devices keep their icon and zone colour, and carry their kind, level, zone, criticality, IP address, vendor, model, firmware, serial and tags as shape data (**Edit Data** in draw.io). Bend points, port names and flow labels are kept. A device on another site appears as a stub that links to that site's page.

### 4.9 Security checks and company policies

The **Security** button in the toolbar shows how many findings the design has and opens the Security panel. Checks run on every edit, never block saving, and can be switched off one by one for a project.

| Check | Flags | Reference | Severity |
|-------|-------|-----------|----------|
| Direct connection between IT and OT | A link or flow between L4–L5 and L0–L3 with no firewall at either end | IEC 62443-3-2 ZCR 3.2; IEC 62443-3-3 SR 5.1, SR 5.2 | high |
| Zone boundary without a boundary device | A link between two zones' networks, or two end devices, with no firewall | IEC 62443-3-3 SR 5.2 | high |
| Firewall allows by default | A firewall whose default action is allow | IEC 62443-3-3 SR 5.2 | high |
| Firewall rule allows anything | An allow rule for any source, destination and protocol | IEC 62443-3-3 SR 5.2 | high |
| Unsecured protocol between zones | A flow between zones without the protocol's security option (TLS, secure authentication, BACnet/SC…) | IEC 62443-3-3 SR 3.1, SR 4.1 | medium |
| Remote access at the control levels | RDP, VNC, SSH or HTTPS offered by an L0–L2 device | IEC 62443-3-3 SR 1.13, SR 2.6 | medium |
| Safety system not separated | A safety system sharing a zone with control devices, or linked to one without a firewall | IEC 62443-3-2 ZCR 3.3 | high |
| OT device without a zone | An L0–L3 device not assigned to a zone | IEC 62443-3-2 ZCR 3.1 | low |

The first two and the protocol check report an **"IEC 62443 communication violation"**; the others an **"IEC 62443 configuration issue"**. Clauses are cited by number only.

**Company policies** are your own rules. Each one forbids direct links or flows from one group of devices to another. A group can be any device, some Purdue levels, a zone, some device types or a tag. A rule can also apply both ways or only to some protocols. A match is reported as **"Company policy violation: (rule name)"**. "Add example: no direct IT → OT" creates a typical first rule.

On the canvas, links and flows in a high-severity finding are drawn red and thicker. Devices show a badge with their finding count, and screen readers hear the count with the device. Choosing a finding in the panel selects its items and frames them; their properties list the findings that concern them. **View → Security findings** hides the marks. The Markdown architecture record has a "Security findings" section.

![Security panel: a direct office-to-RTU link reported as an IEC 62443 communication violation and as a company policy violation](docs/images/security.png)

### 4.10 Attack paths (MITRE ATT&CK for ICS)

The **Attack paths** tab of the Security panel lists possible attack paths from entry points to critical OT devices. They are possible paths based on the design, not predictions.

- **Reach.** Devices joined by links with no firewall between them reach each other; switches and routers are crossed, not counted as steps. Crossing a firewall needs a rule that lets some traffic from the one device to the other through (rules are read top to bottom, as in the rule editor). A protocol flow also gives reach, unless a firewall on its route denies that protocol.
- **Entry points** (by default): internet connections, wireless access points, jump hosts, every L4–L5 host, and hosts at L3.5 or above that offer a remote service.
- **Targets** (by default): safety systems, PLCs, RTUs and other high-criticality devices at L1–L2. Field devices are reached through their controller.
- Both lists can be changed in the tab for the current visit; the change is not saved in the project file.
- The shortest path for each entry and target is kept. Safety system targets come first, then criticality, then the number of hops; at most 50 paths are shown.

Each step is a chip with an ATT&CK for ICS tactic and technique. The IDs, names and tactics are generated from MITRE's published data (`scripts/attack-ics.mjs`, ATT&CK v20.0) and link to attack.mitre.org.

| Step | Technique |
|------|-----------|
| Start at an internet connection / a wireless access point / a jump host or remote service / a workstation or HMI | T0883 Internet Accessible Device / T0860 Wireless Compromise / T0822 External Remote Services / T0865 Spearphishing Attachment (otherwise T0866) |
| Move to a jump host or a host offering RDP, VNC or SSH | T0886 Remote Services |
| Move to any other host | T0866 Exploitation of Remote Services |
| Engineering workstation to a controller | T0843 Program Download |
| Last hop along an existing protocol flow | T1692.001 Command Message (Impair Process Control) |
| Impact at a safety system / any other target | T0880 Loss of Safety / T0831 Manipulation of Control |

Choosing a path numbers its steps on the canvas and draws its links, flows and crossed devices in violet; choosing it again clears the highlight. Each path lists the findings it relies on, such as the `it-ot-direct` link. **Export** saves the paths shown, and **Export this path** the chosen one, as a MITRE **Attack Flow** file: a STIX 2.1 bundle with one `attack-flow` (scope "attack-tree"), an `attack-action` per step and an `attack-asset` per device. The file passes the official Attack Flow 2.0.0 schema and opens in MITRE's Attack Flow Builder through **Import STIX**. The Markdown architecture record has an "Attack paths (MITRE ATT&CK for ICS)" section.

![Attack paths tab: the office workstation reaches the pump station RTU through the jump host and SCADA, highlighted on the canvas with numbered steps](docs/images/attack-paths.png)

### 4.11 Offline use and installing as an app

- **Works offline.** The first time ReSecArc opens in a browser, it stores itself there; a notice says when that is done. After that it opens and runs with no network connection: every view, dialog, template, export and the report work as usual, and autosave keeps the work in the browser. A notice says when the network is gone.
- **Installs as an app.** Chrome and Edge offer to install it (from the address bar, or **Install ReSecArc as an app** in the command palette when the browser allows it). Safari on iPhone and iPad adds it with **Share → Add to Home Screen**. It then opens in a window of its own and works offline in the same way.
- **Updates when you choose.** The app looks for a new version each time it opens and every hour while it is open. When one is ready, a notice offers **Reload** or **Later**; nothing changes until you reload. Reloading saves the work first and opens it again straight away, without the restore question. If another tab starts the new version first, this tab offers the reload too.

---

## 5. Typical workflows

### 5.1 Documenting an existing site

```mermaid
flowchart TD
    A(["Start"]) --> B{"Have an asset<br/>spreadsheet?"}
    B -- "Yes" --> C["Inventory → Import CSV<br/>devices land in their lanes"]
    B -- "No" --> D["Pick a template or a blank canvas<br/>drag devices from the palette"]
    C --> E["Create zones and assign devices"]
    D --> E
    E --> F["Draw network links"]
    F --> G["Draw protocol flows<br/>set protocol settings"]
    G --> H["Add networks<br/>check address warnings"]
    H --> I["Write firewall rules"]
    I --> J["Tidy layout · add notes"]
    J --> K["Save revision 'As built'"]
    K --> L["Save file · export record"]
    L --> M(["Done"])
```

### 5.2 Planning and recording a change

```mermaid
sequenceDiagram
    actor Eng as Engineer
    participant App as ReSecArc
    actor Rev as Reviewer
    Eng->>App: Open the project file
    Eng->>App: Save revision "Before change"
    Eng->>App: Add devices, flows and rules
    Eng->>App: Compare with "Before change"
    App-->>Eng: Highlighted canvas and change list
    Eng->>App: Download change record
    Eng->>Rev: Send change record and share link
    Rev->>App: Open the link and review the design
    Rev-->>Eng: Approve
    Eng->>App: Save revision "After change" and save the file
```

---

## 6. How the app is built

ReSecArc is a single-page application. Its static files can be served from any web host; the live app is served by Vercel. Once the page has loaded, all work happens in the browser.

### 6.1 Runtime picture

```mermaid
flowchart TB
    Host["Static web host<br/>index.html · JS and CSS bundle · favicon"]
    subgraph Browser["User's browser"]
        direction TB
        UI["React UI"]
        ST["Zustand stores"]
        MO["Pure model functions"]
        LS[("localStorage<br/>autosave · blocks · theme")]
        UI <--> ST
        ST --> MO
        ST <--> LS
    end
    F[("Project file .json")]
    L["Share link<br/>design after the hash sign"]
    Host -- "first load only" --> UI
    F <-->|"open and save"| UI
    UI <-->|"copy or open"| L
```

### 6.2 Layers

The code is split into three layers with one-way dependencies. The model layer knows nothing about React, so every rule in it is unit-tested directly.

```mermaid
flowchart TB
    subgraph UIL["UI layer · src/ui, src/App.tsx"]
        U1["Toolbar, Palette, SiteTabs, FilterBar"]
        U2["Canvas: nodes, edges, view builder"]
        U3["Inspector panels"]
        U4["Inventory, dialogs"]
    end
    subgraph SL["State layer · src/store"]
        S1["useProject: project, history, selection"]
        S2["compare: revision being compared"]
        S3["autosave, blocks, theme, announcer"]
    end
    subgraph ML["Model layer · src/model · pure TypeScript"]
        M1["schema · io · migrate"]
        M2["ops · structure · notes · layout"]
        M3["catalog · protocols · purdue"]
        M4["ipam · revisions · share · csv · csvImport · exportDoc"]
    end
    UIL --> SL
    UIL --> ML
    SL --> ML
```

### 6.3 Principles that shape the code

| Principle | Consequence |
|-----------|-------------|
| **The schema is the source of truth** | `src/model/schema.ts` defines the file format with zod; TypeScript types are inferred from it, so types and validation cannot drift apart |
| **Edits are pure functions** | Every change is `(project) => project` in the model layer. The store applies it, records undo history and notifies the UI |
| **Views are derived, never stored** | Conduits, the canvas nodes, the IP report, the change list, security findings and attack paths are all computed from the project on demand |
| **Warnings are not errors** | Half-typed IP addresses or subnets never block saving; they show as warnings. Only structural problems stop a file from opening |
| **Storage is optional** | Every `localStorage` access is wrapped so the editor still works in private windows or with site data blocked |

---

## 7. Source code map

```mermaid
flowchart LR
    R["ReSecArc/"] --> SRC["src/"]
    R --> DOCS["docs/<br/>data model · third-party · images"]
    R --> PUB["public/<br/>favicon · app icons · manifest · robots.txt"]
    R --> E2E["e2e/<br/>browser tests · README images"]
    R --> SCR["scripts/<br/>bundle budget · ATT&CK data · app icons · offline plugin"]
    R --> TR["testresults/<br/>recorded evidence run"]
    R --> GH[".github/workflows/<br/>CI"]
    SRC --> APP["App.tsx · main.tsx · styles.css"]
    SRC --> MODEL["model/"]
    SRC --> STORE["store/"]
    SRC --> UI["ui/"]
    SRC --> EXP["export/<br/>siteSvg · report · drawio · markup · print"]
    SRC --> OFF["offline/<br/>sw.js · OfflineNotices"]
    SRC --> EX["examples/templates/<br/>5 fictional projects"]
    MODEL --> MA["schema · io · migrate"]
    MODEL --> MB["ops · structure · notes · areas · layout · levelLayout · stacks"]
    MODEL --> MC["catalog · protocols · purdue · conduits · filter · search · outline · direction"]
    MODEL --> MD["ipam · revisions · share · checks · policies"]
    MODEL --> ME["csv · csvImport · exportDoc · merge"]
    MODEL --> MF["attack/<br/>paths · attackFlow · icsTechniques"]
    STORE --> SA["useProject · history"]
    STORE --> SB["autosave · blocks · theme · prefs · compare · security · derived · install · announcer"]
    UI --> UA["canvas/<br/>Canvas · nodes · edges · view · levelView · useKeyboardConnect · Legend · NodeMenu · TidyButton"]
    UI --> UB["inspector/<br/>Inspector · Bulk · Area · Note · FirewallRules · ProjectPanel · Networks · Revisions · Changes"]
    UI --> UC["icons/<br/>control · field · supervisory · network · enterprise"]
    UI --> UD["Toolbar · Palette · PanelChrome · DisplayMenu · SiteTabs · LevelTabs · FilterBar · Inventory · Outline · security/SecurityPanel · dialogs"]
```

| Path | Responsibility |
|------|----------------|
| `src/model/fileFormat.ts` | `SCHEMA_VERSION`, coordinate bounds, device types and serialising, without zod; `parseProjectText` loads the validator on demand |
| `src/model/schema.ts` | zod schema for the whole project file; exported TypeScript types. Loads on demand: startup code imports only its types |
| `src/model/migrate.ts` | Upgrades older files step by step (v1 → v2 → v3 → v4 → v5 → v6) |
| `src/model/io.ts` | Parse, migrate, validate and cross-check a file; loads on demand |
| `src/model/ops.ts` | Device, link, flow, zone and rule operations; copy and paste; align and distribute |
| `src/model/structure.ts` | Sites and areas |
| `src/model/notes.ts` | Canvas notes |
| `src/model/layout.ts` | Tidy layout |
| `src/model/levelLayout.ts` | Device positions in a level tab: the grid grouped by area, Tidy there, adding a device to a level; loaded on demand |
| `src/model/stacks.ts` | Which devices form a stack, merging their links and flows, moving a stack, Tidy with stacks; loaded on demand |
| `src/model/catalog.ts` | Device types, kinds, default levels and palette groups |
| `src/model/protocols.ts` | Protocol registry: roles, ports, settings, colours, labels |
| `src/model/ipam.ts` | IPv4 and IPv6 parsing, subnet matching and address warnings |
| `src/model/checks.ts` | Built-in IEC 62443 checks, company policy findings, firewall rule verdicts |
| `src/model/policies.ts` | Company policy rules: editing, matching devices, one-line descriptions |
| `src/model/attack/paths.ts` | Attack path finding over segments and firewall rules, ATT&CK step labels, canvas marks; loaded on demand |
| `src/model/attack/attackFlow.ts` | The MITRE Attack Flow (STIX 2.1) export; loaded on demand |
| `src/model/attack/icsTechniques.ts` | ATT&CK for ICS tactics and techniques, generated by `scripts/attack-ics.mjs`; never edited by hand |
| `src/model/revisions.ts` | Saving and restoring revisions; the change diff; Markdown change records |
| `src/model/share.ts` | Encoding and decoding share links |
| `src/model/csv.ts`, `csvImport.ts` | CSV export of every table; CSV import of devices, flows and rules |
| `src/model/exportDoc.ts` | The Markdown architecture record |
| `src/model/merge.ts` | Merging chosen sites from another project, with zones, networks and custom fields matched by name |
| `src/export/siteSvg.ts` | Static SVG renderer: draws any site from the project alone, for the report |
| `src/export/markup.ts` | Turns the device icons into SVG text without react-dom |
| `src/export/report.ts` | The full HTML report; loaded on demand |
| `src/export/drawio.ts` | The draw.io export; loaded on demand |
| `src/export/print.ts` | Prints a document from a hidden, script-free frame |
| `src/model/outline.ts` | The design as a tree for the Outline view; visible rows and type-ahead matching |
| `src/model/direction.ts` | The nearest device in an arrow-key direction, for keyboard connections |
| `src/store/useProject.ts` | The main store: project, undo history, selection, active site, filter, clipboard |
| `src/store/history.ts` | Pure undo and redo with edit coalescing |
| `src/ui/canvas/view.ts` | Pure function that turns the project into React Flow nodes and edges for one site |
| `src/ui/canvas/levelView.ts` | The canvas for a level tab and for stacks in the overview, built on `view.ts`; loads once either is in use |
| `src/ui/LevelTabs.tsx` | The Overview and level tabs above the canvas, shown (and loaded) only while a level tab is open |
| `src/ui/canvas/useKeyboardConnect.ts` | L / F, arrow keys, Enter and Esc for connecting devices on the canvas |
| `src/ui/Outline.tsx` | The Outline view (WAI-ARIA tree), loaded on demand |
| `src/ui/security/SecurityPanel.tsx` | The Security panel: findings, attack paths, built-in checks and company policies, loaded on demand |
| `src/ui/exports.ts`, `ExportMenuItems.tsx` | File exports and the Export menu's items; both load the first time they are needed |
| `src/ui/MergeDialog.tsx` | The merge dialog, loaded on demand |
| `src/store/prefs.ts` | Per-browser display preferences: layers, side panels (open, width), folded sections, text size |
| `src/ui/PanelChrome.tsx`, `PanelEdge.tsx` | The side panels' header and fold button, and their resize edge (loaded just after first paint) |
| `src/ui/canvas/longPress.ts` | The long-press device menu, loaded only on touch-screen devices |
| `src/ui/canvas/usePathMarks.ts` | The chosen attack path as canvas marks; loads the path finder once a path is chosen |
| `src/offline/sw.js` | The service worker: stores every built file per version, answers from that store, deletes old versions |
| `scripts/offline-plugin.ts` | Writes `dist/sw.js` after each build, with the list of built files and a version taken from their contents |
| `src/offline/OfflineNotices.tsx` | Registers the service worker and shows the ready, offline and update notices; loaded on demand, in production builds only |
| `src/store/install.ts` | Keeps the browser's offer to install the app for the command palette; loaded at startup so the offer is not missed |

---

## 8. Data model and file format

A project is one JSON document, currently `schemaVersion: 6`. The full field reference is in [docs/data-model.md](docs/data-model.md).

```mermaid
erDiagram
    PROJECT ||--|{ SITE : has
    PROJECT ||--o{ ZONE : defines
    PROJECT ||--o{ NETWORK : plans
    PROJECT ||--o{ REVISION : keeps
    PROJECT ||--o{ FIELD_DEF : "defines custom fields"
    PROJECT ||--o{ POLICY_RULE : "forbids connections by"
    NETWORK |o--o{ LINK : carries
    SITE ||--o{ DEVICE : hosts
    SITE ||--o{ AREA : contains
    SITE ||--o{ NOTE : shows
    AREA |o--o{ DEVICE : groups
    ZONE |o--o{ DEVICE : protects
    ZONE |o--o{ NETWORK : owns
    DEVICE ||--o{ LINK : "connects (either end)"
    DEVICE ||--o{ FLOW : "sends or receives"
    DEVICE ||--o| FIREWALL_CONFIG : "has (firewalls only)"
    FIREWALL_CONFIG ||--o{ RULE : orders
    REVISION ||--|| DESIGN : "stores a copy of"

    PROJECT {
        int schemaVersion
        string name
    }
    SITE {
        string id
        string name
        array stackedLevels
    }
    DEVICE {
        string id
        string type
        string variant
        string label
        float purdueLevel
        string siteId
        string zoneId
        string areaId
        string criticality
        object position
        object levelPosition
        object asset
        array tags
        object fields
    }
    LINK {
        string id
        string source
        string target
        string medium
        string sourcePort
        string targetPort
        array vlans
        string networkId
    }
    FLOW {
        string id
        string source
        string target
        string protocol
        int port
        object settings
    }
    ZONE {
        string id
        string name
        string color
        bool trusted
        int targetSL
    }
    AREA {
        string id
        string siteId
        string name
        object rect
        bool collapsed
    }
    NOTE {
        string id
        string siteId
        string text
        object position
        int width
    }
    NETWORK {
        string id
        string name
        string cidr
        int vlan
        string zoneId
        string siteId
    }
    FIREWALL_CONFIG {
        string defaultAction
    }
    RULE {
        string id
        object src
        object dst
        string protocol
        int port
        string action
    }
    REVISION {
        string id
        string name
        string createdAt
    }
    FIELD_DEF {
        string id
        string label
        string kind
    }
    DESIGN {
        string name
        array sites
        array devices
    }
```

A shortened example:

```jsonc
{
  "schemaVersion": 6,
  "name": "Riverbend Water Treatment (fictional demo)",
  "sites":   [{ "id": "site-main", "name": "Main site" }],
  "devices": [{ "id": "plc-filter", "type": "plc", "variant": "modular", "label": "Filtration PLC",
                "purdueLevel": 1, "siteId": "site-main", "zoneId": "zone-control", "areaId": null,
                "criticality": "high", "position": { "x": 350, "y": 787 }, "services": [],
                "asset": { "vendor": "", "model": "", "firmware": "", "serial": "", "ip": "10.50.2.21", "notes": "" } }],
  "links":   [/* … */],
  "flows":   [{ "id": "flow-hmi-filter", "source": "hmi", "target": "plc-filter", "protocol": "modbus", "port": 502,
                "settings": { "variant": "tcp", "access": "read-write", "authentication": false } }],
  "zones":   [/* … */],
  "areas":   [],
  "notes":   [/* … */],
  "networks": [{ "id": "net-ctl", "name": "Control LAN", "cidr": "10.50.2.0/24", "vlan": 50,
                 "zoneId": "zone-control", "siteId": "site-main" }],
  "policies": [],
  "disabledChecks": [],
  "revisions": []
}
```

---

## 9. How an edit flows through the app

Every change, whether from the canvas, the properties panel, the inventory or the keyboard, follows the same path.

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant C as UI component
    participant S as useProject store
    participant O as Model operation
    participant H as History
    participant V as Canvas view builder
    participant A as Autosave
    U->>C: Change firmware to V4.2
    C->>S: apply(op, coalesceKey)
    S->>O: op(project)
    O-->>S: new project (unchanged parts shared)
    S->>H: commit(history, next, key)
    H-->>S: new undo step (merged if same key within 600 ms)
    S-->>C: subscribers re-render
    S-->>V: buildView(project, site, selection)
    V-->>C: nodes and edges for React Flow
    S-->>A: project changed
    A->>A: wait for 1 s without changes
    A->>A: write to localStorage
```

Undo and redo are pure functions over immutable snapshots:

```mermaid
flowchart LR
    S1["past: A, B<br/>present: C<br/>future: none"]
    S2["past: A<br/>present: B<br/>future: C"]
    S3["past: A, B<br/>present: D<br/>future: none"]
    S1 -- "Undo" --> S2
    S2 -- "Redo" --> S1
    S2 -- "New edit D<br/>clears the future" --> S3
```

Up to 100 past snapshots are kept. Unchanged parts of the project are shared between snapshots, so history stays small.

---

## 10. Drawing the canvas

The canvas uses React Flow. What it shows for a site is computed by one pure, tested function, `buildView` in `src/ui/canvas/view.ts`.

**Nodes:**

```mermaid
flowchart TD
    P[("Project")] --> F["Devices, areas and notes<br/>on the open site"]
    F --> A{"Device inside a<br/>collapsed area?"}
    A -- "yes" --> AN["The area node<br/>stands in for it"]
    A -- "no" --> DN["Device node: zone colour,<br/>criticality badge, filter dimming,<br/>comparison tag"]
    F --> NN["Note nodes"]
    F --> AR["Area frames"]
```

**Edges:**

```mermaid
flowchart TD
    E["Each link and flow"] --> B{"Where are its ends?"}
    B -- "both on other sites" --> X["Not drawn"]
    B -- "one on another site" --> PO["Edge to a stub in a column<br/>right of the site's content"]
    B -- "both here" --> ED["Edge between<br/>the two devices"]
    B -- "inside a collapsed area" --> AG["One merged edge<br/>to the area"]
```

React Flow then draws these nodes and edges above the Purdue lanes, which are locked background nodes.

Some details worth knowing:

- **Lanes** are 150 px tall and drawn as locked background nodes. A device's level comes from where its centre is, so `NODE_HEIGHT` in `src/model/purdue.ts` must match the node height in `styles.css` (`purdue.test.ts` checks this).
- **Edges** are straight lines from border to border. Flows run slightly offset from links so both stay visible, and each flow's label shows its protocol and key settings, for example `Modbus RW`.
- **Moves** are committed when a drag ends, or immediately for arrow-key nudges, so a drag is one undo step.
- **Areas** carry their member devices while being dragged.

---

## 11. Opening files: migration and validation

```mermaid
flowchart TD
    A["Text from a file, autosave or share link"] --> B{"Valid JSON?"}
    B -- "no" --> E1["Error: not valid JSON"]
    B -- "yes" --> C["Migrate step by step"]
    C --> C1["v1 → v2<br/>add sites, kinds and asset fields;<br/>move protocol fields into settings"]
    C1 --> C2["v2 → v3<br/>add notes, networks, revisions"]
    C2 --> C3["v3 → v4<br/>add ports, VLANs, bend points, locks,<br/>tags and custom fields, also in revisions"]
    C3 --> C4["v4 → v5<br/>add company policies and switched-off<br/>checks, also in revisions"]
    C4 --> C5["v5 → v6<br/>only the version: level tab positions<br/>and stacked levels are optional"]
    C5 --> D{"Format newer than<br/>this app?"}
    D -- "yes" --> E2["One clear error:<br/>format not supported"]
    D -- "no" --> F{"Matches the zod schema?"}
    F -- "no" --> E3["Every schema problem listed<br/>with its path"]
    F -- "yes" --> G{"Reference checks pass,<br/>in the design and every revision?"}
    G -- "no" --> E4["Every reference problem listed"]
    G -- "yes" --> OK(["Project loaded"])
    E1 & E2 & E3 & E4 --> KEEP["Current design left unchanged"]
```

Reference checks cover what a schema alone cannot:

- every id is unique;
- links, flows, sites, zones, areas, notes, networks, rule endpoints and policy zones point at things that exist;
- every device kind is in the catalog, and every flow's settings match its protocol;
- nothing connects a device to itself, and only firewalls carry rules.

---

## 12. Autosave and restore

```mermaid
stateDiagram-v2
    [*] --> Checking: page opens
    Checking --> Offer: a saved snapshot exists
    Checking --> Idle: no snapshot
    Offer --> Idle: Restore loads the snapshot
    Offer --> Idle: Discard deletes it
    Idle --> Waiting: project changed
    Waiting --> Waiting: another change within 1 s
    Waiting --> Writing: 1 s without changes
    Writing --> Idle: stored, toolbar shows the time
    Writing --> Failed: storage unavailable or full
    Failed --> Waiting: next change retries
    note right of Offer
        Autosave stays paused until the user chooses,
        so a snapshot is never overwritten unseen.
    end note
```

Autosave is per browser and per device. Saving the project file remains the way to keep and share work.

Reloading to start a new version of the app ([section 4.11](#411-offline-use-and-installing-as-an-app)) saves at once instead of waiting a second, and marks the snapshot in `sessionStorage` (`conduitot:resume`) so it opens again after the reload without the offer. The undo history starts afresh, as it does after a restore. While a found snapshot is still on offer, the reload leaves it alone, and it is offered again.

---

## 13. Revisions and the change diff

A revision is a deep copy of the design, stored inside the project file, so it travels with the file. Items keep their ids when copied, which makes the diff exact.

```mermaid
sequenceDiagram
    actor U as User
    participant R as Revisions panel
    participant M as revisions.ts
    participant C as Compare store
    participant V as Canvas
    participant P as Changes panel
    U->>R: Save revision "Baseline"
    R->>M: saveRevision(project, name)
    M-->>R: project with a copy of the design
    Note over U: keeps editing
    U->>R: Compare
    R->>C: compareWith(revision id)
    C->>M: diffDesigns(revision design, current design)
    M-->>C: added, removed and changed items
    C-->>V: a mark for each added or changed item
    V-->>U: green New and amber Changed tags
    C-->>P: grouped change list
    U->>P: Change record (Markdown)
```

How the diff decides what changed:

```mermaid
flowchart TD
    I["Item id"] --> Q1{"In the revision?"}
    Q1 -- "no" --> AD["added"]
    Q1 -- "yes" --> Q2{"In the current design?"}
    Q2 -- "no" --> RM["removed"]
    Q2 -- "yes" --> Q3{"Identical?"}
    Q3 -- "yes" --> NC["not listed"]
    Q3 -- "no" --> Q4{"Only the position differs?"}
    Q4 -- "yes" --> MV["changed: moved<br/>(hidden by default)"]
    Q4 -- "no" --> CH["changed, with field details<br/>e.g. zone: Control → Operations"]
```

- Zone, site and area names are resolved inside each design, so renaming a zone is one change, not one per device.
- Firewall rule edits are listed as rule changes, with their position in the rule list.
- Company policy rules are listed as added, removed or changed, with a one-line summary of what the rule forbids; built-in checks switched on or off are listed too.
- Restoring a revision replaces the design but keeps the revision list, and can be undone.

---

## 14. IP and VLAN planning

Networks are IPv4 or IPv6 subnets in CIDR form (`10.0.1.0/24`, `2001:db8:1::/64`), each optionally tied to a VLAN, a zone and a site. IPv6 addresses may use `::` compression, any letter case and an IPv4 tail (`::ffff:10.0.0.1`); they are compared in their canonical form (RFC 5952), so `2001:DB8:0::1` and `2001:db8::1` are the same address. An IPv6 address only matches IPv6 networks, and an IPv4 address only IPv4 networks. A device with both kinds of address simply lists both. A network with no site applies to every site, which suits a WAN. A device may list several addresses, one per interface, separated by commas, semicolons or spaces.

```mermaid
flowchart TD
    A["Each address of each device"] --> B{"Valid IPv4 or IPv6?"}
    B -- "no" --> W1["⚠ not a valid IPv4 or IPv6 address"]
    B -- "yes" --> C["Find the most specific network<br/>on the device's site that contains it"]
    C --> D{"Found?"}
    D -- "no" --> E{"Any networks planned<br/>for this site?"}
    E -- "yes" --> W2["⚠ not in any planned network"]
    E -- "no" --> OK1["No warning<br/>(projects without an IP plan stay quiet)"]
    D -- "yes" --> F{"Network or broadcast address?<br/>IPv6: subnet-router anycast<br/>(not in /31, /32, /127, /128)"}
    F -- "yes" --> W3["⚠ reserved address"]
    F -- "no" --> G{"Network's zone differs<br/>from the device's zone?"}
    G -- "yes" --> W4["⚠ zone mismatch"]
    G -- "no" --> OK2["✓ shown with network and VLAN"]
    C --> H{"Same address on another device<br/>on this site, or in a network<br/>that spans every site?"}
    H -- "yes" --> W5["⚠ duplicate address"]
```

Each network also shows how many devices use it and how many host addresses it has. It warns about:

- malformed CIDRs, or CIDRs with host bits set (for example `10.0.1.5/24`, with a suggested fix);
- subnets that overlap another network on the same site;
- a VLAN id used by two different subnets on the same site.

None of these warnings stop a file from saving or opening.

---

## 15. Share links

A share link carries the whole design. Nothing is uploaded anywhere.

```mermaid
sequenceDiagram
    actor A as Sender
    participant SA as Sender's browser
    participant H as Web host
    participant SB as Receiver's browser
    actor B as Receiver
    A->>SA: Export, then Share as a link
    SA->>SA: Compress and encode the JSON
    SA-->>A: link with the design after the hash sign
    A->>B: Sends the link
    B->>SB: Opens the link
    SB->>H: GET / (fragment not sent)
    H-->>SB: The app
    SB->>SB: Decode (capped at 8 MB) and validate like a file
    SB-->>B: Banner offers Open it or Ignore
    B->>SB: Open it
    SB->>SB: Load design, clean the address bar
```

| Property | Value |
|----------|-------|
| Link format | `https://resecarc.vijaykumarkk.in/#share=v1.<compressed design>` |
| Typical length | 2,500 to 3,000 characters for a template |
| Revisions | Left out unless the sender includes them |
| Long links | Links over 8,000 characters get a warning, because some chat and mail tools shorten them |
| Safety | The design is validated exactly like an opened file, and replaces nothing until the receiver chooses **Open it** |

Anyone who has a link can read the full design, including addresses and firewall rules. Share links through the same channels you would use for the project file.

---

## 16. CSV import and export

Every table exports to CSV, and devices, links, flows and firewall rules import from the same columns. An exported table can therefore be edited in a spreadsheet and read back.

When devices are imported, **Update devices that already exist on this site** (on by default) makes a re-imported device export update those devices instead of adding them again:

- A row updates the device with the same name on the same site.
- Columns that are in the file replace the device's values, and an empty cell clears one. Columns that are not in the file are left as they are.
- Position, links, flows, ports, services and the lock are kept. A new level moves the device into that level's lane.
- A row can't change a device's type. Such a row is skipped with the reason, as is a name that more than one device on the site shares.
- The preview says how many devices are new and how many are updated.

```mermaid
flowchart TD
    X["CSV file"] --> P["Parse with header row<br/>(papaparse)"]
    P --> R["Check each row on its own:<br/>types, kinds, names, protocols, ports, settings"]
    R --> OK["Valid rows"]
    R --> BAD["Rejected rows<br/>with line number and reason"]
    OK --> PV["Preview: N ready, M skipped"]
    BAD --> PV
    PV -- "Import" --> AP["Applied as one undoable step"]
```

| Table | Columns |
|-------|---------|
| Devices | `name, type, variant, level, zone, site, area, criticality, vendor, model, firmware, serial, ip, notes, tags`, then `field:<name>` for each custom field |
| Links | `source, source port, target, target port, medium, vlans, network` (VLANs as `10 20` or `30-32`) |
| Flows | `source, target, protocol, port, summary, settings` (`settings` written as `name=value; name=value`) |
| Firewall rules | `firewall, order, action, source, destination, protocol, port, note` (endpoints as `any`, `zone: Name` or a device name) |
| IP plan (export only) | `address, device, site, network, subnet, vlan, zone, warnings` |

Import rules worth knowing:

- Device names must be unique for flows and rules to refer to them; an ambiguous name is rejected rather than guessed.
- Flow settings start from the protocol's defaults, and an empty port takes the protocol's default port.
- Rule import replaces the named firewalls' existing rules by default, so re-importing an edited export does not duplicate them. An option appends instead.
- Cells that a spreadsheet would run as a formula (starting with `=`, `+`, `-`, `@`, tab or carriage return) are escaped on export and restored on import.

---

## 17. Tidy layout

**Tidy** (in the canvas bar) arranges the open site in one undoable step. Devices keep their Purdue level, site and area; only their order and spacing within each lane change. Locked devices and areas stay put and the rest are placed around them, and bend points on the site are cleared.

Straight after a tidy the button reads **Undo tidy**, and a second click puts back the positions, area sizes and bend points from before. Once anything else changes the button goes back to **Tidy**, so a late click never throws away later work; Ctrl + Z still undoes the tidy as usual.

```mermaid
flowchart TD
    S(["Tidy"]) --> A["Widen each area to fit its longest row"]
    A --> B["Push overlapping areas apart, left to right"]
    B --> C["Barycentre sweeps: L5 → L0, then L0 → L5, twice"]
    C --> D["In each lane, order devices by the average<br/>position of the devices they connect to"]
    D --> E["Place area members in rows centred in their area"]
    E --> F["Place other devices left to right,<br/>skipping the space taken by areas"]
    F --> G["Re-check area membership"]
    G --> H(["One undo step"])
```

Connected devices end up above and below each other, so most links run straight down the diagram.

With stacking on for a level, each stack takes one place in its lane, like a single device, and all its devices move to that place. If stacking is switched off again they sit in a pile until the next tidy spreads them out.

In a level tab, Tidy instead lays the level out as a grid: one group per area, in the overview's left-to-right order, then the devices in no area, each group in rows of up to six. Groups share a row while they fit. Locked devices keep their place and the grid flows around them. Only the level tab positions change, never the overview.

---

## 18. Catalogs: devices, protocols, templates

### 18.1 Devices

There are 19 device types. Each has a generic kind plus specific kinds, 85 kinds in all, and each kind has its own icon. Open the app with `?gallery` to see them all.

```mermaid
pie showData
    title Device kinds by palette group (85)
    "Control" : 20
    "Field" : 15
    "Supervisory" : 21
    "Network" : 22
    "Enterprise and external" : 7
```

| Group | Types and number of kinds |
|-------|---------------------------|
| Control | PLC 7 · RTU 5 · Safety controller 4 · Machine 4 |
| Field | Sensor 8 · Actuator 7 |
| Supervisory | HMI 5 · SCADA server 5 · Engineering workstation 3 · Historian 4 · Server 4 |
| Network | Firewall 4 · Switch 5 · Router 4 · Gateway 3 · Wireless access point 3 · Jump host 3 |
| Enterprise and external | Workstation 3 · Internet / remote 4 |

### 18.2 Protocols

Protocols are data, not code: each is one entry in a registry (`src/model/protocols.ts`). The editor form, the edge label, the colour, the dash pattern and the validation all come from that entry.

```mermaid
classDiagram
    class ProtocolDef {
        +string id
        +string label
        +Roles roles
        +number defaultPort
        +boolean portOptional
        +PortBySetting portBySetting
        +FieldDef[] fields
        +string color
        +string dash
        +badges(settings) string[]
        +title(settings) string
    }
    class FieldDef {
        +string key
        +string label
        +string kind
        +default
    }
    class Flow {
        +string protocol
        +number port
        +Settings settings
    }
    ProtocolDef "1" o-- "*" FieldDef : defines
    Flow --> ProtocolDef : validated against
```

| Protocol | Roles | Default port | Settings |
|----------|-------|--------------|----------|
| Modbus | client → server | 502 (802 with TLS) | variant, access, authentication |
| DNP3 | master → outstation | 20000 | transport, Secure Authentication, TLS, control commands |
| EtherNet/IP | scanner → adapter | 44818 (2222 implicit) | messaging, CIP Security |
| PROFINET | IO controller → IO device | layer 2 | real-time class, conformance class, security |
| OPC UA | client → server | 4840 | security mode, user authentication |
| IEC 60870-5-104 | controlling → controlled station | 2404 (19998 with TLS) | TLS, control commands |
| IEC 61850 MMS | client → server | 102 (3782 with TLS) | TLS, control commands |
| IEC 61850 GOOSE | publisher → subscriber | layer 2 | authenticated |
| BACnet/IP | client → device | 47808 (443 with BACnet/SC) | Secure Connect, access |
| S7 | client → controller | 102 | variant, access |
| MQTT | client → broker | 1883 (8883 with TLS) | TLS, client authentication |
| Custom | source → destination | optional | name, transport, encrypted |

Where two ports are listed, the port follows the setting unless you type a different one.

### 18.3 Templates

All templates are fictional and do not describe any real facility.

| Template | Sites | Devices | Flows | Zones | Networks | Protocols used |
|----------|-------|---------|-------|-------|----------|----------------|
| Riverbend Water Treatment | 1 | 19 | 4 | 6 | 4 | Modbus, DNP3 |
| Northfield 132/33 kV Substation | 1 | 13 | 10 | 3 | 3 | IEC 104, IEC 61850 MMS and GOOSE |
| Assembly Line 3 (two cells as areas) | 1 | 18 | 12 | 4 | 3 | PROFINET, EtherNet/IP, S7, OPC UA, MQTT |
| Harbour View Office Tower | 1 | 15 | 6 | 3 | 2 | BACnet, Custom |
| Westridge Gas Pipeline | 3 | 19 | 5 | 5 | 4 | DNP3, Modbus, OPC UA |

Together the templates use all twelve protocols.

---

## 19. Themes and accessibility

```mermaid
flowchart LR
    T["Theme setting"] --> SYS["System<br/>follows the OS"]
    T --> LI["Light"]
    T --> DA["Dark"]
    T --> HC["High contrast"]
    SYS & LI & DA & HC --> TOK["CSS colour tokens on :root"]
    TOK --> UI["Every component"]
    TOK --> RF["React Flow colour mode"]
```

- **Keyboard:** everything can be done without a mouse:
  - add devices from the palette with Enter;
  - connect them on the canvas with L (link) or F (flow), or with "Link to…" or "Flow to…" in the properties panel;
  - move the selection with the arrow keys;
  - press `?` to list every shortcut;
  - close any open menu (Export, More, View, the filters) with Escape, which returns focus to its button, or by clicking outside it.
- **Outline view:** the third view lists the design as a tree that follows the WAI-ARIA tree pattern (one Tab stop, arrow keys inside):
  - Up and Down move; Right opens an item or goes to its first child; Left closes it or goes to its parent; Home and End jump to the ends; typing a letter jumps to the next item starting with it;
  - Enter shows the item in the properties panel and moves focus there; Space selects it without moving focus;
  - on a device, L and F open a device list to link it or add a flow (using the protocol chosen in the toolbar), and Delete removes it after the same confirmation as the properties panel;
  - the filter applies: devices, links and flows that do not match are left out, and a line says how many devices are shown.
- **Keyboard connections on the canvas:** each step is announced ("Linking from Filtration PLC. Use arrow keys to choose a device, Enter to connect, Escape to cancel.", "Target: Control switch", "Link added from Filtration PLC to Control switch"). The source is outlined with a dashed line and a "From" badge, the target with a solid line and a "To" badge. Arrow keys pick the nearest device in that direction, preferring devices roughly in line; when no connection is pending they move the selection as before.

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Choosing: L or F on a focused or selected device
    Choosing --> Choosing: arrow key highlights the nearest device that way
    Choosing --> Idle: Enter with a device highlighted adds the link or flow
    Choosing --> Idle: Esc, a click or another site cancels
```

- **Screen readers:** each device has a descriptive name ("Filtration PLC, Modular PLC, level 1, zone Control, high criticality"). A live region announces adds, deletes, undo, redo and layout changes.
- **Not by colour alone:** protocols differ by dash pattern and label, criticality is a lettered badge, and comparison tags read "New" or "Changed".
- **Motion:** animations are switched off when the system asks for reduced motion.
- **Text size:** **More → Theme and text size** in the toolbar sets the interface text to 100, 115, 130 or 150 %. It scales the toolbar, panels, tables and dialogs as a whole, so nothing inside them is cut off, and the panels widen with it; the diagram keeps its own zoom. At larger sizes the toolbar wraps onto a second row. The choice is remembered in this browser.
- **Touch screens and tablets:** on a touch screen every button, menu item, field and checkbox row is at least 44 × 44 px (WCAG 2.5.5), connection handles and the grab area of links are larger, the toolbar wraps instead of running off the screen, and a device moves only once it is clearly dragged. **Long-press a device** for the menu a right-click opens elsewhere. Tap a palette item to add it, or **slide it sideways with a finger** and drop it on the level you want; sliding up or down still scrolls the palette.
- **Small screens:** below 900 px wide the palette and properties panel become slide-over drawers.
- **Audited:** Lighthouse accessibility score 100.

---

## 20. Privacy and security

```mermaid
flowchart TB
    subgraph Stays["Stays in the browser"]
        D1["The design while you work"]
        D2["Autosave snapshot · saved blocks · theme and display choices"]
    end
    subgraph User["Leaves only when you choose"]
        F["Project file you save"]
        E["Exports you download"]
        L["Share links you send"]
    end
    subgraph Never["Never sent"]
        N1["No analytics or telemetry"]
        N2["No calls to external services"]
        N3["The part of a share link after the hash sign"]
    end
```

| Topic | Behaviour |
|-------|-----------|
| Network use | Only downloading the app: once to store it for offline use, and again for each new version. Its service worker only handles requests to the app's own address, and fetches anything it has not stored in the usual way. No fonts, scripts or images are fetched from third parties |
| Storage | `localStorage` keys `conduitot:autosave`, `conduitot:blocks`, `conduitot:theme` and `conduitot:prefs` (layers, side panels, folded sections, text size); the app's own files in Cache Storage (`conduitot-` plus the version); `sessionStorage` key `conduitot:resume` for a moment while the app reloads to update. All on your device only |
| Untrusted input | Files, autosaves and share links all go through the same schema and reference validation before use |
| Share link size | Decompression is capped at 8 MB |
| Project file size | Open and Merge refuse files over 50 MB before reading them, with a clear message; the current design is left as it was |
| Coordinates | Positions and sizes are limited to ±1,000,000, so layout code always finishes, even on crafted files |
| Spreadsheets | CSV exports escape cells that would run as formulas |
| Rendering | All text is rendered by React, which escapes it; no raw HTML is injected |
| Report and draw.io files | Built as text with every name escaped. The report carries a content security policy that allows no scripts, and it is printed from a sandboxed frame that may not run scripts |

Treat project files, exports and share links as sensitive: they can contain addresses, firewall rules and asset details.

---

## 21. Technology choices

| Concern | Choice | Why |
|---------|--------|-----|
| UI | React 19 and TypeScript (strict) | Mature, typed, component-based |
| Canvas | React Flow (`@xyflow/react` 12) | Built for node-and-edge editors: zoom, pan, selection, keyboard and accessibility support |
| State | Zustand 5 | Small, explicit store that works naturally with pure update functions |
| Validation | zod 4 | One schema gives both runtime validation and TypeScript types |
| Icons | Original two-tone SVG device icons; lucide-react for interface icons | No vendor artwork, consistent style, follows the theme |
| CSV | papaparse 5 | Robust parsing and quoting, formula escaping |
| Image export | html-to-image 1.11.11 (pinned) | The version React Flow recommends for exporting diagrams |
| Compression | Browser `CompressionStream` | Share links without an extra dependency |
| Offline | A hand-written service worker (`src/offline/sw.js`) and a small Vite plugin that lists every built file in it | About 60 lines with nothing to configure; the list comes from the build, so no file can be missed |
| Build | Vite 8 (Rolldown) | Fast development server and small production bundles |
| Tests | Vitest 5; Playwright with axe-core | Fast unit tests; real-browser flows and accessibility checks against the production build |
| Lint | ESLint 10 with typescript-eslint and the React hooks rules | Consistent code |

Licences of all runtime dependencies are listed in [docs/third-party.md](docs/third-party.md).

---

## 22. Development guide

### 22.1 Getting started

Requires Node.js 20 or later.

```sh
npm ci          # install exact dependency versions
npm run dev     # development server with hot reload
```

Open the printed local URL. The fictional Riverbend water treatment plant loads on start. Add `?gallery` to the URL to see every device icon.

| Command | Purpose |
|---------|---------|
| `npm run dev` | Development server with hot reload |
| `npm run typecheck` | TypeScript strict type check |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run ci` | Type check, lint, unit tests, build and bundle-size check, as run in CI |
| `npm run e2e` | Browser tests with accessibility checks (Playwright; run `npx playwright install chromium` once) |
| `npm run readme:images` | Retakes the screenshots in `docs/images/` from a fresh production build (`e2e/readme-images.ts`) |
| `npm run readme:demo` | Records the animated demo at the top of this README, `docs/images/demo.gif`, from a fresh production build (`e2e/readme-demo.ts`; needs `ffmpeg` on the PATH) |

The build uses relative asset paths, so `dist/` can be served from any static host or sub-path.

The development server does not register the service worker, so offline use and updates can only be tried on a build: `npm run build`, then `npm run preview`. The browser keeps the service worker afterwards; remove it under DevTools → Application → Service workers (or clear the site's data) before going back to `npm run dev` on the same port. The app icons in `public/` are drawn by `node scripts/app-icons.mjs` from the favicon's design; run it again after changing `public/favicon.svg`.

### 22.2 Continuous integration

Two jobs run in parallel on every push and pull request:

```mermaid
flowchart TB
    PUSH["Push to main or pull request"] --> J1["Job: ci"]
    PUSH --> J2["Job: e2e"]
    J1 --> A1["Type check · Lint"]
    A1 --> A2["272 unit tests"]
    A2 --> A3["Production build"]
    A3 --> A4["Startup bundle within budget"]
    J2 --> B1["Build and serve with vite preview"]
    B1 --> B2["101 browser tests in Chromium"]
    B2 --> B3["axe accessibility scans<br/>light, dark, high contrast"]
    B3 --> B4["1,000-device benchmark"]
    A4 --> OK(["Green"])
    B4 --> OK
```

### 22.3 Branching

Work happens on short-lived feature branches. Each branch is pushed to GitHub and merged into `main` through a pull request, with a merge commit, once CI passes.

```mermaid
gitGraph
    commit id: "v0.2"
    branch feat/schema-v3-notes-layout
    commit id: "notes, tidy layout"
    checkout main
    merge feat/schema-v3-notes-layout
    branch feat/ip-planning
    commit id: "networks, IP plan"
    checkout main
    merge feat/ip-planning
    branch feat/revisions
    commit id: "revisions, diff"
    checkout main
    merge feat/revisions
    branch feat/share-import
    commit id: "share links, CSV import"
    checkout main
    merge feat/share-import
```

### 22.4 Adding things

| To add | Change |
|--------|--------|
| A device kind | Add a variant to the type in `src/model/catalog.ts`, then an icon in `src/ui/icons/` (a test checks that every kind has one) |
| A protocol | Add one entry to `PROTOCOLS` in `src/model/protocols.ts`; forms, labels, legend and validation follow |
| A template | Add a JSON file under `src/examples/templates/` and list it in `index.ts`; the template tests validate it, its IP plan and its round-trip |
| A file format change | Bump `SCHEMA_VERSION` in `fileFormat.ts` and add a step to `migrate.ts`; older files keep opening |

### 22.5 Contributing

Anyone can contribute: fork the repository and open a pull request. [CONTRIBUTING.md](CONTRIBUTING.md) has the contribution terms, how to claim an issue, and what a pull request needs. Start with an issue labelled [`good first issue`](https://github.com/vijaykumargowdakk/ReSecArc/labels/good%20first%20issue). Everyone follows the [Code of Conduct](CODE_OF_CONDUCT.md); security problems are reported privately as [SECURITY.md](SECURITY.md) describes, and [SUPPORT.md](SUPPORT.md) says where to ask for help. Questions, ideas and designs people made go to [Discussions](https://github.com/vijaykumargowdakk/ReSecArc/discussions).

`main` is protected by two rule sets. **Checks** applies to everyone: changes arrive only through a pull request, the `ci` and `e2e` jobs must pass, and only merge commits are allowed. **Owner review** requires the code owner's approval, with all review threads resolved. The repository admin may skip only the review, so the maintainer's own pull requests can be merged, because GitHub doesn't let authors approve their own. A third rule set blocks force-pushes and deleting `main`.

Bug reports and feature requests use the issue forms in `.github/ISSUE_TEMPLATE/`, pull requests use `.github/PULL_REQUEST_TEMPLATE.md`, and `CODEOWNERS` asks the maintainer to review every change. Labels are defined in `.github/labels.json`; the **Labels** workflow creates and updates them when that file changes on `main` (or when run by hand). Dependabot opens grouped dependency updates once a month: minor and patch versions for npm packages, and every version for GitHub Actions. Major npm upgrades (such as React 19 or TypeScript 7) often need their related packages moved at the same time, so they are done by hand.

---

## 23. Testing

Testing has three layers:

- **Unit tests** (Vitest) cover the model layer, which is pure TypeScript, so its rules are tested directly without a browser.
- **Browser tests** (Playwright) drive the production build through the main flows: editing, files, autosave, share links, IP warnings, revisions, CSV import, the outline, keyboard-only connections, security findings, attack paths, the full report, the draw.io export, merging sites, and offline use: the app opens and edits with the network off with every file answered from the service worker's store, a new version is offered and starts on reload with the work kept, and Chrome finds nothing missing for installing it. The other browser tests block the service worker, so they always see the files the server sends.
- **Accessibility scans** (axe) check every main view and dialog against WCAG 2.1 A and AA in all three themes. Any violation fails CI.

A benchmark opens a generated, fictional estate of 1,000 devices on 5 sites and checks that opening it, switching sites and editing each stay within time budgets. It also checks that a diagram export of a 200-device site contains every device.

```mermaid
pie showData
    title Unit tests by file (252)
    "checks" : 24
    "levels" : 20
    "v3" : 15
    "model" : 13
    "schema-v2" : 13
    "ipam" : 12
    "ports" : 12
    "scale" : 12
    "templates" : 12
    "attack paths" : 12
    "revisions" : 10
    "editing" : 9
    "siteSvg" : 8
    "fields" : 8
    "merge" : 8
    "outline" : 8
    "export" : 7
    "v4" : 7
    "v5" : 7
    "drawio" : 6
    "csvImport" : 5
    "prefs" : 5
    "report" : 4
    "history-names" : 4
    "attackFlow" : 4
    "icons" : 4
    "share" : 3
```

| Test file | Covers |
|-----------|--------|
| `model.test.ts` | Core operations, conduits, saving and opening files |
| `schema-v2.test.ts` | v1 migration, device kinds, the protocol registry |
| `v3.test.ts` | v2 migration, notes, tidy layout, hostile coordinates |
| `editing.test.ts` | Undo history, copy and paste, align and distribute |
| `scale.test.ts` | Sites, areas, search, filters, the canvas view and stubs |
| `export.test.ts` | CSV and Markdown exports, formula escaping |
| `merge.test.ts` | Merging sites: fresh ids, left-out connections and rules, zone, network and custom field matching, every template into every other |
| `csvImport.test.ts` | Flow and firewall rule import |
| `ipam.test.ts` | IPv4 and IPv6 address parsing, canonical IPv6 form, network matching, warnings, IP plan export |
| `revisions.test.ts` | Saving, restoring and comparing revisions |
| `share.test.ts` | Share link round-trips and damaged links |
| `fileFormat.test.ts` | The size limit on opened and merged project files |
| `templates.test.ts` | Every template loads, round-trips, uses every protocol and has a clean IP plan |
| `demo.test.ts` | The demo, loaded without the validator at startup, equals the validated file and is a fresh copy each time |
| `icons.test.ts` | Every device kind has an icon |
| `v4.test.ts` | v3 migration, link ports, VLANs, networks, locking, tags and custom fields in the file |
| `ports.test.ts` | Link interface and VLAN warnings, bend points |
| `fields.test.ts` | Custom field definitions, tags, bulk edits, CSV columns |
| `history-names.test.ts` | Names of undo steps, history jumps, command palette matching |
| `outline.test.ts` | The outline tree, visible rows, type-ahead, the nearest device in a direction |
| `levels.test.ts` | Format 6 (level positions and stacked levels), which devices stack, merged edges and summed findings on a stack card, level-tab grids, tidy and stubs |
| `purdue.test.ts` | `NODE_HEIGHT` matches the `.device-node` height in `styles.css`, so lane detection lines up with the drawn boxes |
| `ui/canvas/laneButtons.test.ts` | Lane buttons grow when zoomed out to stay at least 24 px on screen, and never outgrow their lane |
| `checks.test.ts` | Every built-in check, the office → RTU example, company policy matching, firewall verdicts |
| `v5.test.ts` | v4 migration, policies in files and share links, reference checks, the change diff and Markdown record |
| `store/prefs.test.ts` | Display preferences: defaults, stored panels and sections, widths kept within limits, bad values ignored |
| `attack/paths.test.ts` | The office → RTU paths with and without the direct link, deny and allow rules, ranking, overrides, flows, firewall passes, a 1,000-device design |
| `attack/attackFlow.test.ts` | The Attack Flow export against the official Attack Flow and STIX 2.1 schemas, references, ATT&CK labels |
| `export/siteSvg.test.ts` | Icon serialisation, the static site renderer, escaping, unique ids, stubs, finding marks, shortening names by a measured or estimated width |
| `export/drawio.test.ts` | Pages per site, edges ending on shapes, straight flows pinned beside their links, stub page links, the locked lanes layer, icon data, escaping |
| `export/report.test.ts` | Every site in the report, the office → RTU finding and path, escaping and the content security policy |

| Browser test file | Covers |
|-------------------|--------|
| `e2e/editing.spec.ts` | Palette, undo and redo, connecting from the panel, renaming, sites and stubs, search, notes, tidy layout |
| `e2e/data.spec.ts` | Save and open, broken files, files over the size limit, autosave restore, saved blocks kept after a reload, share links, IP warnings, an IPv6 network, revisions, CSV import, re-importing an edited device export |
| `e2e/a11y.spec.ts` | axe scans of the diagram, panels, inventory, outline, the More menu with its sections, a pending keyboard connection, dialogs, comparison and the Security panel in each theme |
| `e2e/fields.spec.ts` | Defining custom fields, tagging one or many devices, filtering by tag, CSV export |
| `e2e/commands.spec.ts` | Command palette, edit history jumps, the first-run tour (and that its card leaves the lane buttons clear), the empty-site hint |
| `e2e/canvas.spec.ts` | Port names, link interfaces and warnings, bend points, the View menu, locking, links CSV import, lane buttons kept usable when zoomed out, a crowded canvas bar keeping the current site tab and its Filter menu |
| `e2e/outline.spec.ts` | Outline keyboard navigation, Enter to properties, L / F and Delete from the outline, keyboard-only canvas connections, Esc to cancel |
| `e2e/security.spec.ts` | The office → RTU finding, red links and badges, choosing a finding, company policies, switching a check off, hiding the layer, attack path chips, highlight and Attack Flow export, entry point changes |
| `e2e/perf.spec.ts` | The 1,000-device benchmark and complete export of large sites; its own `perf` project, which starts after the `chromium` and `tablet` projects pass, so it has the CPU to itself |
| `e2e/report.spec.ts` | The full report (every site, an axe scan, no scripts), device names that fit their box when measured in the browser, printing it, the draw.io file parsed as XML, merging sites and undoing it, a broken merge file, a merge file over the size limit |
| `e2e/panels.spec.ts` | Folding the side panels by button and shortcut, folded sections, resizing by keyboard and drag, all kept after a reload; text size and theme in the More menu, the toolbar fitting at 1280 px with every label, menus closing on Escape and on a click outside |
| `e2e/levels.spec.ts` | Editing a 15-sensor level in its own tab without moving the overview, the ×15 stack with merged links kept after a reload, levels and stacks from the command palette, stacks in the report and draw.io |
| `e2e/offline.spec.ts` | Opening and editing with the network off, a new version offered and reopened with the work kept, the install requirements, installing from the command palette |
| `e2e/tablet.spec.ts` | Runs as a 1180 × 820 touch-screen tablet: 44 px targets, nothing off screen, tap to add and select, dragging a palette item onto a level with a finger (also from the palette drawer below 900 px), a vertical swipe that only scrolls, the long-press menu, the canvas controls never covering a lane button, an axe scan |

---

## 24. Project history

```mermaid
timeline
    title ReSecArc releases
    v0.1 Foundation : Purdue canvas with devices and links : Modbus and DNP3 flows : Firewall rule editor : Zones and derived conduits : Validated save and open
    v0.2 Breadth : 85 device kinds with icons : Undo, copy, paste, autosave : 12 protocols from a registry : Sites, areas, search, filters : Templates, inventory, exports : Themes and keyboard access
    v0.3 Lifecycle : Notes and tidy layout : IP and VLAN planning : Revisions and change records : Share links and CSV import
    v0.4 Security and scale : Browser tests and a 1,000-device benchmark : Ports, bend points, tags and custom fields : Command palette, outline and keyboard connections : IEC 62443 checks and company policies : ATT&CK for ICS attack paths and Attack Flow export : Report, draw.io and site merge : Level tabs and stacks : Works offline and installs
    v0.5 Open source : AGPL-3.0 licence, with commercial licences : Contributor guide, code of conduct and security policy : Issue forms, labels and starter issues
    v0.5.1 Faster start : Startup bundle 571 kB to 499 kB : Validator loads only when there is something to check : Vite 8, Vitest 5 and ESLint 10
    v0.5.2 Touch and polish : Drag devices from the palette with a finger : Lane buttons on tablets and when zoomed out : draw.io flows beside their links : 50 MB limit on opened files : React 19 and zod 4
    v0.6 IPv6 and a tidier workspace : IPv6 in the IP plan : Toolbar More menu and Filter menu fit 1280 px : Device CSV import updates existing devices : Menus close on Escape
```

The decisions behind each step are recorded in [decisions.md](decisions.md), and the current state is in [PROJECT_STATUS.md](PROJECT_STATUS.md).

---

## 25. Known limitations

- **No live collaboration.** Two people editing the same design work on separate copies; revisions and change records help merge by hand.
- **Share links are snapshots.** Edits after sharing are not synchronised, and very large designs make long links.
- **Autosave is per browser.** Clearing site data removes it; save the project file to keep work.
- **Offline needs one visit online.** A browser can only work offline after it has opened ReSecArc once with a connection. Clearing site data removes the stored app along with the autosave.
- **Below 900 px the side panels become drawers.** A finger drag from the palette drawer slides the drawer away so the canvas underneath takes the drop; the drawer closes once the device has landed.
- **Tidy layout keeps lanes fixed.** It orders and spaces devices within their lanes and areas; it never moves a device to another level.
- **Level tabs change positions only.** Dragging a device in a level tab never changes its level or area; change those in the overview or the properties panel. Area frames in a level tab are drawn around their devices and cannot be moved or resized there.
- **Lane buttons get small when zoomed far out.** The open-tab and stack buttons on a lane label stay at least 24 px on screen as the diagram is zoomed out, down to about 30 % zoom; further out they are as large as their lane allows, so they shrink again. The command palette has the same actions.
- **Report names are measured in your fonts.** When the report is built in the browser, long device names are shortened to their measured width. Someone opening the report with different fonts may still see a name clipped at the edge of its box.
- **draw.io keeps flows beside links only until you move a device.** The export pins each straight protocol flow's ends beside its link, as the canvas draws it. If you move a device in draw.io, the pinned ends move with the card, but draw.io doesn't recompute the offset, so a flow can end up over its link again.

---

## 26. Keyboard shortcuts

| Keys | Action |
|------|--------|
| Ctrl + Shift + P or Alt + P | Run any command by name |
| Ctrl + K or / | Find a device on any site |
| Ctrl + S | Save the project file |
| Ctrl + Z | Undo |
| Ctrl + Shift + Z or Ctrl + Y | Redo |
| Ctrl + C / Ctrl + V | Copy and paste selected devices |
| Ctrl + D | Duplicate selected devices |
| Ctrl + A | Select every device on the site |
| Ctrl + B | Fold or open the device palette |
| Ctrl + Alt + B | Fold or open the properties panel |
| Delete or Backspace | Delete the selection |
| Tab | Move focus between devices |
| Enter or Space | Select the focused device |
| Arrow keys | Move the selection (Shift for bigger steps) |
| L or F | Start a link or a protocol flow from the focused or selected device |
| Arrow keys, then Enter | While connecting: highlight the nearest device that way, then connect (Esc cancels) |
| Outline: arrow keys, Home, End | Move through the outline; Right opens an item, Left closes it or goes to its parent |
| Outline: Enter or Space | Show the item in the properties panel (Enter also moves focus there) |
| Outline: L, F, Delete | Link the focused device, add a flow from it, or delete it |
| Outline: a letter | Jump to the next item starting with it |
| Shift + drag | Box selection |
| Ctrl + click | Add to the selection |
| Right-click or long-press a device | Duplicate, delete or connect |
| A panel edge: drag or arrow keys | Resize the panel (double-click or Enter for the default width) |
| Double-click a note | Edit it in place (Ctrl + Enter to finish, Esc to cancel) |
| ? | Show all shortcuts |
| Esc | Close dialogs and menus |

---

## 27. Licence

Copyright © 2026 Vijay Kumar Gowda K.

ReSecArc is open-source software under the **GNU Affero General Public License, version 3 only** (AGPL-3.0-only). See [LICENSE](LICENSE) for the licence and [NOTICE](NOTICE) for the additional terms.

- **Free to use, study, change and share**, for individuals and organisations alike.
- **Credit the author.** Keep the NOTICE file and the "ReSecArc by Vijay Kumar Gowda K" attribution in every copy and modified version, including in the interface of a modified version offered over a network. Mark modified versions as changed, and don't use the ReSecArc name or logo to promote them.
- **Share your changes.** If you distribute a modified version, or let people use one over a network, you must offer them its complete source code under the same licence.
- **Commercial licences** are available for organisations that want to use or modify ReSecArc without the AGPL's obligations. Contact the copyright holder through [github.com/vijaykumargowdakk](https://github.com/vijaykumargowdakk).

Contributors keep the copyright in their work and grant the copyright holder a licence to use and relicense it, so ReSecArc can also be offered under commercial licences; see [CONTRIBUTING.md](CONTRIBUTING.md#contribution-terms). Third-party components keep their own licences; see [docs/third-party.md](docs/third-party.md).
