# Widget skeletons

Taken from the StudyHub Site Contracting view. Replace every `<uuid>` with a fresh `uuidgen | tr A-Z a-z`.

## View and tab shell

```yaml
metadata:
  key: connect-site-tasks
  name: Connect Site Task Milestones
  showCaseCount: true
  knowledgeModelKey: dm_perspective_custom_ssuxaispine-km
  allowAICapabilities: true
  allowAdvancedFilters: true
  allowScheduledReports: true
tabs:
  - id: <uuid>
    name: Tab name
    visible: true
    asides: []
    grid:
      mode: full-height                   # or scrollable + height, see "Grid modes" below
      elements:
        - id: <uuid>
          componentId: kpi-list-<uuid>     # must match a component id below
          position: { positionX: 1, positionY: 6, width: 9, height: 7 }
    components:
      - ...
filters:                                  # KM filters the view may reference
  - id: sitecontract_has_e2e
    name: SiteContract has E2E
    visible: true
    editable: true
```

## Grid

- 36 columns, `positionX` starts at 1. Rows are ~1 unit each; the grid packs upward.
- Standard layout used in the golden view:

| Row (positionY) | Content | Width x height |
|---|---|---|
| 1 | Country dropdown 12, quick filters 11 (no title text-box) | h 5 |
| 6 | 4 KPI tiles (n, measurable, ...) | 9 x 7 |
| 12 | 4 median tiles | 9 x 7 |
| 18 | 4 P90 tiles, directly under their median | 9 x 7 |
| 24 | 2 bar charts side by side | 18 x 26 |
| 48 | Ranked or 100% stacked bar per country / study (no breakdown tables) | 36 x 28 |

- Component id = `<type>-<uuid>`. Grid element `componentId` points to it.

### Grid modes (verified 2026-11-15, from an earlier `height-container.yaml` export, tab Theories; see git history)

| `grid.mode` | Behaviour | Extra keys |
|---|---|---|
| `full-height` | Scale to fit: the whole tab is squeezed into the screen height. Long tabs get tiny widgets | none |
| `scrollable` | Custom height: the tab keeps its height and scrolls | `height: <pixels>` on the grid, e.g. `2000` |

```yaml
    grid:
      mode: scrollable
      height: 2000                        # pixels, sibling of mode and elements
      elements:
        - ...
```

- Use `scrollable` for every tab that is taller than one screen (theory tabs, tabs with a tab container).
- `height` is in pixels, element positions stay in grid rows. The pixel size of one row is not known yet, so pick a
  `height` that is clearly larger than the content and check in Studio. In the export, a 162-row container sat in a 2000 px grid.
- **Alignment.** After the switch, Studio showed elements out of line: in the export, elements in the container overlap
  (one bar at y 48, the next at y 54 and 56 with height 22) and leave gaps. Studio packs elements upward when it re-lays
  the grid. Cause not confirmed. To keep layouts stable:
  - every row of the layout is gapless and does not overlap: next `positionY` = previous `positionY` + `height`;
  - widgets side by side in one row get the same `positionY` and `height`;
  - after loading, open the tab in Studio, drag any element that moved back into place, export, and diff the positions
    against the generator.

## text-box (only the theory intro)

Use only for the one plain-English intro at the top of a theory tab (SKILL.md, Rules that bite). Everything else explains itself through names and descriptions.

```yaml
- id: text-box-<uuid>
  type: text-box
  filters: []
  settings:
    content: <h3>Title</h3><div>One sentence on what the tab answers.</div>
```

## filter-dropdown

```yaml
- id: filter-dropdown-<uuid>
  type: filter-dropdown
  filters: []
  settings:
    attribute: <ds-uuid>.<attr-uuid>
    dataSources:
      - id: <ds-uuid>
        attributes:
          - id: <attr-uuid>
            pql: |
              "o_custom_Country"."Name"
            columnType: string
            aggregation: false
            displayName: Country
```

## quick-filters (toggle buttons)

```yaml
- id: quick-filters-<uuid>
  type: quick-filters
  filters: []
  settings:
    filters:
      - { id: <uuid>, order: 100, filter: <ds-uuid-1> }
      - { id: <uuid>, order: 200, filter: <ds-uuid-2> }
    dataSources:
      - id: <ds-uuid-1>
        pql: ""
        displayName: Measurable only            # button label
        filters:
          - { id: <uuid>, pql: sitecontract_has_e2e, displayName: Custom PQL, isReferenced: true }
      - id: <ds-uuid-2>
        pql: ""
        displayName: Has master CTA
        filters:
          - { id: <uuid>, pql: 'FILTER "o_custom_SiteContract"."HasMasterCta" = 1', displayName: Custom PQL, isReferenced: false }
```

## kpi-list (one tile)

