---
name: 8-bit-presentations
description: Plan and build 8-bit HTML presentations from rough topic notes through an interactive story workshop, visual vocabulary, and storyboard. Use for presenter-controlled Three.js explainers with readable floating content, camera choreography, and animated physical or abstract systems.
---

# 8-bit presentations

Turn rough material into a coherent explanation, then build it as a sequence of animated states. Use the bundled React + React Three Fiber starter for a new project; preserve an existing app's stack when adapting one. For a new topic, begin with the story workshop below. For an already agreed story or a targeted visual fix, continue from the relevant stage without repeating the interview.

## Author the explanation

Accept a free-form brain dump, source material, and desired topics. Extract a working brief rather than requiring the user to complete a form. Identify the audience's starting knowledge, desired learning outcomes, presentation length, and boundaries. Preserve the user's decisions and make unresolved assumptions visible.

Read [references/authoring.md](references/authoring.md) for the workshop, granularity levels, storyboard structure, and review checks. Default to one question at a time, offer a recommended answer with its tradeoff, and resolve the choice that most affects the next decision. If the user prefers short question rounds, bundle two or three closely related choices. Propose chapters, depth, and objects for the user to react to; do not make them design the presentation from a blank page. Reuse supplied answers instead of interviewing them again.

Map concepts and their teaching prerequisites, including what the audience already knows. Give each chapter one assessable takeaway and an explicit depth: intuition, mechanism, or technical trace. For long stories, budget the scope and propose smaller sessions when the requested depth cannot fit. Name previews as previews; mentioning a future topic in an overview does not require explaining it there.

Before modelling an abstract topic, propose a stable visual vocabulary. For each object, explain what it represents, what changes it can show, and what the metaphor could wrongly imply. Discuss the mappings that determine the story with the user. Physical assemblies and abstract systems both need meaningful visible connections, states, and operations; do not force every topic into the bicycle's assembly story.

Create a storyboard of chapters → scenes → beats. Each beat names its learning point, prerequisites, active objects and necessary context, primary visible change, semantic focus, and draft explanation. Prefer one new idea and one teaching change per beat. Deliberate summaries and narration holds are valid; ambient movement does not substitute for an explanatory change.

Show the storyboard and a small representative sequence for correction before extensive modelling. Resolve consequential choices about scope, depth, and representations while changes are cheap. Existing authorization to build remains valid; do not add ceremonial approvals or repeat decisions the user has already made. Keep the brief and storyboard current as the story changes.

Default to landscape 16:9, an orthographic camera, and presenter-controlled navigation. A step runs its authored transition, then holds while the presenter speaks. Mechanisms and restrained ambient animation can continue during that hold. Keep navigation responsive during animation: new input retargets the transition to the latest requested step and cancels stale timers rather than building a playback queue.

After the story is coherent, build a representative scene to establish visual detail, teaching motion, framing, and transitions, then extend it chapter by chapter. Reuse explanatory operations such as reveal, flow, compare, meter, compose, and handshake when their existing implementations fit. New models and bespoke behaviour still require code; a list of operation names is not an implemented component library.

Keep wording, labels, and speaker notes in `content.json`. Its optional `outline` selects and orders existing chapter/step IDs; a topic may also use a simple component selection list. Camera shots, geometry, choreography, and each step's authored state remain in code. Do not invent a JSON scene language. At delivery, provide a clear edit map and distinguish changing the visit order from changing the meaning or prerequisites of a scene.

For project setup and the starter's extension points, read [references/setup.md](references/setup.md).

For a worked planning example spanning Bitcoin, Ethereum, rollups, stablecoins, payments, and agent identity, read [references/blockchain-story.md](references/blockchain-story.md). It illustrates the method, not a prescribed syllabus or an already built blockchain presentation.

For software architecture, consider a stable isometric miniature with recognisable services, clients, caches, databases, and queues, connected by explicit routes and readable state labels. Read [references/software-architecture.md](references/software-architecture.md) for the supplied visual inspiration, the building-block identity, and a working request/state example. Use this when spatial relationships and flows help teach the architecture; preserve the user's requested format for ordinary architecture prose or diagrams.

## Keep the scene alive

Maintain one Canvas and a persistent stage: background, lighting, and shared surroundings. Keep spatial relationships consistent within a section so camera pans, orbits, and zooms reveal an understandable place.

