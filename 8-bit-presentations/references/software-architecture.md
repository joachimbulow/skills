# Software architecture as a miniature system

The user's visual reference is [Designed to Scale: stateless](https://designed-to-scale.vercel.app/#/stateless/1). The saved image preserves the intended inspiration without depending on the site staying available:

![Isometric client, load balancer, and servers with routes and cart state](software-architecture.png)

Borrow the composition: an orthographic three-quarter view, distinct objects on matching plinths, routes on a ground plane, and small labels that make identity and state explicit. Adapt it to the presentation's low-poly, pixel-rendered stage with full-resolution HTML labels. The reference's pale palette and rounded illustration treatment are options, not requirements. This is a visual reference, not evidence of how the website implements sessions.

## A consistent building-block identity

Use a shared visual grammar: dark hardware casing, chamfered or layered silhouettes, an accent edge, small fasteners, status lights, and matching low plinths. Give each role a recognisable shape and functional detail:

| Role | Silhouette and detail | Meaning to preserve |
| --- | --- | --- |
| Client | Open laptop with screen, keyboard rows, and trackpad | Sends a request with an identity; it is not a server |
| Load balancer | Compact routing chassis with a branching port motif | Selects a backend; it does not automatically copy session state |
| Application server | Upright rack with drive bays, vents, and indicators | Executes application work; instances can have different local state |
| Cache | A short stack of memory plates with a chip and pins | Accelerates a read; eviction or a miss can require the database |
| Database | Tiered cylindrical body with rims and a controller panel | Holds the durable cart in this example; durability requires a real implementation |
| Queue | Open channel with rails and ordered message tiles | Holds work for later consumption; enqueueing is not completion |

The example uses amber for routing, blue for services, violet for cache, teal for database, and coral for queue. Labels and shapes also identify roles; colour alone must not encode correctness. Keep detail large enough to survive the pixel buffer. Prefer useful bays, ports, stored items, and messages over ornament or glossy effects. Reuse `ArchitecturePart` from the example when these roles fit; add only the parts the next story needs.

Treat positions as a map of relationships, not geographic distance or latency. Keep connectors visible around objects. Show direction with arrowheads and a restrained request/response trace. Explain what a moving marker represents, and avoid implying measured timing, throughput, or a networking protocol. Use a wide shot to establish topology, then tighten around the route or state owner being taught. Preserve node positions across these shots.

Fly to a useful angle for the current role: more of the server's front for its local state, a different side of the database for its tiers, a higher view of the cache chip and plates, and a lower view of the queue's channel. Highlight the focal nodes with brighter plinths and label outlines, and highlight the active route. Keep the complete topology readable in these example shots; deeper close-ups or exploded details are options when the story needs them.

Keep the architecture's nodes and connectors present across beats by default. Focus with route emphasis, state badges, zoom, or an exploded view; inactive infrastructure stays visible with an explicit inactive state. Add or remove nodes only when teaching an actual topology change or changing subjects. Derive active paths and displayed state from the selected beat so backward navigation and direct jumps work. Keep object labels and state badges in HTML, projected from their world anchors, so camera zoom and pixelation do not reduce their readability.

## Runnable example: a cart across two servers

From the skill root, run `npm run dev:architecture`. For a separate project, copy `assets/starter` and replace its `src/topic` with `examples/software-architecture/topic`, then follow [setup.md](setup.md).

![The example's consistent 8-bit architecture building blocks](../examples/software-architecture/preview.png)

The example has six authored states:

1. Establish the complete topology and the role-specific building blocks.
2. Alice's request reaches Server A, which holds a two-item cart locally. The cache, database, and queue remain visible, labelled as unused on this path.
3. A later request reaches Server B, which cannot find A's local cart. This is a deliberately selected route, not a load-balancing algorithm.
4. Change the state-ownership design and emphasise the database route within the full architecture: the database now owns the durable cart. Server B reads it using Alice's cart key. This is an architectural alternative, not an animated data migration.
5. Emphasise Server A and cache while preserving the topology. A reads the same cart through an already populated cache. A miss would fall back to the database; invalidation and population are not simulated.
6. Emphasise Server B's database and queue calls within the same architecture. After a checkout write, B enqueues a follow-up job. The queue contains pending work; no worker or completed delivery is shown.

The moving marker traces an illustrative round trip: amber is the request/work direction and teal is the response/acknowledgement. The later beats trace only the server's calls, while the browser and load balancer remain visible as context. Each selected beat replays one explanation, not real traffic. Pausing freezes it; reduced motion keeps a stationary marker and the complete authored state. Queue tiles show ordering only, not FIFO guarantees for every queue product.

`content.json` owns wording, node labels, status badges, and speaker notes. `index.tsx` owns the persistent topology, active paths, and camera shots. `parts.tsx` owns the visual family; `labels.tsx` projects full-resolution HTML. The topic uses the existing presentation engine without adding an architecture-specific branch.

This sample assumes the same cart identifier reaches each instance. It does not implement authentication, cache coherence, database transactions, load-balancing policy, queue delivery guarantees, or a worker. When those mechanisms are the topic, give them their own visible states rather than relying on this miniature to imply them.