```yaml
- id: kpi-list-<uuid>
  type: kpi-list
  filters: []
  settings:
    data:
      kpis:
        - { id: <uuid>, kpi: <ds-uuid>.<attr-uuid>, show: true, order: 100 }
    options: { layout: tile, hideTitle: false, swapTitle: false, itemWidthMode: fitToContent, kpiValueFontSize: auto }
    dataSources:
      - id: <ds-uuid>
        filters: []                          # optional population filter
        attributes:
          - id: <attr-uuid>
            pql: |
              KPI("sitecontract_e2e")        # or inline PQL
            unit: days
            format: ",.0f"
            columnType: float
            aggregation: true
            displayName: End to end, median
            description: ""
```

Formats: `",.0f"` counts and days, `".0%"` shares, `"%c"` dates. Units: `days` in tiles, `" days"` (leading space) in table cells.

## table (breakdown, one row per dimension value)

```yaml
- id: table-<uuid>
  type: table
  filters: []
  settings:
    data:
      sortBy:
        - { id: <uuid>, field: <attr-uuid-sort>, order: 100, direction: DESC }
      columns:
        - { id: <uuid>, field: <attr-uuid-dim>, order: 100 }
        - { id: <uuid>, field: <attr-uuid-n>,   order: 200 }
        - { id: <uuid>, field: <attr-uuid-sort>, order: 300 }
    options: { allowDataExport: true }
    dataSources:
      - id: <ds-uuid>
        displayName: Breakdown by country
        filters: []
        attributes:
          - { id: <attr-uuid-dim>, pql: '"o_custom_Country"."Name"', columnType: string, aggregation: false, displayName: Country }
          - { id: <attr-uuid-n>, pql: 'COUNT_TABLE("o_custom_Site")', columnType: int, aggregation: true, format: ",.0f", displayName: n }
          - { id: <attr-uuid-sort>, pql: 'KPI("...")', columnType: float, aggregation: true, unit: " days", format: ",.0f", displayName: Median }
```

Non-aggregated attributes become the row grain. A table with only non-aggregated columns is a row-level export (one row per object).

## bar-chart (distribution over buckets)

```yaml
- id: bar-chart-<uuid>
  type: bar-chart
  filters: []
  settings:
    visuals:
      - id: <uuid>
        order: 100
        mark: { type: bar }
        encodings:
          x: { stack: [ { kpi: <attr-uuid-count> } ] }
          y: { type: ordinal, field: [ <attr-uuid-bucket> ] }
    interactions: { scrolling: true }
    dataSources:
      - id: <ds-uuid>
        filters:
          - { pql: 'FILTER <duration> IS NOT NULL', isReferenced: false }
        attributes:
          - id: <attr-uuid-bucket>
            pql: |
              CASE ... END                    # pql-patterns.md section 6
            columnType: string
            aggregation: false
            displayName: Bucket
          - id: <attr-uuid-count>
            pql: |
              COUNT_TABLE("o_custom_Site")
            columnType: int
            aggregation: true
            format: ",.0f"
            displayName: Sites
```

**Vertical (histogram) variant**, for ordered buckets. Swap the encodings (not yet confirmed in Studio):

```yaml
        encodings:
          x: { type: ordinal, field: [ <attr-uuid-bucket> ] }
          y: { stack: [ { kpi: <attr-uuid-count> } ] }
```

**100% stacked variant** (composition per category, not yet confirmed in Studio): put one share KPI per segment in `x.stack`, shares that add up to 1 per row, e.g. `AVG(CASE WHEN <last gate> = 'X' THEN 1.0 ELSE 0.0 END)` per gate.

```yaml
        encodings:
          x: { stack: [ { kpi: <share-a> }, { kpi: <share-b> }, { kpi: <share-c> } ] }
          y: { type: ordinal, field: [ <attr-uuid-country> ] }
```

Y can also be a numeric calculated attribute (e.g. `"o_custom_SiteContract"."nn_site_roundtrips"`) for a histogram.

## scatterplot (two measures per case)

Shape verified 2026-11-16 from `height-container.yaml` (a Studio export of one scatterplot). **Grain not solved:** with
two non-aggregated attributes and `detail: []` (the export below) Studio drew only 7 dots for ~12k sites, not one dot
per site. Candidate fix, not yet verified: put the object ID in `detail` and aggregate x and y per ID (see below).

```yaml
- id: scatterplot-<uuid>
  type: scatterplot
  settings:
    dataSources:
      - id: <ds-uuid>
        attributes:
          - id: <attr-uuid-x>
            columnType: float
            aggregation: false
            pql: |
              "o_custom_Site"."days_training_start_vs_ec"
            displayName: Days training start vs EC approval
          - id: <attr-uuid-y>
            columnType: float
            aggregation: false
            pql: |
              "o_custom_Site"."days_vs_study"
            displayName: Days site vs study
    interactions: { scrolling: false }
    visuals:
      - id: <uuid>
        order: 100
        mark:
          type: point
          orientation: none
          opacity: 0.5
          point: { shape: circle }
        encodings:
          x: { field: <attr-uuid-x> }
          y: { field: <attr-uuid-y> }
          detail: []
```

