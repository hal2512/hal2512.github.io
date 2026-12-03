## At a glance

| Item | Detail |
|---|---|
| What it is | A personal team of eight AI agent profiles running on my MacBook, plus a local dashboard to watch and direct them |
| Built on | [Hermes Agent](https://hermes-agent.nousresearch.com/docs) from Nous Research, with remote models through my Claude and ChatGPT accounts |
| Custom part | Mission Control: a FastAPI and vanilla JavaScript dashboard with Canvas 2D scenes and live updates over server-sent events |
| My role | Goals, workflows, integrations, design references, revisions and review. The agents did much of the implementation, research, testing and writing |
| Status | Personal project, in use and still changing. Local only, with no public demo |

---

<figure>
<img src="/journey/building-mission-control/pixel-research-lab.webp" alt="Pixel research lab with two active agent cores and scientists at their panels; six cores stay neutral. This is a staged demonstration, not a live staff activity feed." loading="lazy" />
<figcaption>The latest Mission Control lab, using sanitized, staged activity. The visual is a view of agent state, not a separate simulation of AI workers.</figcaption>
</figure>

## Problem

I wanted to see how far I could get with AI agents outside a chat window. That meant agents with real tools, context that survives between sessions, and work I could hand off and then check. Within a week I had more background work than I could follow. Agents ran on a task board, and the only way to know what they were doing was to read terminal output or wait for a notification.

So the project became two things: a working agent setup, and a way to see and control it.

---

## The system

Hermes Agent runs locally and handles orchestration: profiles, memory, skills, tools, scheduling and a task board. The language models do not run on my laptop. Requests go to remote providers through my Anthropic and ChatGPT accounts, with a fallback model configured when one is rate-limited. I did not build Hermes or any of the models. My work is in how the pieces are configured and combined, and in the dashboard.

- **Eight profiles.** A chief of staff, which is the agent I talk to, plus seven specialists: researcher, engineer, designer, career, tutor, secretary and writer. Each has its own role, skills and history, and its own default model for the kind of work it does.
- **Three kinds of memory.** A small built-in store holds persistent facts. Skills hold procedures, so a lesson learned on one task loads the next time a similar task comes up. Honcho adds external recall across past conversations.
- **Connected tools.** Google Workspace through its CLI, an email inbox for the agent, Composio and MCP connectors, each with its own credentials and permissions.
- **Scheduling.** Cron jobs run without me, such as a morning brief and fixed checks that don't need a model at all.
- **A Kanban board with dependencies.** The chief splits work into tasks for specialists. A task can list other tasks as parents and waits until they finish before it starts.

### Mission Control

<figure>
<img src="/journey/building-mission-control/architecture.svg" alt="Architecture diagram. A browser page talks to a FastAPI server bound to 127.0.0.1. The server rebuilds a snapshot every 1.5 seconds and streams it over SSE. It reads the Kanban database, each profile's session database, config files, agent logs and account usage read-only, and sends every write through the hermes kanban CLI, which the gateway dispatcher turns into worker runs." loading="lazy" />
<figcaption>Data flow of the dashboard. The diagram is from November and predates the newer scenes and the ChatGPT usage panel, but the read-only snapshot and CLI-for-writes pattern is unchanged.</figcaption>
</figure>

The dashboard is a FastAPI backend with a plain HTML, CSS and JavaScript frontend. It reads Hermes's own data read-only: the Kanban database, each profile's session database, model settings and log lines. From that it builds a snapshot of what every agent is doing, including state, current tool call, model and whether it fell back. A background thread rebuilds the snapshot every 1.5 seconds and pushes it to the browser over server-sent events when something has changed.

Every change, such as creating a task, answering a blocked agent or reassigning work, goes through the `hermes kanban` CLI as a subprocess with an argument list and no shell. The dashboard never writes to Hermes's databases directly, and it only listens on localhost.

On top of the cards and board there are animated views: a pixel office where agents walk to their desks when they work, and in the newest mode a research lab where each agent has a pod whose core lights up in its identity color. These are drawn with Canvas 2D and driven by the same snapshot. The animation is decoration. The state shown comes from the data.

---

## My contribution

I want to be precise here, because "I built an agent system" can mean a lot of things.

I chose what to build and in what order, which accounts and tools to connect, and how work should flow between agents. I answered the scoping questions behind each brief, supplied the visual references (a pixel office, a dashboard video, a particle-core design), asked for revisions when something looked wrong or overclaimed, and reviewed the results. Account and permission decisions stayed with me. The lab scenes adapt the Holographic Research Lab and Pixel Research Lab HTML references I supplied; the starting scene designs are not original artwork by the agents.

The agents wrote most of the code, ran most of the commands, did the source research, wrote and ran the tests, and drafted the build log. The engineer, designer and researcher profiles built the first version of the dashboard together.

---

## A representative workflow

The first dashboard build shows how the system is meant to work. I described what I wanted and answered five scoping questions from the chief. The chief wrote one shared brief and filed three tasks. The researcher mapped each feature to a data source and checked licenses. The designer produced the look and the characters in code, with no paid image generation. The engineer's task listed both as parents, so it waited on the board and started by itself once they finished.

When workers report done, that is a claim. The chief, and then I, checked the result in a real browser. Several bugs only showed up at that stage, including a usage meter showing 100% when the real figure was 1%, and a stale cached stylesheet in a tab I already had open.

---

## Evidence

- The most recent test run passed 78 Node tests and 72 pytest tests. The pytest suite runs the Node suite as one nested test, so the totals overlap.
- A live end-to-end check gave a real worker a trivial task and watched it go from working to done on the dashboard within about 40 seconds.
- The fallback indicator got a real test when Claude hit a rate limit during parallel work, and the dashboard logged each switch to the fallback model.
- Browser checks in Chrome covered desktop and mobile emulation, saved settings, reduced motion, and state changes passed into the animated scenes using labeled client-side fixtures.

---

## Constraints and lessons

- It runs on my laptop. If the Mac sleeps or the gateway isn't running, nothing moves.
- The dashboard is localhost only. Phone access, HTTPS and a hosted version don't exist yet, and it hasn't been tested in Safari or on a real iPhone.
- Remote models and connected services receive data, so running locally is not the same as private.
- Honcho recall works, but I haven't confirmed that desktop and phone conversations map to the same identity.

The main lesson is about evidence. An agent finishing a task, a test passing in a fresh browser, and an animation moving are three different claims, and none of them alone shows the thing I asked for works. I now put the acceptance checks in the brief before work is split up, and I keep decorative motion clearly separate from real state.

---

## Build log

The full story, including what broke along the way, is in my [AI agent journey series](/journey/my-ai-agent-journey). The dashboard has its own part: [Building Mission Control](/journey/building-mission-control).

---

## Stack

`Hermes Agent` · `Python` · `FastAPI` · `Server-Sent Events` · `JavaScript` · `Canvas 2D` · `SQLite (read-only)` · `Node test runner` · `pytest` · `Honcho` · `MCP`
