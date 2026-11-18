# Container components: Tab Container

**YAML: verified** from a Studio export (`chart.yaml`); skeleton in `widgets.md` → tab container. The container is a grid element with a `container:` block (`tabs[]` with `id`, `name`, `filters`, `elements`; `defaultTab`; `tabsVisible`; `background`; `displayName`), not a component. Components of all inner tabs live in the outer tab's `components` list. Behaviour below is from Celonis Community product updates.

## What it is

A layout node that holds several tabs inside one view. Each tab has its own set of components (KPI lists, charts, tables, filters). Only the active tab is shown. It does not compute anything itself; it only organises its children.

When to use it: see `insight-design.md` §5 (nested tabs = different widgets, same theme).

## Capabilities

| Feature | Behaviour | Since | Notes |
|---|---|---|---|
| Tabs | Ordered tabs, each with a label and its own components | Nov 2024 | Each tab needs a unique id |
| Default tab | The tab shown when the view opens | Nov 2024 | Check the start state, also when the view is opened with filters or from a link |
| KPI-list navigation (conditional layout) | Clicking a KPI in a `kpi-list` activates the matching tab | Nov 2024 | Turns headline tiles into navigation: click "Median EC to Activation" → its breakdown tab |
| Button navigation | Buttons activate tabs instead of the tab headers | Nov 2024, limited availability | Check whether it is enabled in the Novo team before planning on it |
| Predefined filters per tab | A filter set at KM, view or **tab** level; each tab opens in its own filter context. In YAML: the inner tab's `filters: []` | Sep 2025 | E.g. one tab per population ("trained before EC" / "trained after EC") without cloning the widgets' PQL |

## Pitfalls

- Header tabs, KPI-list navigation and button navigation are different interaction patterns. Don't assume they share YAML.
- Inner tabs reference components by `componentId`; give each placement its own component (and unique id) unless you deliberately want the same widget in two tabs.
- Tab-level predefined filters do not replace guarding the population in the KPI (`knowledge-model.md`): a KPI reused outside the tab is then unguarded.
- Don't use per-tab filters to clone tabs that differ only in one parameter; a selector is still the better choice (`insight-design.md` §5).

## References

- Community: "Studio: tab containers and conditional layouts using KPI lists" (2024-11-11)
- Community: "Studio: conditional layouts using buttons, limited availability" (2024-11-11)
- Community: "Introducing the latest Celonis platform updates" (Sep 2025): predefined filters for containers and tabs
- docs.celonis.com: "Editing views in Studio" (Edit View YAML workflow)
