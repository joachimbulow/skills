# Planning a long blockchain story

This is a candidate planning route based on the user's topic dump, not an approved syllabus, verified protocol tutorial, or built presentation. Choose the audience, duration, outcomes, and depth before committing to its scope. First principles through protocol internals and agent identity may need several sessions.

## Candidate chapter questions

| Area | Chapter takeaway to consider | Detail to negotiate |
| --- | --- | --- |
| Shared money and records | Explain the problem a shared ledger needs to solve | Participants, conflicting spends, replication, and trust assumptions |
| Bitcoin foundations | Explain how ownership and transaction validity are checked | Keys, signatures, UTXOs, and one transaction trace |
| Hashes and commitments | Explain how changes to data affect commitments | Actual bytes/digests, hash links, Merkle roots and inclusion proofs |
| Bitcoin consensus | Explain how valid competing histories are resolved | Header/nonce trials, difficulty target, cumulative work, and confirmation uncertainty |
| Ethereum state | Explain the move to a programmable state transition system | Accounts, state, transactions, EVM execution, and consensus context |
| Gas and contracts | Explain execution budgets and how a contract changes state | Separate gas units from prices; inspect a selected execution and fee example |
| Layer 2 and rollups | Explain where execution happens and how settlement is checked | Batches, commitments, data availability, proofs/challenges, and relevant trust assumptions |
| Stablecoins | Explain the selected token's value mechanism and limitations | Issuer/reserves or another specific design, transfers, redemption, and risks |
| x402 payments | Explain the selected request/payment/retry/settlement flow | Verify the actual protocol version, network, participants, and message fields |
| Agent identity and authority | Distinguish key control, credentials, identity claims, and permission | Wallet signatures, attestations, delegation, and what each proves |

Map prerequisites rather than treating this table as a single dependency chain. A simple ownership/signature explanation may precede transaction internals. Basic hashing can precede proof of work without first explaining every Merkle-tree detail. Stablecoin principles can be introduced independently of an EVM deep dive. A roadmap can name future topics without relying on them as already understood.

Propose one concrete trace per technical chapter. For example: a transaction spending particular outputs, a header trial compared against a numeric target, a contract invocation changing one state field, or an HTTP request that receives a payment requirement and is retried with the selected protocol's proof. Ask which trace serves the intended audience instead of equating technical depth with showing every internal detail.

## Discuss the vocabulary before building it

Possible starting points include labelled record crates, digest stamps, transaction queues, state tables, execution stations, counters, batch containers, request/response packets, and signing agents. Pair each with a literal technical label and a clear limitation.

- A hash stamp represents a digest, not a private-key signature or authenticated identity.
- A linked crate can demonstrate tamper evidence, but it should not imply that stored bytes are physically impossible to rewrite.
- Proof of work compares a numeric hash value with a target. Leading zeroes are a visual cue; valid Bitcoin chain selection uses cumulative work rather than merely counting blocks.
- A fuel meter can introduce gas, but separate units consumed from their price and total fee. Verify the network/version-specific accounting before illustrating calculations.
- A rollup batch is more than compression. Show the commitment, checking mechanism, data availability, and assumptions relevant to the chosen design.
- A reserve vault is appropriate only for the stablecoin mechanism it actually describes. It is not a universal stablecoin model or a guarantee of market price.
- A payment gate can explain a challenge and retry, but show the real selected payment flow and protocol messages rather than inventing network-specific requirements.
- A wallet proves control of a key through a valid signature. Verified identity, credentials, and authorisation need their own representations and explanations.

A growing island/city/district metaphor can provide orientation. Label separate networks explicitly: Bitcoin does not literally turn into Ethereum, and rollup security assumptions are not conveyed by geography alone. Keep shared concepts visually consistent while mounting only the active local scene; a long storyline does not require rendering the entire city at once.

## A useful workshop sequence

Begin with the audience's starting knowledge and an intended end-state: what should they be able to explain about agent payments and identity? Work backward to identify the necessary foundations, then propose chapter outcomes and depth. Discuss the riskiest visual mappings, draft a representative first-principles → mechanism → technical-detail sequence, and review it before extending the story.

Verify protocol-specific teaching material against appropriate primary sources during authoring. Keep the selected version and assumptions in the brief/storyboard so a later update can identify which scenes need revision. This planning example intentionally does not prescribe current x402 headers, fee constants, rollup timings, or claims about a particular identity standard.
