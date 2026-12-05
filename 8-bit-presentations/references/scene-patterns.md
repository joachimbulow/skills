# Scene, motion, and visual patterns

## Stable space and limited lifetime

Keep one renderer and stage. Give the currently presented subject a named section root. Retain assembled or related pieces when they provide context; remove a whole section when the story leaves it. Hidden chapters still occupy memory, so use mounting boundaries rather than opacity to control lifetime.

Within a section, retain the subject's components and relationships by default. Establish the whole, then use emphasis, zoom, or an exploded view to focus on a detail. For software architecture, keep nodes and connectors mounted and preserve enough framing to read the topology; an inactive service can remain visible with an explicit inactive state. Reserve component additions and removals for meaningful changes to the system or an assembly story that explicitly introduces parts. Derive those changes from the selected step so direct jumps and backward navigation restore the same composition.

Mount the next section after the outgoing section has exited. The starter uses a 480 ms exit, 1,050 ms entrance, and a 1,200 ms within-section transition. These are reference timings, not requirements for every topic. Keep controls available during them: a new request retargets the springs or replaces the pending section destination, cancelling the previous timer. Reversing to the current section cancels its exit.

Keep reusable geometry in small topic components. Use instancing for repeated spokes, teeth, links, particles, or tiles. A repeating environment should move/recycle a fixed pool of objects rather than allocate endlessly.

## Two kinds of motion

**Presentation motion:** entrances, exits, and changes of subject can squash, stretch, rotate, and overshoot freely. Keep typography readable during them. A damped spring gives a configurable elastic response; heavy and light subjects can settle differently.

**Explanatory motion:** preserve the relationships being taught. Define pivots at joints, align insertion with attachment axes, and derive linked movements from one driver. Splitting an object should reveal meaningful internals, not a random collection of fragments.

`useAssemblyPose` withdraws along a local attachment axis before travelling to an exploded display position. Reversing its scalar progress aligns the part first and inserts it second. Keep the geometry centred and coordinate systems explicit so camera focus and attachment points remain predictable.

The helper keeps its scalar pose ready while a part is unmounted. This preserves its entrance path when its explanation begins without keeping the geometry on the stage.

Springs need stable integration after a slow frame or hidden tab. The supplied helper caps elapsed time and integrates in short substeps. Update objects and transforms through refs; do not set React state on every frame. For coordinated mechanisms, use a shared phase or distance instead of unrelated clocks.

Update a mechanism's driver before dependent frame callbacks. Negative `useFrame` priorities can order these updates without taking over rendering; the pixel pass uses a positive priority because it intentionally owns the render calls.

When going backward, derive the visible state from the requested story step. Keep context items, assembly progress, component visibility, and camera shots coherent without relying on previous clicks.

## Quiet movement during narration

A held explanation can feel alive without losing its composition. The starter shares one ambient clock between a gentle camera drift and a small sway of the stationary subject. It advances during narration, freezes when animation is paused, and smoothly reduces its strength during authored transitions. Reduced motion clears the offsets entirely.

Use slow rhythms rather than jitter: the reference camera orbits by at most about 0.7°, rises/falls by 0.018 world units, and varies zoom by 0.3%, over cycles of roughly 23–33 seconds. The subject sways by less than 0.5° as a single rig. These are initial tuning values in code, not requirements for every topic. Keep connected parts aligned; independent bobbing would obscure their connections. The travelling demonstration uses camera drift without adding subject sway to its rolling motion.

Update the ambient rig before computing world-space content anchors. Project the panels afterward so their leaders stay attached as the view moves, while typography retains its screen size. Verify motion bounds, pause/resume, and reduced motion in a browser; review a held shot for several seconds to judge the impression.

## Camera choreography

Use orthographic views by default for exploded objects and comparisons. Define a small set of authored positions, targets, and world spans in code. Combine a pan, modest orbit, and change of framing when each reveals useful detail; give the camera a stable destination for narration.