Rules:
- `x.field` and `y.field` are a single attribute id (not a list, unlike bar-chart), pointing at one of the data source's attributes.
- Use KM calculated attributes (`"o_custom_Site"."<attr>"`), not inline PQL, so each axis has one definition and a `description`.
- Keep `opacity: 0.5` (sites overlap: many share the same day counts); `shape: circle`.
- `detail: []` does **not** give one dot per object (7 dots for ~12k sites). Candidate, unverified: add a third attribute
  `"o_custom_Site"."ID"` (`aggregation: false`), set x and y to `AVG(...)` with `aggregation: true`, and encode
  `detail: [ { field: <attr-uuid-id> } ]`. Once a Studio export confirms it, replace the skeleton above.
- Colour or size encodings are not verified; ask the user to build one in Studio and paste it back.
- Set `displayName` on both attributes: they are the axis titles (measure + unit, e.g. "Days EC approval to Activation"). The export omitted it on the y attribute, which falls back to the KM name.
- Filter the population in the data source `filters` (KM filters, e.g. `site_compared_in_study`, `site_has_ec_and_training`) so null rows drop out. Guard with `>= 0` only for durations that cannot be negative; signed measures (days before/after a gate, days vs study) keep their negatives.
- Use it for "does a late X go with a late Y" per case; for per-category comparison use a bar with P90 point or a boxplot. Add n (a KPI tile on the same population) next to it, a scatter does not show how many dots there are.
- Scatter is a standalone widget: it does not need a grid of its own beyond the normal `grid` entry (`componentId` = the component id).
- The export is indented as a fragment (ends with a stray `asides: []` belonging to the parent tab); copy only the component.

## process-explorer (subset of milestones)

Format as Studio writes it now (verified 2026-11-13, Connect Site Tasks view). One entry per event log, named
`EL__<KM EVENT LOG ID UPPER>__ACTIVITY` (KM id `Site_Onboarding` → `EL__SITE_ONBOARDING__ACTIVITY`). Connect task
milestones live in `Site_Onboarding`; COSMOS site milestones in `Site` (`EL__SITE__ACTIVITY`).

```yaml
- id: process-explorer-<uuid>
  type: process-explorer
  filters:
    - id: <uuid>
      pql: |
        FILTER "el__Site"."MilestoneType" IS NOT NULL
  settings:
    kpiViews:
      - { id: STANDARD_KPI_OBJECT_COUNT, order: 100, hidden: false }
      - { id: STANDARD_KPI_MEDIAN_THROUGHPUT_TIME, order: 200, hidden: false }
    eventLogs:
      - id: <uuid>
        order: 100
        eventLog: EL__SITE_ONBOARDING__ACTIVITY
    transitions: false
    graphControls: sliders
    selectedKpiViewId: STANDARD_KPI_MEDIAN_THROUGHPUT_TIME
```

Older format, seen in an earlier export: `eventLogs: [{defaultEventLogId: Site, knowledgeModelKey: <km>,
selectedEventLogsIds: [Site, EL__SITE__ACTIVITY]}]`. Use the format above.

## tab container (nested tabs)

Verified from a Studio export (`chart.yaml`). The container is **not a component**: it is a grid element with a
`container` block instead of a `componentId`. Inner tabs hold only grid `elements`; every component they place stays
in the **outer tab's** flat `components` list.

```yaml
tabs:
  - id: <uuid>
    name: Theories
    visible: true
    asides: []
    grid:
      mode: scrollable                     # a container tab is usually taller than one screen
      height: 2000                         # pixels
      elements:
        - id: <uuid>                       # the container itself
          position: { positionX: 1, positionY: 1, width: 36, height: <tallest inner tab + a few rows> }
          container:
            displayName: Theories
            background: white
            tabsVisible: true
            defaultTab: <inner-tab-uuid>   # tab shown when the view opens
            tabs:
              - id: <inner-tab-uuid>
                name: Rework
                filters: []                # tab-level predefined filters
                elements:
                  - id: <uuid>
                    componentId: kpi-list-<uuid>
                    position: { positionX: 1, positionY: 1, width: 9, height: 7 }
    components:                            # components of ALL inner tabs, flat
      - id: kpi-list-<uuid>
        type: kpi-list
```

- Inner element positions are relative to the container. Make the container 36 wide to keep the normal grid.
- Every inner tab id is unique, and `defaultTab` points to one of them.

## ID rules

- Every `id` unique within the view. The golden view reuses data source IDs across tiles (copy-paste); it works, but makes edits ambiguous. Don't repeat it.
- `kpi:` in kpi-list and `field:` in table/chart reference attribute IDs (`<ds>.<attr>` for kpi-list, bare `<attr>` elsewhere).
- `referencedEntity` / `hasKnowledgeSyncDisplayChanges` are written by Studio when you pick a KM object; leave them out when authoring by hand.
