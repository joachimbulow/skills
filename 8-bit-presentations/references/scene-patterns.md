# Scene, motion, and visual patterns

## Stable space and limited lifetime

Keep one renderer and stage. Give the currently presented subject a named section root. Retain assembled or related pieces when they provide context; remove a whole section when the story leaves it. Hidden chapters still occupy memory, so use mounting boundaries rather than opacity to control lifetime.

Within a section, distinguish a deliberate overview from an individual explanation. A whole-object or exploded overview may show the selected parts together. During a focused step, mount the current part and already assembled context, and leave upcoming parts unmounted. Introduce each part when its explanation begins instead of leaving a collection of waiting pieces around the stage. Derive this visibility from the current story step so direct jumps and backward navigation restore the same clear composition.

Mount the next section after the outgoing section has exited. The starter uses a 480 ms exit, 1,050 ms entrance, and a 1,200 ms within-section transition. These are reference timings, not requirements for every topic. Tune the motion, then keep the navigation lock long enough for it to settle.

Keep reusable geometry in small topic components. Use instancing for repeated spokes, teeth, links, particles, or tiles. A repeating environment should move/recycle a fixed pool of objects rather than allocate endlessly.

## Two kinds of motion

**Presentation motion:** entrances, exits, and changes of subject can squash, stretch, rotate, and overshoot freely. Keep typography readable during them. A damped spring gives a configurable elastic response; heavy and light subjects can settle differently.

**Explanatory motion:** preserve the relationships being taught. Define pivots at joints, align insertion with attachment axes, and derive linked movements from one driver. Splitting an object should reveal meaningful internals, not a random collection of fragments.

`useAssemblyPose` withdraws along a local attachment axis before travelling to an exploded display position. Reversing its scalar progress aligns the part first and inserts it second. Keep the geometry centred and coordinate systems explicit so camera focus and attachment points remain predictable.

The helper keeps its scalar pose ready while a part is unmounted. This preserves its entrance path when its explanation begins without keeping the geometry on the stage.

Springs need stable integration after a slow frame or hidden tab. The supplied helper caps elapsed time and integrates in short substeps. Update objects and transforms through refs; do not set React state on every frame. For coordinated mechanisms, use a shared phase or distance instead of unrelated clocks.

Update a mechanism's driver before dependent frame callbacks. Negative `useFrame` priorities can order these updates without taking over rendering; the pixel pass uses a positive priority because it intentionally owns the render calls.

When going backward, derive the visible state from the requested story step. Keep context items, assembly progress, component visibility, and camera shots coherent without relying on previous clicks.

## Camera choreography

Use orthographic views by default for exploded objects and comparisons. Define a small set of authored positions, targets, and world spans in code. Combine a pan, modest orbit, and change of framing when each reveals useful detail; give the camera a stable destination for narration.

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

Visit every step and return to earlier steps. Try repeated navigation input during a finite transition and verify that it does not queue. Check that pausing ambient animation does not prevent navigation.

Repeat section swaps and compare renderer geometry/texture counts. R3F disposes declaratively owned children on unmount; explicitly dispose manually constructed geometries, textures, materials, and render targets where appropriate. Check the actual ownership before adding disposal to shared resources.

Reduced motion should show complete, stable states with readable content and immediate navigation. Test it through the browser's media preference.
