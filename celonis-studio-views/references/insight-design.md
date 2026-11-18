# Insight design: think before you build

The golden files show **syntax**, not what to build. A dashboard copied from them answers the golden file's questions, not the user's. Do this thinking layer first, every time, and write its result down before any YAML.

## 1. Start from the decision

Answer in one line each:
- **Who** opens this view, and how often (weekly ops review, one-off analysis, steering committee)?
- **What decision** should it change (chase a site, fix a task type, change the start-up checklist, set a target)?
- **What would surprise them?** If no possible result would change anything, the widget is decoration.

## 2. Generate questions through several lenses

Use the lenses below to get candidates, then keep the 5–8 that serve the decision. Don't keep a lens just because it exists.

| Lens | Typical question | Typical measure |
|---|---|---|
| Volume and mix | Where is the work? Which types dominate? | Count, share of total |
| Speed | How long does it take, and how spread out is it? | Median plus P90, distribution |
| Outcome | How do things end? | Share completed / terminated / open |
| Friction | Where does work loop or stall? | Rework rate, repeated statuses, idle time between steps |
| Timing vs milestone | Is X done before the milestone that needs it? | Share on time, days early/late (signed) |
| Bottleneck | What is the last thing to finish? What holds the milestone? | Share of cases where X is the last, open items at the milestone |
| Variation | Who is unusually fast or slow? | Spread per segment, outliers |
| Trend | Is it getting better? | Measure by month of the milestone |
| Relation | Does one thing drive another? | Two measures per case, side by side |

For each kept question write a **hypothesis** ("Training is the usual last task before activation") and say what result would confirm or refute it.

## 3. Choose the measure that answers the question

- **Durations are skewed:** use median plus P90 or a distribution, never only an average.
- **Rates need a denominator,** and that denominator should be visible (n, or "of sites with both").
- **Signed beats absolute** for timing: "days before the milestone" (negative = late) holds both directions in one number.
- **Per-case measures belong in KM attributes** (`knowledge-model.md`), so every widget shows the same definition.
- Decide the **grain** deliberately: per task, per site or per milestone event. Mixed grains give fan-out (see `pql-patterns.md`, many-to-many).

## 4. Pick the visual from the comparison the eye has to make

| The reader needs to… | Use | Not |
|---|---|---|
| See one headline number | KPI tile, **with context** (n, P90, target or comparison) | A wall of tiles without context |
| Rank categories | Sorted horizontal bar | Pie |
| See composition per category (before / on time / late) | 100% stacked bar | One bar chart per bucket |
| See a distribution | Vertical histogram or bucketed column chart; boxplot per category | Average tile, horizontal bars for ordered buckets |
| Compare a distribution across categories | Boxplot, or bar with median plus P90 point | Table of medians alone |
| Follow change over time | Line or column by month; column plus line for volume plus median | Static tiles |
| See the relation between two measures per case | Scatterplot (`widgets.md`, verified; non-aggregated KM attributes on x and y) | Two separate charts |
| Cross two dimensions | Pivot table / heatmap (e.g. country × task type) | Long flat table |
| Understand order and flow | Process explorer, variant explorer, Sankey | Bar chart of activity counts |
| Act on individual cases | Row-level table / condition list ("sites activated with open Training") | Aggregates only |

If the best visual is not yet in `widgets.md` (verified YAML), **still propose it.** Ask the user to build it once by hand in Studio and paste the YAML, then add the skeleton to `widgets.md`. Don't quietly fall back to a bar chart.

## 5. Shape each tab as a story

1. **Answer:** 2–4 headline tiles that answer the tab's question.
2. **Why:** a decomposition (by type, phase or bucket) that explains the answer.
3. **Where:** a comparison across segments (country, study, task type).
4. **Who (optional):** a row-level table, only when someone will act on individual cases.

Tabs differ because their questions differ. If tabs would be identical except for one parameter (e.g. which site milestone), use **one tab with a selector**, or compare the parameter values side by side in one chart. Don't clone tabs.

**Nested tabs** (Tab Container inside a tab) are available. Use them to group the sub-questions of one theme without crowding the top-level tab bar, e.g. "Task anatomy" → Flow | Ownership | Rework | Cases. Rule of thumb:
- Same widgets, different parameter → selector.
- Different widgets, same theme → nested tabs. Clicking a headline KPI tile can open the matching nested tab (KPI-list navigation, `container-components.md`).
- Different theme → top-level tab.
- Don't merge two comparisons into one combined dimension (e.g. windows 'before protocol / between protocol and EC / after EC'): readers find it confusing. Give each comparison its own clean before/after split, as separate tabs built by one generator function, until a verified selector exists.

## 6. Write the insight brief, then align

Before writing YAML, put this table in the reply (or the plan) and let the user react:

| # | Question | Hypothesis | Measure (grain) | Visual | Decision it informs |
|---|---|---|---|---|---|

Then list the KM attributes needed and the unverified components. Build only after the user agrees.

## Anti-patterns
- **Table walls.** Breakdown tables by country or study where a ranked or stacked bar would show the pattern at a glance.
- **Explanatory text boxes.** If a chart needs a paragraph to be read, rename its title, axes and buckets until it doesn't. (The one plain-English intro on a theory tab is the exception.)
- **Copying the golden layout:** the same tiles, bucket chart and matrix on every tab.
- **Tile walls:** eight numbers with no comparison, so nobody knows whether they are good.
- **Cloned tabs** that differ only in a milestone name.
- **Averages of durations,** and shares without a denominator.
- **Measures nobody can act on.** "Total events" rarely changes a decision.
- **Building without a brief:** if you can't name the decision a widget serves, drop it.
