---
name: 8-bit-presentations
description: Build presenter-controlled HTML presentations with pixel-rendered Three.js scenes, readable floating explanations, camera choreography, and animated mechanisms. Use for 8-bit visual explainers and presentations, including exploded views, cutaways, assembly, and working demonstrations.
---

# 8-bit presentations

Build a presentation that explains a topic through a sequence of animated states. Use the bundled React + React Three Fiber starter for a new project; preserve an existing app's stack when adapting one.

## Author the explanation

Identify the audience, relevant objects, and the relationship each step must reveal. Start from the whole when that helps orientation, focus or separate the relevant pieces, explain their connections, then demonstrate the working system. Adapt this pattern to the topic; the bicycle is one reference case.

Default to landscape 16:9, an orthographic camera, and presenter-controlled navigation. A step runs its authored transition, then holds while the presenter speaks. Mechanisms and restrained ambient animation can continue during that hold. Keep transitions short and briefly lock navigation while they run; discard repeated input instead of queuing it.

Keep basic wording and labels in `content.json`. A topic may also use a simple list of component IDs to select what to explain. Keep camera views, choreography, transforms, geometry, and the story implementation in code. Do not invent a JSON scene language or expose an animation configuration system unless requested.

For project setup and the starter's extension points, read [references/setup.md](references/setup.md).

## Keep the scene alive

Maintain one Canvas and a persistent stage: background, lighting, and shared surroundings. Keep spatial relationships consistent within a section so camera pans, orbits, and zooms reveal an understandable place.

Author framing around the point being explained. Use wider views to establish the whole or compare relationships, then pan and zoom into the relevant part, joint, internal structure, or flow. Make that detail large enough to inspect while keeping only the context needed to understand it. Do not reuse a whole-object shot for every explanation; return to a wider view when the story needs it.

For individual explanations, show the active part and already assembled context that helps explain it. Keep upcoming, unattached parts off the stage until their turn; unmount them rather than parking them nearby. A whole-object or exploded overview can deliberately show the relevant parts together to explain their relationships.

When a section finishes, elastically jump its content out, unmount it, then jump the next section's content in. Keep the stage alive throughout. Allow cartoon squash, stretch, overshoot, and rotation during these transitions. This is a visible change of subject and a lifecycle boundary for performance.

Give components meaningful detail and motion. Expose the joints, layers, connections, moving subparts, or flows that explain the topic. A scene of static placeholder boxes with a moving camera is insufficient.

Keep held explanations subtly alive: use a very slow, small camera orbit with slight framing drift, and a restrained sway of stationary presentation objects as one rig. Preserve attachment relationships and readable panel size. Ease this ambient movement down during authored transitions; freeze it when animation is paused, and disable it for reduced motion. Travelling or actively working subjects already have meaningful movement, so tune decorative motion to suit the explanation.

Use scripted, reversible states and damped springs for natural acceleration and settling. When teaching mechanics, respect attachment axes, pivot locations, and linked motion. Use a physics engine when gravity, contacts, or dynamics actually need simulation. Do not describe scripted motion as a physical simulation.

For motion, camera, rendering, and component patterns, read [references/scene-patterns.md](references/scene-patterns.md).

## Separate pixels from prose

Render detailed low-poly geometry through a reduced-resolution buffer, with flat-shaded facets and restrained ordered dithering. The starter defaults to 960 pixels wide (960 × 540 for a 16:9 slide), capped at the display's native resolution. Default to the dark, muted stage; use controlled accents to distinguish parts or flows. Keep silhouettes, joints, and moving subparts recognisable in overview shots as well as close-ups. Raise the resolution when pixelation obscures what is being explained.

Render content panels in HTML at full screen resolution. Anchor them beside the relevant part, face the reader, preserve their screen size through camera changes, and keep them inside the presentation frame. Use clean typography, readable sentence case, comfortable spacing, and strong text contrast. Pixel fonts and dithering should not impair explanations.

## Verify the presentation

Before building, define observable success criteria for this topic. Check the whole story in a browser, including forward/backward navigation, input during transitions, final working motion, and floating text at the intended display sizes. Verify that upcoming parts stay absent during focused explanations, including after skipping steps or going backward. Watch transitions in motion; still screenshots cannot verify timing or weight.

Measure the active scene and repeat section changes. Unmount inactive topic groups; opacity and `visible={false}` do not release their resources. Use instancing for repeated detail, cap pixel-buffer resolution, and update animation through refs in `useFrame`. Explicitly dispose resources the topic creates outside declarative R3F ownership.

Check reduced motion: explanations and navigation must remain available while springs and ongoing movement are disabled. Report what was tested and any observed limitations. Refine visual taste with the user before turning example-specific choices into generic rules.

## Reference case and reusable items

- [assets/starter](assets/starter) is a runnable, topic-independent presentation with a small shaft-and-gear example.
- [examples/bicycle/topic](examples/bicycle/topic) contains the bicycle story, selected parts, and geometry; copy it over a starter's `src/topic` to try that case.
- [references/bicycle.md](references/bicycle.md) explains what the example demonstrates and its mechanical approximations.
- [assets/starter/src/parts](assets/starter/src/parts) contains rods between points, instanced gear teeth, and an animated external-tangent belt/chain loop. Use these when appropriate; add new components only when the topic needs them.