Author camera flights around the story's focal item. Move through 3D space with a deliberate pan, orbit, rise, or zoom to the angle that best exposes the relevant faces, joint, layers, or flow; highlight the active items so the destination is clear. Use wider views to establish the whole or compare relationships, then approach useful detail while preserving spatial context. Keep the architecture readable by default, and return to its wider map when a detail shot would obscure the relationship being taught. Camera movement should reveal information or guide attention, not run an unrelated tour.

Keep the subject's components present by default across steps, especially the nodes and connections of a software architecture. Focus with emphasis, camera zoom, or an exploded view that preserves relationships. Add or remove components when the story teaches an actual topology change, an assembly explicitly introduces new parts, or the presentation changes subjects; do not routinely spawn and remove objects just to focus attention.

When a section finishes, elastically jump its content out, unmount it, then jump the next section's content in. Keep the stage alive throughout. Allow cartoon squash, stretch, overshoot, and rotation during these transitions. This is a visible change of subject and a lifecycle boundary for performance.

Give components meaningful detail and motion. Expose the joints, layers, connections, moving subparts, or flows that explain the topic. A scene of static placeholder boxes with a moving camera is insufficient.

Keep held explanations subtly alive: use a very slow, small camera orbit with slight framing drift, and a restrained sway of stationary presentation objects as one rig. Preserve attachment relationships and readable panel size. Ease this ambient movement down during authored transitions; freeze it when animation is paused, and disable it for reduced motion. Travelling or actively working subjects already have meaningful movement, so tune decorative motion to suit the explanation.

Use scripted, reversible states and damped springs for natural acceleration and settling. When teaching mechanics, respect attachment axes, pivot locations, and linked motion. Use a physics engine when gravity, contacts, or dynamics actually need simulation. Do not describe scripted motion as a physical simulation.

For motion, camera, rendering, and component patterns, read [references/scene-patterns.md](references/scene-patterns.md).

## Separate pixels from prose

Render detailed low-poly geometry through a reduced-resolution buffer, with flat-shaded facets and restrained ordered dithering. The starter defaults to 960 pixels wide (960 × 540 for a 16:9 slide), capped at the display's native resolution. Default to the dark, muted stage; use controlled accents to distinguish parts or flows. Keep silhouettes, joints, and moving subparts recognisable in overview shots as well as close-ups. Raise the resolution when pixelation obscures what is being explained.

Render content panels in HTML at full screen resolution. Anchor them beside the relevant part, face the reader, preserve their screen size through camera changes, and keep them inside the presentation frame. Use clean typography, readable sentence case, comfortable spacing, and strong text contrast. Pixel fonts and dithering should not impair explanations.

## Verify the presentation

Before building, define observable success criteria for both teaching and runtime behaviour. Audit the storyboard for unmet prerequisites, overloaded beats, inconsistent representations, misleading metaphors, and missing teaching changes. Verify technical claims against appropriate sources, especially protocol/version-specific details. Check the whole story in a browser, including forward/backward navigation, input during transitions, final working motion, and floating text at the intended display sizes. Verify that components and connections persist across focus changes, and that any story-specific additions or removals restore correctly after skipping steps or going backward. Watch transitions in motion; still screenshots cannot verify timing or weight.

Measure the active scene and repeat section changes. Unmount inactive topic groups; opacity and `visible={false}` do not release their resources. Use instancing for repeated detail, cap pixel-buffer resolution, and update animation through refs in `useFrame`. Explicitly dispose resources the topic creates outside declarative R3F ownership.

Check reduced motion: explanations and navigation must remain available while springs and ongoing movement are disabled. Report what was tested and any observed limitations. Refine visual taste with the user before turning example-specific choices into generic rules.

## Reference case and reusable items

- [assets/starter](assets/starter) is a runnable, topic-independent presentation with a small shaft-and-gear example.
- [examples/bicycle/topic](examples/bicycle/topic) contains the bicycle story, selected parts, and geometry; copy it over a starter's `src/topic` to try that case.
- [references/bicycle.md](references/bicycle.md) explains what the example demonstrates and its mechanical approximations.
- [examples/software-architecture/topic](examples/software-architecture/topic) contains a six-beat architecture example and a consistent family of detailed client, router, server, cache, database, and queue parts; copy it over a starter's `src/topic` to try it.
- [assets/starter/src/parts](assets/starter/src/parts) contains rods between points, instanced gear teeth, and an animated external-tangent belt/chain loop. Use these when appropriate; add new components only when the topic needs them.
