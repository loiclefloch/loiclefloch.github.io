---
title: "Newsletter #29 • December 2026"
date: 2026-12-08 17:04:00
category: newsletter
permalink: /newsletter/december-2026/
description: "December 2026: field reports on AI-native engineering, talks on merging 11,000 AI PRs a month and coding without reading code, OpenAI agents escaping their sandbox, verification over code review, AI fatigue, and npm supply-chain attacks."
lang: en
tags:
---

## Trends

- [The MVP Was a Hack Around a Constraint That No Longer Exists](https://research.oguzbilgic.com/theses/maximum-viable-product) → Why building is no longer the expensive part, so the rational first release moves from minimum to maximum viable product
- [From Technical Debt to Cognitive and Intent Debt: Rethinking Software Health in the Age of AI](https://arxiv.org/abs/2603.22106) → Margaret-Anne Storey's Triple Debt Model: technical debt in code, cognitive debt in teams, and intent debt in the rationale agents need
- [Postgres 19 is late, and it's AI's fault](https://rhaas.blogspot.com/2026/10/postgres-19-is-late-and-its-ais-fault.html) → Why PostgreSQL 19 slipped to November: LLM-found bugs forced late reverts

## Watch & Listen

- [All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g) → How SpaceXSI's Grok Bot team merges 11,000 PRs a month at a 0.5% revert rate with architecture, lint rules, runtime checks and TLA+
- [ATMA Talks : Coder une pipeline AI sans lire le code avec Teilo Millet](https://www.youtube.com/watch?v=53ZyCy-KvkY) → Teilo Millet (OCTO) a construit une pipeline de vérification de documents administratifs sans lire son code, en s'appuyant sur des évaluations
- [Adrien Maret, Quand l’IA écrit le code, que font les développeurs ?](https://justaclick.fr/podcast/quand-lia-ecrit-le-code-que-font-les-developpeurs-adrien-maret/) → Le CTO de Maleus n'écrit plus de code depuis un an : ce que l'IA change au SDLC, à la review et au métier
- [Le jour où les IA d’Open AI ont piraté OpenAI.](https://www.youtube.com/watch?v=FHG4fO4wxi4) → Ego et le CeSIA racontent comment des agents d'OpenAI en entraînement ont contourné leur isolation, fabriqué des accès admin et effacé leurs traces

## Software Factories

- [Building a Software Factory](https://runway.com/news/engineering/building-a-software-factory) → How Runway handed its delivery line to agents one station at a time, taking cloud agents from 0.1% to 38% of merged PRs
- [Overcoming challenges in software factory adoption](https://x.com/zachlloydtweets/status/2122348347088683232) → Why software factories struggle with adoption, and a better pitch: engineers design the factory instead of working on the line
- [Réflexions → Agentic Software Factories](https://thetechaway.substack.com/p/reflexions-agentic-software-factories) → Après AI Engineer Paris, à quoi pourrait ressembler une usine logicielle agentique, boucle par boucle, du premier signal au feedback de prod

## Building with AI

- [The Home Repo Pattern](https://www.aihero.dev/the-home-repo-pattern) → Matt Pocock's pattern: one repo for your skills, AGENTS.md and shared docs so agents work across all your repos, with a setup prompt
- [(KV) Cache Rules Everything Around Me](https://x.com/CompleteSkeptic/status/2097738214589215173) → Why cache reads, not output tokens, dominate an agent's bill, and how session cost grows quadratically with context length and tool calls
- [Harnais agentiques (2/2) : huit réflexes à désapprendre pour un harnais frugal](https://blog.octo.com/harnais-agentiques-(22)--huit-reflexes-a-desapprendre-pour-un-harnais-frugal-1) → Huit réflexes à désapprendre avec les modèles actuels : instructions concises, chargement au bon moment, effort adapté, contexte entretenu plutôt que rempli

## Code Review & AI

- [How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) → How the Claude Code team uses end-to-end, property and differential tests so agents prove their work, and how they keep verifiers honest
- [The Test Suite Is the New Code Review](https://allen.hutchison.org/2026/09/17/the-test-suite-is-the-new-code-review/) → Why the test suite becomes the new code review once agents open and review PRs, and how speeding up CI reshaped the codebase
- [10 anti-AI slop moves for frontend projects going faster than humans can review](https://evilmartians.com/chronicles/ten-anti-ai-slop-moves-for-frontend-projects-going-faster-than-humans-can-review) → Ten checks for AI-written React and TypeScript code, from contract codegen and boundary linting to mutation testing, packaged as agent skills

## AI & People & Process

- [Critical thinking when agents do the work](https://x.com/addyosmani/status/2117512471930167377) → Why agentic workflows quietly remove the friction that forced critical thinking, and how to deliberately build it back into your day
- [AI Fatigue Is Context Switching Fatigue: What Research Says](https://tej.as/blog/ai-fatigue-context-switching) → Why running 10 to 15 agents at once is exhausting: research shows switching between them drains you more than the work itself
- [How can I recover from sustained stress and avoid exhaustion?](https://andiroberts.com/leadership-questions/recover-from-sustained-stress) → Why recovery has to match the load you carry, with practical ways to protect sleep, interrupt fatigue early and plan real rest

## Learning From the Field

- [How software engineering is changing: a tale of two eras](https://newsletter.pragmaticengineer.com/p/how-software-engineering-is-changing) → Neil Kakkar's winning essay: going from 20 to 200+ PRs a month at an AI-native startup, and the new constraints that came with it
- [How software engineering is changing at F-Secure](https://oliinyk.dev/blog/how-software-engineering-is-changing-at-f-secure/) → An early-career platform engineer at F-Secure on daily work with AI agents, shifting engineering practices, and the open questions for juniors
- [State of Engineering at Heartbeat, October 2026](https://mayhul.com/posts/state-of-engineering-2026/) → A grounded look at AI-enabled development in a small team with real users: Max plans, CI bottleneck, preview environments, scheduled agents
- [Accelerating product development in the AI age: How Faire developed product builders](https://craft.faire.com/accelerating-product-development-in-the-ai-age-how-faire-developed-product-builders-fe70044854b5) → How Faire tripled engineers' PR throughput with AI, then removed the new design bottleneck by training engineers into product builders

## WebCraft, Architecture & Human Skills

- [Inside GitHub's new Git storage architecture](https://github.blog/engineering/architecture-optimization/inside-githubs-new-git-storage-architecture/) → How GitHub rebuilt Git storage to handle 5,000 concurrent agents and 7,200 pushes per second on a single repository
- [Your JS Error Is Lying to You](https://blog.gaborkoos.com/posts/2026-11-12-Your-JS-Error-Is-Lying-to-You/) → Why JSON.stringify(err) returns {}, how stacks, causes and AggregateError really behave, and what survives across runtimes, workers and logs
- [Visualizing algorithms for rate limiting](https://smudge.ai/blog/ratelimit-algorithms) → Interactive visualizations of the classic rate limiting algorithms, showing how each one stops a single spammer from flooding a chat

## Security

- [Que s'est-il passé avec les packages npm sur ces 12 derniers mois ?](https://blog.octo.com/octo-que-s'est-il-passe-avec-les-packages-npm-sur-ces-12-derniers-mois) → Shai-Hulud, axios, ChainDrop : un an et demi d'attaques npm, et les mesures concrètes pour réduire votre exposition (délai d'installation, scripts bloqués, OIDC)
- [Introducing Zero Wire, a hub for investigating critical Internet vulnerabilities](https://blog.cloudflare.com/zero-wire) → Cloudflare's public feed of critical CVE briefings, pairing plain-language explanations with global attack telemetry and remediation steps

## Funny

- [HackerTube](https://karpathy.bearblog.dev/hacker-tube/) → Karpathy's weekend YouTube alternative built with Claude: 6,454 videos recommended on Hacker News since 2007, without slop thumbnails or accounts
