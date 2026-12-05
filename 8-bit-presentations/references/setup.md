# Project setup and authoring

## Start a new presentation

Copy `assets/starter/` into the chosen project directory, excluding `node_modules/` and `dist/` if working from a development checkout. Then run:

Use a supported Node.js version: 20.19+ or 22.12+ for the bundled Vite 7 setup.

```sh
npm install
npm run dev
```

The starter uses React 19, Three.js, React Three Fiber 9, TypeScript, and Vite. Pixel rendering and springs are included; Drei and a physics engine are not required. Add a dependency only when a concrete feature needs it.

`npm run build` checks TypeScript and produces static HTML, CSS, and JavaScript in `dist/`. Use `npm run preview` to view that build over HTTP. The generated presentation has no server-side application requirement.

## Replace the topic

The extension point is `src/topic/`:

- `content.json`: presentation title, subtitle, basic text and speaker notes keyed by step ID, and an optional editable `outline`. A topic can add a simple component selection list.
- `index.tsx`: exports a `Topic` with `content`, an authored `steps` catalog, and a `Scene` component. Code owns section IDs, camera shots, component states, and narrative logic.
- Additional topic files: custom geometry and mechanism behaviour as needed.

Each story step provides an ID, section, presenter label, camera position/target/world span, and a default world-space content anchor. Match every step ID to its wording in JSON. `span` is the visible horizontal width in world units; the camera rig converts it to zoom for the display size.

The optional `outline` contains ordered chapters with `id`, `title`, and an ordered list of existing step IDs in `steps`. `story.ts` resolves that list against the authored catalog. Reorder or omit IDs to change the visit order/inclusion without editing React; empty chapters, unknown steps, and duplicate visits are rejected. Omit `outline` to use the catalog's original order. Every visit retains its authored state, so review learning and physical prerequisites after changing order.

When the outline has multiple chapters, the starter provides a chapter selector and shows progress marks for the current chapter. Chapter grouping and the runtime mounting section are separate: related beats can share a scene, and one chapter can span several small scenes.

`speakerNotes` is an optional text field for the presenter. It is kept out of the projected content panel. The starter stores notes but does not include a dedicated presenter-notes window.

Set a step's optional `label` in its JSON text entry to edit the short navigation and caption wording. Its `title` controls the explanation heading; the authored step ID stays stable.

Use `focusView` from `@core/presentation/framing` to compose an upright orthographic shot around the relevant detail while reserving space beside it for text. Camera focus, offset, and span stay in code. Use close-ups for individual explanations and wider views for relationships; the helper calculates composition, not the story's choice of subject.

`SceneProps` supplies the current step, whether ambient motion is running, reduced-motion preference, and two mutable vectors:

- `anchor`: update to the relevant part's world position for the floating panel. For moving parts, transform a local point with the group's `localToWorld`.
- `tracking`: camera translation for a travelling subject; keep it zero for a stationary topic. The camera springs its authored offset and adds this translation directly.

Use `@core/parts/...` and `@core/presentation/...` to import shared code from topic modules. The same imports work in a copied starter and the repository's bicycle example.

## Runtime responsibilities

`Presentation.tsx` owns interruptible navigation, mounting the active section, and full-resolution HTML. `motion.ts` supplies spring interpolation and staged attachment motion. `PixelPass.tsx` renders the 3D scene into a small buffer and applies ordered dithering. `Stage.tsx` keeps the shared surroundings alive. `styles.css` styles the HTML layer.

The presentation's ambient rig adds restrained shared sway and camera drift during held steps. Its amplitudes and rhythms live in `Presentation.tsx`; text and basic component selection remain in JSON. Pausing animation freezes the ambient clock, and reduced motion resets its offsets.

Within the same section, changing steps preserves the topic instance and moves it toward its authored state. At a section boundary, the outgoing instance exits and unmounts before the incoming instance mounts. Going back restores the earlier authored state; it does not replay a history of incremental mutations.

Controls: Right/Space/Page Down advance, Left/Page Up go back, F toggles fullscreen, P pauses ongoing animation. Progress marks allow direct step selection. Controls remain available during transitions; each new request replaces the pending destination. Only the first/last-step boundaries disable Previous/Next.

## Work in this skill repository

From the skill root:

```sh
npm install
npm run dev          # bicycle, default Vite port
npm run dev:starter  # topic-independent starter
npm run dev:architecture # software architecture building blocks
npm run build        # type-check and build all three
npm test             # browser checks for all three
```

The bicycle's Vite config reuses the starter and replaces `@topic` with `examples/bicycle/topic`. It adds no bicycle logic to the presentation engine.

The software architecture example uses the same mechanism with `examples/software-architecture/topic`. Its geometry and projected HTML node labels stay inside that topic; see [software-architecture.md](software-architecture.md) for the visual reference and edit map.

Browser checks use installed Chromium where available. Set `PRESENTATION_CHROMIUM_PATH` for a custom browser, or install Playwright Chromium with `npx playwright install chromium`. Add `?debug` to a development URL to expose read-only scene/resource statistics as `window.__presentation`; these are not shown in the presentation UI.
