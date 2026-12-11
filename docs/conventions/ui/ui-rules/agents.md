# Agents (UI-AGT)

**Load for:** any screen that shows work done by an agent (an `AgentMark`, an `AgentNote`), and every LOS screen (the exception inbox, decisions, policies, the autonomy ladder).

Agents do operational work within the company's policies; people handle what agents hand back ([`opentms-next/docs/architecture/06-agents-and-ai.md`](https://github.com/marinusbrink/opentms-next/blob/main/docs/architecture/06-agents-and-ai.md)). These rules make agent work look the same everywhere: recognisable at a glance, explained in one click, and never hidden. Tokens: [../tokens.md](../tokens.md) §13; UI-TOK-011.

---

### UI-AGT-001 · MUST · A record an agent created or changed carries an `AgentMark`
`AgentMark` is the spark icon in `text-agent`, 14px, with a tooltip "Handled by {agent name} · {time}" and an `aria-label` with the same text. It sits after the record number in grids (an `AgentCell` renderer or the number cell's `agent` prop) and in the reading pane header. It marks the record's latest change; a record a person changed after the agent shows no mark.
- **Check:** grids that list agent-handled records use the library cell, not a custom icon; the mark has an accessible name.
- **Evidence:** D-38; the "Office suite, fresh" sketches.

### UI-AGT-002 · MUST · An agent's change is explained by an `AgentNote`
`AgentNote` shows one agent action: `AgentAvatar` (spark on `bg-agent`), the agent's name and time, one sentence in plain language saying what it did and the policy it stayed inside ("Priced at €1,240.00 from tariff NL groupage 2026. Inside the minimum margin policy."), and two links: **Why** (opens the reasoning trace, UI-AGT-004) and **Change** (opens the editor at that field). It is `rounded-lg border border-agent-border bg-agent-subtle p-3`. The reading pane shows the latest note; the editor's History tab lists all of them.
- **Check:** the sentence comes from the decision record's localized summary, never a raw model output; both links are present.
- **Evidence:** D-38; architecture 06 ("a decision is stored with its reason").

### UI-AGT-003 · MUST · An exception in the inbox reads like a message
The LOS inbox is a list pane. Each item shows, in this order:
1. `AgentAvatar` and the agent's name, and how long ago, right-aligned
2. the question or problem as one line, `font-semibold` while unhandled ("Price is under the customer's floor")
3. the record it is about (number and relation) in `text-muted-foreground`

Items are grouped by day, oldest first within "Needs you". The selected item opens the decision in the reading area (UI-AGT-004). There is no confidence bar and no colour per agent in the list.
- **Check:** the item has exactly these three lines; unhandled items are semibold; no coloured confidence indicator.
- **Evidence:** D-38; the "Office suite, fresh" LOS sketch.

### UI-AGT-004 · MUST · A decision shows the proposal, the reasoning, the choices and the autonomy, in that order
The decision view of an exception (`DecisionView`):
1. **Title:** the problem, as in the inbox. Under it the agent, "proposes · to you", the record, the confidence as a percentage in words ("confidence 64%") and the time.
2. **Explanation:** one or two sentences from the agent, with the policy as a link.
3. **Reasoning trace:** a numbered list of the steps the agent took, label left and outcome right; the step that stopped the agent has its outcome in `text-destructive`.
4. **Choices:** buttons, the agent's own proposal first as the primary (`Button` default), the alternatives as `variant="outline"`, and always a last option "I'll take over". Each button says the outcome with its value ("Approve €612", "Use the floor, €745").
5. **Autonomy:** the `AutonomyLadder` for this agent, process and client, with the current step highlighted and a link **Edit policy**.

The same choices are commands in the command bar pane (UI-ACT rules apply).
- **Check:** the five parts are present in this order; the destructive colour appears only on the stopping step; "I'll take over" is always present.
- **Evidence:** D-38; architecture 06 (policies, the autonomy ladder, decisions with reasons).

### UI-AGT-005 · MUST · The autonomy ladder has four named steps
`AutonomyLadder` shows the steps **Observe · Propose · Act and report · Act alone** as four equal segments with their names under them. Segments up to the current step are `bg-brand`, the rest `bg-border`; the current step's name is `font-semibold`. It is read-only; changing a step happens in the policy screen behind **Edit policy**.
- **Check:** four segments with these names (localized); no inline control to change the step.
- **Evidence:** D-38; architecture 06 ("from propose everything to act alone"). The step names are UI labels; the ladder's model is still PROPOSED there.

### UI-AGT-006 · SHOULD · "Ask the agent" is a side pane about the current decision or record
On LOS screens, and from the app bar's **Agents** button elsewhere, a side `Pane` (300px) lets a person ask about the decision or record in view. It answers questions; it never takes actions: anything that changes data is a button in the decision view or a command. Answers that cite records link to them.
- **Check:** the chat pane has no action buttons inside answers other than links; it is scoped to the record or decision in view.
- **Evidence:** D-38; architecture 06 (in-app chat, PROPOSED AP-02).
