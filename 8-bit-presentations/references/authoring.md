# Story workshop and editable output

## 1. Extract the brief

Accept rough prose, an outline, links, examples, or conflicting notes. Produce a short `brief.md` containing the raw material or its location, audience and starting knowledge, intended outcomes, time budget, format, required topics, exclusions, available sources, and unresolved choices. Distinguish supplied decisions from proposals. The user should be able to dump ideas and react to a useful structure.

Ask the highest-impact unanswered question first, one at a time by default, with a recommendation and why it fits. If the user wants short rounds, ask two or three related questions together rather than a large questionnaire. Resolve dependencies between decisions: audience and outcome determine depth; depth and time determine scope; those determine what needs a visual object. Do not ask every possible question up front or repeat known answers. When the user provides several decisions together, incorporate them together.

Useful questions include who the audience is, what they should be able to explain afterwards, how much time is available, which topics must be included, and which explanations they want to skip. Ask about an actual tradeoff: “For this audience, I recommend tracing one transaction before showing protocol internals; should we do that or begin with the internals?” is more useful than asking them to invent the structure.

## 2. Map concepts, outcomes, and depth

Make a concept map of teaching prerequisites. Mark concepts as already known, introduced here, optional context, or previews. Order explanations so required knowledge is available when used. Separate pedagogical prerequisites from historical chronology and from the actual system's dependencies. Break apparent teaching cycles by introducing a minimal model, then returning for the deeper mechanism.

Propose a chapter table with its takeaway, depth, prerequisite concepts, approximate speaking time, and unresolved choice. A takeaway should be assessable: “explain why modifying an old record changes later commitments” is more useful than “understand blockchain.”

| Depth | What the audience learns | What to show |
| --- | --- | --- |
| 1 — Intuition | Purpose, relationship, and one useful mental model | A simple causal change with a clear result |
| 2 — Mechanism | Components, state, and how the result is produced | A representative operation with inputs, transformations, and outputs |
| 3 — Technical trace | Concrete fields, calculations, rules, and relevant assumptions | One inspectable worked example, with verified technical details |

Depth can vary by chapter. Propose defaults across the chapter table, then discuss exceptions rather than asking an identical question for every chapter. At depth 3, choose the trace that teaches the takeaway; detail is not a requirement to show every field or opcode.

Budget narration, transitions, demonstrations, questions, and recap. A transition lasting a second is not a one-second teaching beat. If the requested scope cannot fit, propose what to reduce, move into optional detail, or split into another session. Keep cross-chapter handoffs explicit: what was learned, what limitation or question remains, and why the next chapter addresses it.

## 3. Jam on the visual vocabulary

Propose a small set of objects and operations before modelling. For each visual object, record a stable ID, the exact concept or entity represented, visible form and label, possible states, and a limitation or likely misinterpretation. Ask the user about mappings that materially affect the explanation. Avoid turning the interview into questions about every colour or small geometric choice.

A concept may need several objects: hashing needs input bytes, a transformation, and a resulting digest. Stable meaning matters more than enforcing one object per concept. Similar-looking objects with different roles need clear labels or distinctions. Reusing a shape is fine; silently reusing it to mean something else is not.

Choose an operation for its explanatory effect:

| Operation | Suitable teaching use |
| --- | --- |
| Reveal / inspect | Show internal fields, layers, or a hidden connection |
| Flow / route | Show something travelling through a process or network |
| Compose / separate | Show how parts form a whole or how a batch is assembled |
| Compare | Contrast alternatives or before/after states |
| Meter / count | Explain a budget, accumulation, threshold, or cost |
| Handshake | Trace requests, challenges, responses, and acknowledgement |
| Expand / transition | Introduce a related area while retaining conceptual orientation |

These are reusable strategies. Check the actual component library before claiming an operation is available. Extend an existing component or write the smallest custom one needed for a real beat. A metaphor should carry a precise explanation; add literal fields and labels where the analogy stops being sufficient.

Keep visual identity across chapters without keeping every object mounted. A long story may feel like a growing world while each scene uses a small local set of objects on the persistent stage. Distinguish separate networks, actors, or contexts through explicit labels and consistent differences.

## 4. Storyboard before extensive modelling

Use `storyboard.yaml` as an editable planning document. Its narrative metadata describes intent; it is not a Three.js configuration or an interpreter for camera paths. Organise it as chapters → scenes → beats:

- A chapter groups an outcome and a depth of explanation.
- A scene groups a coherent local environment and active objects. Its boundaries become runtime mounting sections when appropriate.
- A beat is a presenter-controlled explanation and its authored visible state or transition.