Choose the framing from the step's learning point. Establish the whole in an overview, then make a part or connection the subject of a close-up. Pan toward that subject as the view tightens. Use a wider shot only when the explanation needs a comparison, movement across the system, or surrounding context. For a repeated assembly such as wheels, one representative component can explain its detail more clearly than a distant view of all of them.

Choose a destination angle for what it reveals: rise above a cache to expose its memory plates and chip, fly around a database to separate its tiers, or lower toward a queue to read its channel and message ordering. Combine position, target, and zoom changes into a purposeful flight; highlight the focal items and active connections. Keep node positions stable and enough of the architecture in view to orient the reader. Reduced motion jumps to the same informative destination without the flight.

`focusView(focus, offset, span)` in `framing.ts` builds an upright orthographic shot from a meaningful world-space point, a viewing direction/distance, and the desired visible width. It reserves space for the right-hand panel by placing the focal point at 32% of the frame width by default. Its pan scales with the shot's span, keeping close-ups from being pushed offscreen by a fixed world-space offset. Keep the offset's horizontal component nonzero for an upright shot. Adjust the framing for the actual geometry and content instead of treating this helper as automatic shot selection.

Choose enough zoom for bearing surfaces, spokes, teeth, rails, layers, or other relevant detail to be recognisable. Crop unrelated context when helpful, and retain the attachment point or neighbouring part that makes the explanation understandable. Review each settled shot and its transition; large camera moves must still leave the important insertion or connection visible.

Keep the relevant connection visible as the part moves. Avoid flying through the model or crossing a joint with a panel. Cutaways, exploded views, and inside views should retain enough of the outside to orient the audience.

For tracking shots, add the subject's translation to the camera's position and target. Spring the camera's local shot change separately so tracking does not lag behind a moving subject.

## Render the intended look

Use low-poly geometry with actual functional detail: cylinders with visible facets, intentional silhouettes, contrasting fasteners, clear joints, and layered surfaces. Pixel rendering will not rescue ambiguous geometry.

The starter caps the drawing buffer at approximately 960 pixels wide (960 × 540 at 16:9), or native resolution on smaller displays. It upscales with CSS `image-rendering: pixelated` and uses a small ordered-dither screen pass. The scene still runs continuously. Check that parts and their connections are easy to identify in every shot; increasing the pixel effect until the object becomes ambiguous defeats the explanation. Increase resolution when detail disappears, and measure the extra render cost; doubling both buffer dimensions means four times as many pixels. Avoid stacking expensive post-processing by default.

Use a muted dark stage, a warm key light, a cooler rim light, and restrained colour accents as an initial direction. Avoid excessive glow, glossy plastic everywhere, and decorative motion that competes with the explanation. Adapt the palette to the subject and user feedback.

## Floating explanations

Project a meaningful world anchor through the current camera, position an HTML panel nearby, and clamp the panel within the usable slide frame. Preserve font size as the camera zooms. The supplied panel uses a leader line to preserve the relationship when clamping moves it away from its anchor.

Show one main explanation at a time; add small labels only when they help identify the relevant connections. Use a short heading, a few sentences, and an optional compact note. Body text defaults to 18–20 px at desktop presentation sizes. Validate actual content lengths and projector readability with the user.

Maintain enough room for the model and panel in every authored shot. If clamping causes overlap, adjust the camera or anchor in code. Treat panel layout as part of the shot composition.

## Resource and behaviour checks

Visit every step and return to earlier steps. Try repeated navigation input during entrances, camera moves, and section exits: each tap should update the requested destination, the latest request should settle correctly, and no stale transition should replay afterward. Check that pausing ambient animation does not prevent navigation.

Repeat section swaps and compare renderer geometry/texture counts. R3F disposes declaratively owned children on unmount; explicitly dispose manually constructed geometries, textures, materials, and render targets where appropriate. Check the actual ownership before adding disposal to shared resources.

Reduced motion should show complete, stable states with readable content and immediate navigation. Test it through the browser's media preference.
