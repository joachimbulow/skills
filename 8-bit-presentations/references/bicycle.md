# Bicycle reference case

The example is a validation case for the generic presentation patterns. Its five groups and narrative should not become a fixed requirement for other topics.

## Story

1. Show the complete bicycle on a small assembly stand.
2. Explode the selected assemblies while keeping the frame as a spatial reference.
3. Explain and assemble the frame, fork/handlebars, wheels, drivetrain, and saddle in turn. Show only the current part and assembled context; upcoming parts stay unmounted until their turn.
4. Show connected drivetrain motion on the completed bicycle.
5. Elastically exit the workshop content and enter a short tracking ride through a repeating road environment.

`content.json` owns the words and the selected component IDs. Camera framing, detail, mounting, and mechanical choreography are code. The stage and rendering engine contain no bicycle-specific branches.

## Reusable lessons

- Start with a complete, recognisable object before isolating parts.
- Use a 960 × 540 render buffer as the starting point for this landscape example so hubs, spokes, and attachment points remain identifiable.
- Keep waiting assemblies off the stage during individual explanations. For example, the steering step shows the frame and fork/handlebars, with wheels, drivetrain, and saddle absent.
- Tighten framing for each learning point: the steering/head-tube joint, one wheel's hub and spokes, the two sprockets and chain, and the saddle/seatpost connection. The structure step frames the frame's triangles; the overview and ride use wider shots.
- Maintain attachment paths between an exploded display pose and the assembled object.
- Use small moving details to teach: headset rotation, wheel spokes/hubs, turning gears, and moving chain links.
- Derive mechanism motion from a common driver. Here rear wheel angle follows distance travelled, crank angle follows the sprocket ratio, and chain phase follows the front sprocket's rim distance.
- On the assembly stand, the drivetrain turns the rear wheel. On the road, both wheel rotations follow travelled distance.
- Counter-rotate the pedals relative to the crank so their platforms remain level.
- Use a bounded road tile pool for travelling scenery. Keep camera tracking and shadow coverage with the moving subject.
- At a subject change, unmount workshop-only geometry and replace it with the ride group through the same elastic transition.

## Approximations

The model uses presentation-scale proportions, simplified joints, a single gear ratio, and a stylised chain. It is not a CAD model or a physics simulation. The assembly paths represent whole groups; they do not simulate threading, chain installation, spoke tension, or a rider's balance. The final ride demonstrates coordinated rolling and pedalling on a straight road without a rider model.

The reference is meant to be refined with visual feedback. A future cutaway or new topic should add only the specific geometry and motion needed for its explanation.