Record each beat's ID, learning point, concepts introduced/required, active objects, necessary context, primary operation and visible change, destination state, semantic focus, draft copy, and speaker notes. Use stable IDs throughout the concept map, vocabulary, storyboard, and rendered topic. The destination state must be reconstructable when revisiting the beat or loading its scene, rather than relying on a history of earlier clicks.

For example, this small draft teaches deterministic hashing before showing a changed input:

```yaml
known_concepts: [input-bytes]
vocabulary:
  message-card:
    represents: input bytes
    form: a card showing literal bytes
  hash-machine:
    represents: the selected hash function
    form: a labelled transformation station
  digest-stamp:
    represents: the resulting digest
    form: a hex label attached to the result
    limitation: a digest is not a signature or proof of identity
chapters:
  - id: hashing
    takeaway: Explain why the same input repeats the digest and a changed input changes it.
    depth: 2
    scenes:
      - id: hash-lab
        beats:
          - id: hash-repeat
            introduces: [deterministic-hashing]
            needs: [input-bytes]
            objects: [message-card, hash-machine, digest-stamp]
            operation: compare
            change: Run the same input twice and compare the resulting digests.
            state: Two results show the same computed digest for identical input bytes.
            focus: the matching result labels
            say: The same bytes passed through the same function produce the same digest.
            speaker_notes: Use computed values; label any truncated display.
          - id: hash-edit
            introduces: []
            needs: [deterministic-hashing]
            objects: [message-card, hash-machine, digest-stamp]
            operation: flow
            change: Edit one input byte, recalculate, and compare the new digest.
            state: The original result and the changed input's result are both available for comparison.
            focus: the changed input and resulting digest
            say: Changing the input changes its digest.
```

Prefer one new learning point and one primary teaching change per beat. Supporting movements may coordinate to show that change. Split independent new ideas into separate beats. Summaries, deliberate pauses, or revisiting an established idea can have no new concepts; identify their purpose instead of adding decorative changes to satisfy a rule.

Show the outline, disputed mappings, and a representative beat sequence for correction while changes are cheap. A useful sample includes an overview, a mechanism, and a detail shot or a transition between contexts. Resolve consequential disagreements before extensive scene work. Proceed from decisions already supplied; review is a collaboration step, not a reason to invent repeated approval gates.

## 5. Audit, build, and iterate

Before building, check:

- Every prerequisite is already known or introduced before it is needed. Previews are explicitly identified.
- Each chapter's takeaway is supported by its beats and fits its depth and time budget.
- Each beat has a clear learning point and an appropriate visible change or deliberate hold.
- Objects keep their meaning across scenes; metaphors do not imply false mechanisms or guarantees.
- The relevant detail can be framed clearly while preserving the subject's components and relationships; additions or removals have a story reason.
- Version-specific claims and worked examples have an appropriate source and declared assumptions.

Build a representative scene first, refine visual detail and motion with the user, then extend the accepted patterns. Long stories should use small active scene sections, shared visual components, and chapter navigation rather than one permanent model of the entire world.

Check the finished story against the brief and storyboard as well as browser behaviour. Update the plan when an implementation choice changes the teaching explanation. Keep a short record of open questions and approximation limits that actually affect the presentation.

## 6. Deliver an edit map

Deliver `brief.md`, `storyboard.yaml`, the runnable presentation, and the relevant source locations. Before building, draft copy can live in the storyboard. After building, `content.json` is authoritative for displayed wording and speaker notes; use step IDs to link the plan to that content rather than maintaining two independent final scripts.

The starter's basic editable contract is:

```json
{
  "title": "A presentation title",
  "subtitle": "A short description",
  "outline": [
    { "id": "foundations", "title": "Foundations", "steps": ["hash-repeat", "hash-edit"] }
  ],
  "steps": {
    "hash-repeat": {
      "eyebrow": "First principles",
      "label": "Same input",
      "title": "The same input, the same result",
      "body": "An explanation of this existing authored step.",
      "speakerNotes": "A prompt or deeper explanation for the presenter."
    }
  }
}
```

This fragment illustrates the fields; a runnable topic needs text and an authored state for every included step. `label` optionally changes the short navigation/caption text. Reorder `outline` entries to reorder chapters. Change their `steps` lists to select and order existing beats. Omit an ID to exclude its visit; keep its text and code if it may be restored later. IDs must exist in the authored catalog and appear only once in an outline. Give a distinct revisit a new beat ID while reusing its concept and visual components.

Editing the outline changes the visit order, not the meaning of a step's authored state. Review prerequisites and assembly/state assumptions after structural edits. A new concept, different mechanism, or new visual requires updating the storyboard and its implementation. Camera shots and animation parameters remain in code. Speaker notes are stored but are not projected on the audience's slide; the starter does not provide a separate presenter-notes window.
