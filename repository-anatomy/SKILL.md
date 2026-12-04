---
name: repository-anatomy
description: Produce a short, high-level "anatomy" of a repository, project folder, app or component that a colleague who has not seen the code can absorb in a couple of minutes - what it is, an annotated tree, the runtime pieces that matter, the key contract/config file, how it plugs into the surrounding system, and the traps. Use when the user points at a repo, folder, app or component and says "anatomy", "explain this repo/project/app", "how is this put together", "how is this structured", "walk me through this project", or invokes /repository-anatomy. Works for any kind of repo (web app, CLI, library, data pipeline, infra). Not for line-by-line code review or for writing docs files unless asked.
---

# Repository anatomy

Explain how a repo is put together, briefly, from what is actually in it. The reader is a colleague who has not seen the code and wants a mental model in two minutes, not a tour of every file.

## 1. Read before writing

- List the tree (skip `node_modules`, `.git`, build output, caches, lockfiles).
- Read the manifests (`package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, `pom.xml`, `*.csproj`, `Dockerfile`, CI config), the entry points, any contract/config/schema files, and `README`/`CLAUDE.md`/`AGENTS.md`.
- Never describe a file you have not opened. If you infer a role from a name or path only, say "unverified". Say plainly what you did not check (for example "not run", "not deployed", "empty file").
- Pick the one or two files that carry the most meaning (contract, schema, config, main module, entry point). Read those closely; skim the rest.

## 2. Write the anatomy

Offer it inline in the reply. Do not write a file unless the user asks; if they ask for a doc, put it where they say.

Target roughly 40 to 80 lines. No filler, no line-by-line restating of code, no emojis. Prefer concrete names from this repo over generic advice. Tables only for enumerable facts.

Default section order (a default, not a form: drop what does not apply, add what the repo needs, for example "Data flow" for a pipeline, "Commands" for a CLI, "Environments" for infra):

1. **Framing, one line.** What it is in plain words, and what makes it more than the obvious. Example shape: "an ordinary X app that runs inside Y, plus a Z file that says what goes in and out".
2. **Annotated tree** in a code block. Only files and folders that matter, one short comment per line, aligned in a column, saying the role ("the contract with ...", "build output; this is what gets shipped"). Generated, vendored or dependency folders get one line, not a listing.
3. **Pieces that matter at runtime.** 3 to 5 bullets. Name the important function, entry point, route, job or API in bold, say what it does, and give the one non-obvious rule about it (the argument that replaces rather than merges, the call that must happen first, the env var that switches behaviour).
4. **Deep-dive on the most important file.** A table (section, who writes it, what it holds here) when the file has enumerable parts; then bullets on types, required flags, validation, defaults. Skip the table if the file is not structured that way.
5. **How it connects.** How the pieces plug into the surrounding system (other services, platform, deploy target, upstream/downstream repos). Say plainly what is verified and what is not yet.
6. **Notes for later.** The traps: definitions duplicated by hand that must stay in sync, config files that are empty on purpose, silent-failure paths (wrong key means no error, just no data), generated files that must not be edited, ordering requirements.

End with **one line**: the most useful next step (a command to run, a file to read next, a question to settle).

## Template

````
<One-line framing.>

```
repo/
  src/main.ext          <entry point; what starts here>
  src/<important>/      <role>
  config.ext            <the contract / settings>
  dist/                 <build output; what gets shipped>
  node_modules/         <dependencies, ignore>
```

Pieces that matter at runtime
- **`name(args)`**: what it does. Rule: <the one non-obvious thing>.
- **`other`**: ...

`config.ext` in depth
| Section | Written by | Holds here |
|---|---|---|
| ... | ... | ... |
- <types / required / validation notes>

How it connects
- <plug-in point>: verified by <what>. <Other point>: not yet verified.

Notes for later
- <duplicated by hand, keep in sync>
- <empty on purpose>

Next: <one concrete step>.
````

## Checks before sending

- Every file or function named was opened, or is marked unverified.
- The deep-dive covers the file a newcomer would most likely get wrong.
- Traps are specific to this repo, not generic advice.
- Length is in the 40 to 80 line range; cut the least surprising lines first.
