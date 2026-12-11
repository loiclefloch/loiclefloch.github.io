---
title: "The bottleneck keeps moving: a year of building software with AI agents"
date: 2026-12-11 19:00:00
permalink: /the-bottleneck-keeps-moving/
category: Post mortem
description: "Refactoring a legacy project with AI, rewriting it from scratch, then running a software factory: every time AI removed a bottleneck, another one appeared right behind it."
lang: en
toc_depth: 1
tags: [ai, agents, legacy, spec-driven-development, software-factory]
---

## Part 1: Refactoring a legacy project with AI

In 2024, I was working at [Octo Technology](https://octo.com/), an IT consulting firm. My mission was to clean up a legacy React project. 
The code had been written by different people who had a background in Python and data, not in React. The codebase used a lot of React anti-patterns and was full of beginner mistakes, which was to be expected.
It took four months to refactor this codebase: clean up the dependencies (4 different libraries to handle dates…), abstract some duplicated code (the same ~150 lines everywhere to display a toast message) and improve its architecture.
While it was not really complicated to do, it was a lot of work, and some parts were a bit boring: abstracting those duplicated lines was pure grunt work.

Fast forward a year: August 2025. I was using AI like a lot of people at the time, talking to it through a chatbot. The refactor had long been finished and I was working on adding features and helping on the backend. The AI chat helped me understand some concepts and answered my questions faster than digging through Stack Overflow (well, faster than finding _the_ Stack Overflow question with my exact problem… and no answer).
Even then, AI helped me a lot, although I was only scratching the surface of what it could do.

This article tells what happened next, in three parts: refactoring a legacy project with AI, rewriting it from scratch, then running a software factory at my own startup. One thing kept happening along the way: every time AI removed a bottleneck, another one appeared right behind it. First writing the code, then reviewing it, then knowing what to build.

![The bottleneck keeps moving](/images/the-bottleneck-keeps-moving/bottleneck-shift-light.svg#light) ![The bottleneck keeps moving](/images/the-bottleneck-keeps-moving/bottleneck-shift-dark.svg#dark)

### A legacy project nobody understood

I then switched to an R&D project with my coworker Simon Belbeoch, exploring how we could use AI to tackle legacy projects.
The project was a Python/Django MVC project with HTML templates, started almost ten years ago. 
A succession of interns had worked on it over the years, with barely any code review and no other developer to help them.

The Python code was untyped (no type hints). Python lets you do the same thing in many different ways. Each developer had their own way of writing Python code. You end up with a big ball of mud.

This wasn't the interns' fault at all; I think they did the best they could. And I can only imagine how complicated it was for them to work on this codebase.

The project was a mess. Understanding any feature meant headaches and days of careful reading. Nobody knew how it worked: no docs, no tests. We were unable to tell a feature from a bug. Or even understand what some features were doing.

There was no real security either: a "guest" account had admin rights, and there was no object-level authorization at all (Broken Object Level Authorization is #1 in the [OWASP Top 10 API Security Risks](https://api-security.owasp.org/editions/2023/en/0x11-t10/)). In fact, it ticked every box of the top 10.

The work ahead of us was immense. Before AI, we would have recommended starting from scratch: doing proper product work, listing the features and requirements, etc. This is how things were done before the AI era.

But the whole point of the experiment was to see whether a team of two senior developers could tackle a legacy project with AI, instead of falling back on the usual answer, which was "let's rewrite it".

The first step was to better understand the project. We started by retro-documenting it: its architecture, dependencies, modules, features, endpoints, interdependencies and business rules.
We generated all of it with AI, as Markdown we could share with stakeholders, with a nice UI on top to navigate it easily.

It helped us to better understand the business domain. It was an application intended to replace a manually handled spreadsheet that managed the planning of the 24/7 three-shift rota for one of the customer's units. 
We began to see which parts of the project were dead, which dependencies were unused or outdated (some versions were ten years old, never updated, with a lot of security issues). 
There were a lot of unwritten rules, only known by the people handling the spreadsheet.
The application was made specifically by and for a single team, with its own specificities and way of handling the planning. 
The people using the tool were not available to help us really understand how it worked, and the only demo we got barely scratched the surface.

We didn't have access to the git history, only to the raw source files. Otherwise, we could have used an agent to get a big picture of the project from the git history (for example with [Rob Zolkos's story prompt](https://www.zolkos.com/2025/12/02/the-making-of-fizzy-told-by-git.html)).

The documentation is an important starting point when trying to understand a project. Generating it worked really well. It even pointed out potential bugs, inconsistencies and dead code.

The first goal of the mission was to clean up the project, upgrade the dependencies, fix security issues and end up with a codebase that was understandable. 
Although the project had been in use for years, it was only deployed on a development server, and top management didn't even know it existed. It was textbook shadow IT.
Our end goal was to put it into production as fast as possible.

It looked a lot like what I'd done on the React project, but on a much bigger scale, with the backend on top.

### Clean up before refactoring

We began with a first cleanup phase: remove unused dependencies, dead code and unused features.
There was a lot to clean up before we could even start refactoring. The goal was to reduce the context for the model (less code, less context) and the scope of the refactor. We didn't want the model to be confused by code that should not exist anymore. It could spot a dependency, assume we were using it, and build its whole reasoning on that false assumption.
For example, there were more than 30 dependencies listed while fewer than ten were really used. One of them was a chart library: the model assumed we were computing statistics, but the library was unused. There wasn't a single chart in the UI.

We generated the documentation and it worked well. It allowed us to clean up a lot of things. But could we use AI to refactor the code itself?
First, we had to make sure we were not breaking anything when refactoring. We needed to add enough test coverage to be confident our changes didn't alter the behavior.
But the code was spaghetti code. There was no dependency injection, the code was calling the database from anywhere, everything was tightly coupled: each piece of code pulled in its own dependencies directly. 
It would have been very hard to add integration or unit tests: we would have had to refactor code just to make it testable, at the risk of breaking it in the process. A chicken-and-egg problem.
So we treated the existing code as a black box: we couldn't understand what it did, but we could observe what went into the API and what came out.

We started with a single API endpoint from a small feature. We needed to test whether this cycle could work, and how to make it work.
For each step we started by creating a simple instruction, running it and reviewing the result. At first the results were encouraging but not good enough. We had to improve the instructions. This is a feedback loop: run the agent with the instructions, review the results, discuss with it what was wrong with the result and how we could improve the instructions. Basically, we were creating what we now call skills, with instructions specific to this project.
With each endpoint, we were able to improve those skills until we no longer needed to modify them.

### Golden tests: wrapping the black box

We decided to start by creating golden tests, a form of what Michael Feathers calls characterization tests. A golden test compares the current output of a system (a JSON endpoint response, for example) with a previously validated and recorded reference. It lets you refactor an application safely by wrapping the original behavior in a test layer before changing anything.

Here is what one looks like, simplified:

```python
def test_weekly_schedule_with_night_shift(client, db):
    team = create_team(db, shifts=["morning", "afternoon", "night"])
    create_assignment(db, team, day="2025-03-03", shift="night")

    response = client.get("/api/schedule?week=2025-W10")

    # First run: records the response. Next runs: fail on any difference.
    assert_matches_golden(response.json(), "schedule_week_night_shift.json")
```

The refactor cycle for the whole application was:
![The refactor loop](/images/the-bottleneck-keeps-moving/refactor-loop-light.svg#light) ![The refactor loop](/images/the-bottleneck-keeps-moving/refactor-loop-dark.svg#dark)
Document behavior → review → generate characterization tests documentation → review → generate tests → review code & golden outputs → refactor behind the tests → review the new code.

We asked the agent to generate the documentation of this specific endpoint: what it did, and every business rule it could find.
While we, as humans, had a hard time figuring it out by looking at the code (it would take days and a lot of headaches), the agent was able to do it in a matter of minutes.
Once we were confident enough that the documentation for the endpoint was good, we asked the agent to list all the tests we should create in order to get really good code coverage and handle all the use cases of the endpoint.
Then, we asked it to generate the golden tests. For each test: create the required data in the database, call the endpoint with the required parameters and save the output to a golden JSON file.
We also fed the code coverage back to the agent to discover missing cases. This test harness became more trustworthy than attempting to understand every line of spaghetti code (which was impossible).

Once we had the tests, we could ask the agent to refactor the code. If the output didn't match the golden file, we had broken something. 
Between each step we carefully reviewed what the agent produced: documentation, tests, and resulting JSON. It was really important because the agent could mess up the tests it wrote. One example: it was creating test data for 2024 but requesting the schedule for 2025. So the output was empty, and the test happily passed anyway: a completely empty golden file.

It took two weeks of hard work to reach the point where the instructions were good enough to be used across the whole project. While it worked really well, each endpoint and feature being refactored one by one, we had some difficulties.

The main one was the model itself: GPT-5 failed at many of the tasks we gave it. At one point I almost gave up: after two days, we still didn't have a single correct regression test suite. We switched to Claude, which appeared to be better at the time. It did the job. Nowadays we no longer have this kind of problem, the new models being much more powerful. But at that time we could see some limitations.
It worked really well for documentation but struggled with integration tests, maybe because there was too much context to handle. Each generated integration test had the same problems at first: it was creating entities in the database with the wrong data or even the wrong property names, confusing data types, messing up dates. 

### Review fatigue and lessons learned

Part of the experiment on this project was that we were forbidden to code by hand: only the agent could do it. The goal was to understand how powerful AI was for developers.
We did a lot of reviews of what the agent was doing, to improve the skills and make sure the refactor was going well. Reviewing the documentation, the integration tests, and the refactored code took a lot of time. 
The agent could do the refactor step in a matter of minutes. It was nice to see this old code being turned into something readable and understandable. But right after that, we needed to start our refactor loop again (documentation, testing, etc.), which could take days for a feature. We were reviewing for hours and hours to reach the point where we were confident enough to run the refactor, which was done in minutes. And then we just had to start again with a new feature. It started to feel like a hellish loop for our brains.

We started experiencing what you could call review fatigue. 
Simon and I worked remotely, on video calls all day, reviewing together what the agent was doing at each step. It took us some time to acknowledge this fatigue and take appropriate measures, such as shorter days and more frequent, longer breaks.

We also started discussing a four-day week. AI made us much more productive but also far more tired, so it seemed the productivity gain was high enough to work a little less and recover.

Here are some other lessons learned from the legacy codebase.
We discovered that context management was key, and that the same model behaves very differently depending on the tool it runs in (IDE plugin, CLI agent…).

We learned not to hesitate to discard generated code. Code production being cheap, we could throw it away and restart the task from scratch. Something we never did without AI.

A model could be misled by existing code (e.g., a poorly named variable like "user" instead of "user_has_permission"). Nowadays, models are much more powerful and no longer make those mistakes.

Regarding testing: the agent wanted to test what the business logic *should* be (according to the stakeholder), rather than the *current* behavior. However, our goal was to perform black-box testing based on the existing behavior, without altering it. Because we didn't know what was a bug and what was a feature. How is it *supposed* to work? How is it currently being used, or is it even being used at all?
This led to the need for a more agile way of working: everything moves faster, requiring rapid validation from the business side (relevant for the refactoring process).

By the end of this refactor, writing code was no longer what slowed us down. Reviewing it was. That bottleneck followed us into the next project.

## Part 2: Reborn, rewriting a legacy project from scratch with AI

### When clean code is not enough

It took us three months to finish the project. From September to December 2025, we cleaned up the whole application: it was secure and ready to be released into production. The code was clean and readable, the dependencies were updated, and we had even fixed some bugs and shipped a few evolutions.
The client was very happy with what had been done. So they started requesting changes that were architecturally hard to fit into the codebase.
The project had been designed for a single, very specific team. Now it needed to support many teams, each one with its own specificities. We had three options.

**1. Keep reworking the legacy code.** The codebase was now understandable, but two things were still off-limits: the database schema, very complex to change, and the API responses the frontend depended on. Both were poorly designed, and adding team management on top of them was risky. It was also a product problem: the team managers had never really talked to each other about how they handled their own spreadsheets, and they were not available to do it. We would have had to handle each team's specificities, or make them all work the same way.

**2. One instance per team.** Pragmatically acknowledge that we didn't have time to do everything: add some configuration for each team in the code, and deploy one instance of the project per team. Not ideal, but given the state of the application we didn't have many options, and we could improve it as we went.

**3. Start from scratch.** A six-month project with a product owner, a development team and a lot of workshops. The best option on paper, and far too expensive.

We went with option 2.

### Back to the rewrite

Very quickly, the company's architects told us that multiple instances were out of the question. They weren't even keen on multiple database schemas. That left us with option 1: making the legacy work with the new requirements.

We hit a brick wall. The stack, although we had updated it, was dated: untyped Python with Django, in which we weren't exactly experts. The database and API schemas were still in the way. And nobody really knew what had to change to please each team: we could spend days modifying a feature to make it work for two teams before being asked to change it again for a third one, or for the first teams, who had forgotten some of their requirements. It was a really slow and painful process.

That's when we remembered we had originally recommended a greenfield rewrite. Everyone agreed it was the best option, but too expensive. And AI had changed so much in the past few months that maybe it was time to try again. Around that time, Clarice Bascou took over from Simon on the project.

### Spec-driven development and BMAD

Spec-driven development was just emerging. It flips the usual order: instead of prompting the agent for code and fixing whatever comes out, you first write a detailed specification with it: the requirements, then the architecture, then the tasks. That spec becomes the source of truth the agents implement against, and you review decisions in the spec instead of discovering them in the code. It is the opposite of vibe coding, a term coined by Andrej Karpathy in early 2025: prompting an AI and accepting whatever code it produces without really reading it, as long as it seems to work.

I had tried two of these tools on small personal projects: [GitHub's Spec Kit](https://github.com/github/spec-kit), which came out in September 2025, and the [BMAD](https://github.com/bmad-code-org/BMAD-METHOD) Method ("Breakthrough Method for Agile AI-Driven Development"), an open-source framework that orchestrates specialized AI agents (analyst, product manager, architect, scrum master, developer, QA) through an agile-like workflow. Both surprised me: they gave me working software I would never have taken the time to build, for small problems that would never have been worth the investment before.

If it worked for those, what about this kind of Excel-like project? We discussed it with the client. They were keen to let us test it for three days: we would try to rebuild the application from scratch and see what we could achieve. It took a little over five days instead of three, but the result was truly amazing.

We chose BMAD. It is a big machine, overkill for a lot of projects, but in our case the agents it made available were really useful.
BMAD starts with a brainstorming phase for new projects. Ours already existed, so we skipped straight to the Product Requirements Document (PRD). BMAD normally has one PRD per product, with features broken down into epics and stories.
We had all the specifications we needed: the documentation we had built during the refactor, the tests, the now-readable code, and the new requirements we'd gathered here and there. We fed all of that to the agent. Without knowing it, we had spent three months writing the specs of the rewrite. We also made sure it wouldn't lean too heavily on the legacy data structures, which we knew were poor: starting over on the exact same schema would have defeated the purpose.

Beyond simple Q&A, BMAD offers elicitation techniques to challenge the specs, for example:
- A pre-mortem: "Two years from now, the project has failed. What does the post-mortem say?"
- Party Mode: put all the personas in the same room and let them debate.
- Red Team vs Blue Team, where one agent attacks the plan and another defends it.

We talked with the agents for two days. In the end, we had the PRD: what to build, including user journeys designed with the UX agent. It was a huge Markdown file, the equivalent of a 50-page Word document, which no one bothered to proofread because it was too long.

The agents asked interesting questions, but we lacked the industry knowledge to answer them properly, so we went with our best guess. That was our first shortcut: the business side wasn't really involved since it was initially a three-day experimentation.

Then came the architect agent. It takes the PRD and asks more technical questions: which technologies, which architecture, and so on. It comes with pre-built skills, Markdown files that specify how to do things: how to run tests, how to build an API, etc. They felt a bit light compared to the quality standards we were used to at Octo. We took a second shortcut by telling it to do things the way it usually does, with a clean architecture on top.
We also switched stacks: BMAD was heavily geared towards TypeScript, Node.js and React, which suited us since we knew them and the client already used them. So we moved away from Python.

After those two days, we were ready.

### The development loop: 80% done in a week

Then began a new loop: the development.
- a "Product Owner" agent creates a sprint plan with epics and user stories. Each story is a Markdown file.
- a "Developer" agent takes each user story and implements it
- a "Reviewer" agent reviews each user story after it has been implemented
- an agent runs a retrospective once the epic is done.

Like a real agile product team would work.

We used Opus 4.5, then the best model available, without trying to optimize context or cost: tokens came to €6–7k for the week. The recommended way is to keep the best model for the specs, use a cheaper one for the development, and start a fresh session for each story. Since we'd already overrun the original three-day deadline, we ended up just telling it "Go ahead, keep going" in a loop, without resetting the context between stories.

Without AI, we had planned a six-month project and 400k euros, maybe more, with a team of five or six people: a Product Owner, a steering committee, developers.
With AI, we managed to do it with two developers: Clarice and me. We didn't even have a Product Owner: we handled this part ourselves. Clarice had a UI/UX background before becoming a developer, which was great for managing the workshops, discussing things with the business and gathering requirements.

| | Planned rewrite, before AI | What we did |
| --- | --- | --- |
| Team | 5 to 6 people: Product Owner, steering committee, developers | 2 developers |
| Duration | 6 months | 1 week to generate 80% of it, 3 months to production |
| Cost | €400k, maybe more | 2 developers × 3 months, + €6–7k of tokens for the initial generation |
| Starting point | A blank page and a lot of workshops | 3 months of refactoring that left us docs, tests and readable code |

To be honest, we didn't expect it to work well enough for us to take it over. Our mindset was: "We know we're heading for a wall with the legacy code anyway. Let's try it, it's a gamble." I thought it might work, but certainly not to the point where, after the experiment, we could recommend abandoning the legacy code and going all in on what we called "Reborn".

The agents didn't do everything perfectly, but they gave us a working base where 80% of the work was done in a week. The remaining 20% was ours to redo. We expected cleaner code, a cleaner architecture and better tests, especially where we had taken shortcuts: we went through a whole phase of thoroughly rewriting our use cases and redoing our integration tests. Some of the dependencies the agents had added were already outdated. We had essentially generated a brand-new legacy system in a week. But it was usable, it made a really good impression, and we kept developing new features while we cleaned it up.

The UX and UI were impressive, and the features were mostly working. The agents also added features that were neither in the old tool nor in the new specs, simply because nobody had thought of them. Some ended up being key parts of the system; others we removed or disabled until we had time to look into them.

Going back over things wasn't a problem: with AI, redoing something is cheap, and with well-structured code you can throw a part away without touching the rest. We rebuilt one feature five or six times. Each workshop taught us something new about the business, so we'd redo the feature in 20 minutes and show it at the next session. It made things very concrete for them.

None of this works without a tight feedback loop, which means business users have to be very close to you if you want to move fast. If you generate something in five minutes but it takes you a month to get someone to validate that you've done it correctly, it's pointless. We had to tackle this bottleneck. When refactoring the legacy project, they hadn't really been involved. But with this Reborn project, the business users started to be really invested in the testing.

We are talking about people who manage their Excel spreadsheets and have all the business rules in their heads. You have to get them out of their heads, which isn't easy. We did quite a few workshops, and from one time to the next, they were like, "Ah, I've thought about it again, we forgot to talk about this." You move forward like that, in cycles. It's agile, really, just with a much shorter feedback loop.

Meanwhile, the agent kept working on features and bug fixes. Before a workshop, we'd start it on a task. During the workshop, we'd gather requirements with the business experts. By the end, we could show them something and kick off a new prompt based on what we'd just learned.

It created real enthusiasm on their side: they were happy that their feedback was being taken into account in a matter of hours. But it meant a lot of back-and-forth on top of their day jobs, a real mental load for them too. And short feedback loops only work if the right people are available: I was very lucky to work with Clarice, who would sometimes call them four or five times a day to better understand some parts of their job.

Within three months, we had the project in production, and working.

A two-person team with the right AI tools can do more than a full team could before. We could now take the time with the business users to understand what to build: the agents can handle the code while we take care of the product.

### After the generation: investing in the harness

After the initial generation, BMAD felt like overkill for bug fixes and small feature updates. We experimented with other spec-driven methods such as [liza](https://github.com/liza-mas/liza) and [superpowers](https://github.com/obra/superpowers), but most of the time we ended up just using our coding agent's built-in plan/build modes.

Looking back, this project changed how I think about the cost of software. Things we never did as developers because they cost too much are now a commodity.

Code is disposable: if a feature is not right, we redo it. If we need a thousand integration tests, we can have them. If we want to run mutation testing, we can.
We can also refactor code much more easily. The generated app code was not following all the good practices and the architecture we asked for. But the agent could refactor it very easily within hours.

Since it started as a POC, we needed to move fast, so we took some shortcuts: we didn't review all the specs, epics and stories, and we didn't review the generated code closely enough. That trade-off paid off: we had a working project in a week, and we kept refactoring and improving it over the following months, once everyone was on board and we had proven Reborn was the way to go. 
Looking back, though, once the POC had proven the approach, we should have thrown it away and started again from scratch. We could have taken our time with the architecture and the first few features, corrected course early instead of waiting for the whole project to be generated, and saved ourselves a lot of back-and-forth on the features.

With so much generated code, we couldn't keep up with reviewing it all, and we didn't want to slip back into review fatigue.
And what is the point of all this review when you can remove the feature and redo it in two days? LLMs were improving fast, and we trusted them more.
So we stopped doing line-by-line code reviews. We worked on multiple safeguards to be sure the quality was still there.

The first was making sure our agent had the best possible skills and instructions, which we refined over time.
The second was using a typed language: TypeScript. We configured our linters to be as strict as possible. Rules we had never enabled for humans because they were too restrictive now made a lot of sense to keep the agent in check. We also added architecture lint rules and even architecture tests. 

This is where craftsmanship pays off even more with AI: tests, clean architecture and clean code make the agent's job much easier than spaghetti code does.
It helps with the context, which is the real bottleneck: having a simple use-case file is much easier to understand and modify than six service files calling each other, each with dozens of methods unrelated to the current use case.
Good tests let you understand what the code does and pinpoint problems much faster than re-reading all of it.

Asking the agent to always start by adding a test that reproduces the bug before fixing it made us much more confident in its changes.
We review the tests rather than the code: they are proof that the code does exactly what we want.
We generate a lot of Markdown files for the agent, one per feature, but they go stale fast. Our tests are becoming our main source of truth, an executable documentation that is always up to date.

Keeping those Markdown files up to date is something we're still figuring out. Following the principles of Living Documentation (Cyrille Martraire, Addison-Wesley, 2019) could help.

Practices that used to be too costly or too restrictive for human teams, like strict lint rules, exhaustive tests and architecture tests, are exactly what agents thrive on. So we could go all in on our harness.

Review was no longer our bottleneck: the harness had taken most of it. The new one sat upstream: understanding what the business needed, fast enough to keep the agents busy.

Three months later, Reborn was running smoothly in production. I then left Octo to focus on a startup project I'd been nurturing for a while.

## Part 3: From coding to running a software factory

>[!QUOTE]
>"…the job of an engineer going forward is not working on the line – it’s designing the factory."
>[Zach Lloyd](https://x.com/zachlloydtweets/status/2122348347088683232)


### Jayne

We are four co-founders building [Jayne](https://jayneapp.com/), an all-in-one platform for fitness studios, clubs and gyms: a back office to run the business (scheduling, payments, memberships, access control, marketing, etc.), a white-label app for their members, and an app for their coaches.
Many other companies are building similar products, and some of them have been for years.
Our first challenge was shipping the table-stakes features anyone expects from this kind of platform. We only had a few months, with two developers working on it. We had no choice but to rely heavily on AI to build them faster. We added AI to every step of product development, but without any compromise on product quality.

First, the specs. We started with BMAD, writing a PRD for each feature and generating the architecture and requirements. We soon stopped using its full machinery, which felt like overkill. Eventually we dropped BMAD altogether: the new models were good enough that discussing a feature with the agent in plan mode was almost enough.
We discuss the specs through Matt Pocock's [`/grill-me`](https://www.aihero.dev/skills-grill-me) skill. It makes the agent interview you relentlessly about your plan, walking down every branch of the design until you both share the same understanding. It surfaces the edge cases and decisions you hadn't thought about, before a single line of code is written.
Once we are confident in the plan, the agent writes it down in a Markdown feature file and hands that file to a fresh agent session that implements it.
This refinement step is crucial: agents tend to overdo it and implement things we never asked for.

Before AI, we built incrementally, through usable MVP increments, like Henrik Kniberg's famous [skateboard-to-car drawing](https://blog.crisp.se/2016/01/25/henrikkniberg/making-sense-of-mvp):  

![Henrik Kniberg's MVP drawing: not a wheel, then a chassis, then a car, but a skateboard, a scooter, a bike, a motorcycle and a car, each one usable](/images/the-bottleneck-keeps-moving/image-130.png)
*Illustration by Henrik Kniberg.*

With AI, we ask for a car and get… a UFO: 
![With AI, you ask for a car and, 20 minutes later, get a UFO with dark mode, a plugin system, 3 microservices, 12 languages and stuff nobody asked for](/images/the-bottleneck-keeps-moving/image-131.png)

We have to take extra care that what gets implemented is the right thing. An agent is a tool: it may be smarter than me, but when it implements, it does exactly what it's told and fills every gap in the spec with its own guesses. We review the specifications and keep our critical thinking on. Otherwise, we could quickly end up with a messy codebase, or endless back-and-forth.

### Running AI agents in parallel with git worktrees

While the agent builds the code, what can we do? We could go doomscrolling on social media or take a nap.
But we still need to go fast for our product to grow. So we parallelize. It started with having 2-3 prompts in parallel per project: one that codes, one for the specs of the next feature or bug fix, and one for questions and other things. But we still had to wait for the current code implementation to end. 
Running multiple implementations on the same code would lead agents to step on each other.
We started to work with worktrees. A git worktree allows you to have multiple working directories attached to a single repository. Instead of having one directory with one branch, you have different branches checked out simultaneously in different folders, allowing you to work on multiple features and fixes at the same time. Each feature can now be built in parallel.

However, we started to use a lot of worktrees. Each time we needed a new one, we had to create it, commit, push, open the PRs, etc. We needed to automate that. 
First, we created scripts to manage the worktree lifecycle. A setup script asks if it is a feature or a bug fix, for a name, and which repositories we want to work on. It creates a directory with the skills and the scripts we need: rebase onto the main branch, commit, create the pull requests, open preview URLs, close the worktree, etc.
We added skills for the agent to retrieve a task from our ticketing system and run a worktree for it. It retrieves the bug report, creates the worktree, adds a Markdown file with the spec and runs the implementation.
Once it is done, it can commit, push, create the pull requests and notify us that we can review the code. 

### Our own software factory

Writing the code used to take most of a feature's development time. It is now the step that takes the least.
With the local worktree approach we were able to tackle more features and bug fixes. However, we soon hit bottlenecks on both sides of the implementation step: before it, the specifications; after it, the review and the quality assurance.

![Code got fast, specs and review did not](/images/the-bottleneck-keeps-moving/pipeline-bottlenecks-light.svg#light) ![Code got fast, specs and review did not](/images/the-bottleneck-keeps-moving/pipeline-bottlenecks-dark.svg#dark)

We needed to improve these steps so we could move faster. We needed dedicated tools for the team to work with our agents.
AI will not solve everything. We still want to lead the specifications and some tests, the ones that are touchy or that we consider important. The agents take what makes no sense for a human to do, or simply wastes their time. We keep what requires judgment.
 
#### Definition, build vs buy and principles
 
A software factory is a structured, systematic approach to building software where the development process is treated like an automated assembly line rather than an isolated craft.
We move the development process from the developer's laptop into the cloud. 
We engineer the factory over time as a collective improvement: the behaviors are owned by the team and defined in the factory code. There is no more "each developer has their own skills, workflow and tools". We are trying to standardize how a feature is developed inside Jayne.

“Software factory” isn’t a new term: Hitachi and Toshiba used it in the 1970s and 80s for industrialized software production, and Microsoft revived it in the 2000s. We mean something narrower: one internal tool that runs our whole flow, from a customer call to the changelog, with AI agents doing most of the execution.

We wanted a software factory tailor-made for our needs and how we work. We needed to have everything in one place, one source of truth for the data. The biggest challenge nowadays is to handle the context and keep a trace of the decisions that were made.
We want to own our data and our context, not rent them from a vendor.

So we ruled out stitching several platforms together: sooner or later, one of them would not let us do what we wanted, and we would hit a wall.
We can develop so much faster that we were able to build our own factory from the ground up in a few weeks.

#### Inside the factory: from customer call to changelog

![The Factory pipeline](/images/the-bottleneck-keeps-moving/factory-pipeline-light.svg#light) ![The Factory pipeline](/images/the-bottleneck-keeps-moving/factory-pipeline-dark.svg#dark)
Discover → Spec → Build → Test → Review → Release → Operate

**Discover.** The flow starts after a call with a customer. We give the transcript to the Factory. It pinpoints any feature requests and ideas, compares them with our existing data and suggests:
- creating new items in our backlog 
- creating ideas for the future or upvoting the existing ones

The team can review the ideas once in a while and decide what to do with them: move them to the backlog, keep them as ideas for later or mark them as "won't do".

![Ideas extracted from a customer call, each one sorted in a click](/images/the-bottleneck-keeps-moving/factory-discover.webp)
*Ideas extracted from a customer call, each one sorted in a click (example data).*

**Spec.** Once an item is on the backlog, we can write the specs, backed by our agent skills. The specs follow a template set by the team. The most important section is the list of acceptance criteria. The criteria are reviewed and validated by the team. The Factory extracts them to make sure that the code implements them correctly and that we have tests for each one.
Any time the Factory sees a new term, it asks us if it should be added to our glossary. It is what Domain-Driven Design calls the ubiquitous language: one vocabulary shared by the team, the specs and the code. We started from one of [Matt Pocock's skills](https://github.com/mattpocock/skills).

Designs are attached to the spec as Figma links or imported images, so the agent builds from the actual mockups and not from a description of them.
Finally, anyone can review the specs and leave comments.

![A spec with its acceptance criteria, commented by the team and by the agent](/images/the-bottleneck-keeps-moving/factory-spec-review.webp)
*A spec with its acceptance criteria, commented by the team and by the agent (example data).*

**Build.** Then we can start the implementation step.
The team can run the development on the Factory. The developers tend to prefer doing it locally, by force of habit. Both ways are supported. The Factory comes with a CLI tool and skills for the developers, from running a ticket locally to creating tickets directly from our agent.

During the development phase, the Factory records the decisions the agent made so they can be reviewed by the team. That way, there is no implicit decision made by the agent that we are not aware of. We track how we respond to them, so that the system can learn from it. 

![The decisions the agent made during the build, waiting for our review](/images/the-bottleneck-keeps-moving/factory-decisions.webp)
*The decisions the agent made during the build, waiting for our review (example data).*

This is an important design point of the Factory: whenever we can, we integrate the agents with our system through MCP. We want to have as many deterministic processes as possible. The flow itself is code, not a prompt: the Factory decides what the next step is, and the agent only does the work inside that step, reading and writing through MCP tools. The agent is fully integrated with the system.

**Test.** From the acceptance criteria, the Factory drafts a list of test cases. It enforces that all the acceptance criteria are well tested and validated.
We review them and tag each case “AI-testable” or “human”. The goal is to have as many tests as possible run automatically by the agent.
To improve testability, the Factory generates SQL fixture scripts to create the data required for a specific test. The testing agent has access to an MCP server to run the fixtures, verify the result of a test in the database, and check outgoing calls, such as emails sent.
Each feature has its own frontend previews, allowing the testers and the agent to test the UI directly for this specific feature.

**Review.** We cannot review all the code that is generated, but we still need to make sure that the implementation is correct. For every PR, the Factory attaches evidence: screenshots of each changed screen, test results mapped to each acceptance criterion.
![Each acceptance criterion with the test case that proves it](/images/the-bottleneck-keeps-moving/factory-criteria.webp)
*Each acceptance criterion with the test case that proves it (example data).*

A review guide of the feature is generated, with all the important parts that we should look at as reviewers and the questions and remarks raised by the AI review step. That AI review is done by a different model than the one that wrote the code, so that it does not grade its own work.
Someone must answer them before the pull request is validated. Who that is depends on the risk level of the change (see below).

![The review guide written by the agent, with the risk level of the feature](/images/the-bottleneck-keeps-moving/factory-review.jpg)
*The review guide written by the agent, with the risk level of the feature (example data).*

Review is not only for developers reading the code. We make the review easier to do by not looking at the code directly but building UI around it.
For example, one page lists every user-facing text a feature changes, so the Product team can review the copy without opening a diff.
![The copy review page: every user-facing text, without opening a diff](/images/the-bottleneck-keeps-moving/factory-copy.webp)
*The copy review page: every user-facing text, without opening a diff (example data).*

A factory produces far more pull requests than a team used to, and some of them are not even started by a person but by an automation: an error report, a support ticket. In [Why Software Factories Fail](https://x.com/dexhorthy/article/2080697380379427275), Dex Horthy has a name for a factory that only knows how to accelerate: a "slop cannon". And bad code in a repository leads agents to write more bad code. So the Factory needs brakes as much as it needs an engine.

Depending on which part of the code has been modified, the Factory hints at whether we should do a thorough review or not. It can even merge by itself if it is only a wording change. This risk is calculated by deterministic rules first; an LLM can then raise the level, never lower it.

![The risk report of a feature: what cannot be undone, and in which order to deploy](/images/the-bottleneck-keeps-moving/factory-risk.webp)
*The risk report of a feature: what cannot be undone, and in which order to deploy (example data).*

| Signal | Example | Result |
| --- | --- | --- |
| Only user-facing text changed | Fixing a typo in a translation file | Wording: merged automatically |
| Only docs or tests changed (no tests weakened, no agent or check config touched) | Updating a feature's documentation | Docs only: product can approve |
| Touches payments, auth, mobile app code or a non-additive DB migration | New refund rule | High: developer review required |
| Over 500 changed lines or 20 files (existing runtime files only) | Large refactor | High |
| New dependency, or environment variable | Adding an SDK | High |
| Sends messages to people, with no High signal | New reminder email | At least medium: developer review required |
| No rule matches | (any other change) | Low: anyone on the team can approve; the LLM reads the diff, can raise the level and explains why in the risk report |

Low-risk PRs can be validated by anyone on the team. There is no need for a developer to review a text change or a small feature update that has been tested. Developer attention is our scarcest resource. We spend it on the risky changes, the architecture and the infrastructure. We can do that because we are confident that our harness is good enough to make the correct verifications.

In her talk, [All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g), Lauren Tan explains that every time you correct an agent, you should ask which layer (codebase, static analysis, rules/skills) would stop that mistake for good, and fix it at the most reliable layer. With enough of that, you trust the setup enough to let agents run on their own. 

**Release.** All of this relies on trunk-based development: branches are short-lived and merged into `main` behind a feature flag. Merging is no longer releasing. A feature can be in production, switched off, and enabled from the Factory when we decide it is ready. It also lowers the risk of every merge: code behind a disabled flag cannot break a customer.

Before each production deployment, the Factory reviews `main` as a whole. It checks that the features merged since the last release do not conflict with each other, and that the small fixes pushed straight to `main`, outside the Factory, meet the same quality bar.

When we are ready to go, the Factory bumps the versions, lists the features that will be deployed and the steps required to do so (new environment variables, scripts to run, manual notes added by the developer on a ticket).

**Operate.** After the deployment, it generates a changelog per customer, highlighting what matters most to them, and publishes it on their Jayne dashboard.

![The changelog entries before publication, with a preview per customer](/images/the-bottleneck-keeps-moving/factory-changelog.webp)
*The changelog entries before publication, with a preview per customer (example data).*

The Factory became our control tower: it is connected to our production environment to create the changelog, manage the feature flags and follow the support tickets created by our customers.

#### The Secure Factory

Security is a core principle for us, because the Factory sits at the center of our development process, read our code, reach production and act on its own. A compromised agent would hold the keys to everything.
So agents run in throwaway containers. The Factory never runs code from a feature branch on its own server, which means a bad change cannot reach the Factory or its secrets. Outgoing network calls from a container are restricted to an allow list, and each feature has an AI budget we can follow. This is where we spent most of our time building the Factory.

#### The Proactive Factory

An agent is dedicated to suggesting new ideas and features. A job goes through the Factory data (the work done, agent conversations, reviews, comments made by the team, etc.) and extracts which new features, ideas and tech tasks could improve the codebase and the product.

When Sentry reports a new error, the Factory opens a ticket and an agent proposes a fix. That fix goes through the same pipeline as any other change: tests, AI review, risk score, human approval. Support tickets that have been flagged as bugs follow the same path.

#### The Helping Factory: ask the codebase anything

One big advantage of having all our data and code in the Factory is that the agent can answer any question we have very precisely. There is no longer any need to ask a developer, or the owner of a specific feature, and wait for an answer. We can ask the Factory directly.

We spent the last months adding new layers to go further with AI in our local development workflow: skills, harness, better automations. The Factory is just another step on the road, a logical progression. AI does more and more for us so we can focus on what matters the most: our customers and the product.

### The developer's job is changing

#### What to build

Product becomes more and more important: we need to decide what to build and when to build it. The mistake would be to build every idea, every backlog item that is created, because it is so much easier than before. 
We need to avoid starting new developments just because we can launch them on the Factory, while we don't even know what our clients want or how they would use the tool. We do not want to generate a feature that isn't used because it's not needed or because it doesn't meet the need.

>[!QUOTE]
>"…people who can extract requirements from humans, define good, and exercise taste, and we do not make those people."
>[Laurie Voss](https://seldo.com/posts/we-are-all-product-engineers-now/)

I half agree. Reborn showed exactly that: generating the code took a week, getting the rules out of the planners' heads took three months of workshops. But I don't think those people don't exist: small startups and consulting firms have always produced developers who do product work. What has changed is that it is no longer optional.

I have never seen my job as just code. In the startups I have worked at, I already wore many hats: splitting my time between development, PO/PM roles and handling support. I wasn't just a developer. I never viewed my job that way. Now I simply spend less time writing code, and more on what was always the hard part: understanding what our customers need and deciding what is worth building. As Pinterest's engineering team [puts it](https://medium.com/pinterest-engineering/becoming-an-ai-team-866d6b567803), "strategic prioritization becomes even more essential amid expanded possibilities".

#### What my job looks like now

My work shifted from writing code to building the platform that builds our product: the agents, the harness, the developer experience.
It contains a lot of different tasks: finding the right skills, working on putting a good culture in place, building the Factory, improving our architecture and the platform.
To build this AI-native company we need to keep up with a field that changes every week. I spend a lot of my time doing it for my [Tech Newsletter](https://www.loiclefloch.fr/categories/newsletter/). Any time I find an article that raises some questions, I talk with my agent about how we could learn from it to improve our own Factory, processes and product. We do not implement everything, far from it. But it helps us challenge and refine what we already have and list what we took into consideration, what we didn't want to do, and what we could do in the future. It helps establish a vision.

>[!QUOTE]
> "Your job as a software engineer in 2026 is to scroll twitter for useful things to send to your agent"
> [Rhys Sullivan](https://x.com/RhysSullivan/status/2122434619161432258)

We keep our FOMO in check. The Factory is a product too, and we are its first customer. We invest a lot in it because it makes Jayne better and faster to build. But it must never come at the expense of Jayne itself: the day we polish the Factory instead of shipping for our customers, we are working on the wrong product.

I think we also need, as developers, to be much more customer-facing, trying to understand their requirements and translate them for the agent. We don't do less, we do something else: we now spend more time on the tools and the infrastructure than on the code itself.

Could domain experts talk to the agent directly and skip us? Not yet. Someone still has to understand what it produces, handle everything beyond the happy path (edge cases, security, data privacy, scale) and step in when it gets stuck. That may change. For now, it is our job.

My routine as a developer has totally changed in a year. From coding in my zone with some music, to orchestrating multiple agents on multiple features in parallel, to building the Factory that does the orchestration.
The job is transformed. It is like the kitchen of a fine restaurant: the Michelin-starred chef doesn't cook each dish anymore, but sets up the kitchen and is responsible for the result. He designs the menu (specs), trains the brigade (harness and skills), and decides which plates he needs to taste before they leave the kitchen (review).

#### What comes next

[Laurie Voss](https://seldo.com/posts/we-are-all-product-engineers-now/) sorts developers' tasks by how long they will stay ours, and our own year followed the same order. Reviewing and maintaining code are going first: we already stopped reading every line, and the Factory proposes its own fixes when Sentry reports an error. Shipping and scaling come next: the Factory prepares our releases, but we still decide when they go out. What looks safest is what all three parts of this story kept coming back to: deciding what to build, defining what “good” means, and making it delightful.

So the brigade will keep growing, and the chef will taste fewer plates every year. Choosing the menu, and knowing what a good dish tastes like, stays with us.

## Further reading

**Legacy code and tests**
- Michael Feathers, *Working Effectively with Legacy Code* (2004): the book that named characterization tests.
- Cyrille Martraire, *Living Documentation* (Addison-Wesley, 2019): documentation that stays in sync with the code.
- [The making of Fizzy, told by git](https://www.zolkos.com/2025/12/02/the-making-of-fizzy-told-by-git.html), Rob Zolkos: reading a project's story from its commit history.
- [OWASP Top 10 API Security Risks (2023)](https://api-security.owasp.org/editions/2023/en/0x11-t10/)
- [ATMA Talks: Refondre 9 ans de legacy par IA](https://open.spotify.com/show/033A8EwhVizzbJEiGWxml3) (podcast, in French): where I tell the Reborn story out loud.

**Spec-driven development and skills**
- The tools mentioned in this article: [Spec Kit](https://github.com/github/spec-kit), [BMAD](https://github.com/bmad-code-org/BMAD-METHOD), [superpowers](https://github.com/obra/superpowers), [liza](https://github.com/liza-mas/liza) and Matt Pocock's [`/grill-me`](https://www.aihero.dev/skills-grill-me).
- [Spec-driven development: When the spec becomes the product](https://derivai.substack.com/p/spec-driven-development-ai-software-engineering): why the value moves from generating code to stating intent.
- [Plan mode is dead](https://www.aymannadeem.com/artificial/intelligence,/developer/tools/2026/09/24/plan-mode-is-dead.html): planning matters less to the agent, understanding what you build matters more than ever.
- [AI Skills with Matt Pocock](https://newsletter.pragmaticengineer.com/p/ai-skills-with-matt-pocock), The Pragmatic Engineer.

**Harness engineering**
- [All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g), Lauren Tan (talk): fix every agent mistake at the most reliable layer.
- [Harness engineering: leveraging Codex in an agent-first world](https://openai.com/index/harness-engineering/), OpenAI.
- [The State Of AI Harness Engineering 2026](https://marmelab.com/blog/2026/09/24/the-state-of-ai-harness-engineering-2026.html), Marmelab: an audit of 246 repositories and 57 publications.
- [Are Harnesses Worth the Cost?](https://martinfowler.com/articles/are-harnesses-worth-the-cost.html): the counterpoint, an experiment where a heavier harness cost more without better results.
- [Harnessing des agents : 9 pratiques venant du logiciel](https://blog.octo.com/harnessing-des-agents--9-pratiques-venant-du-logiciel), OCTO (in French): software craftsmanship practices that make agents more reliable.

**Code review when code is cheap**
- [Maybe We Shouldn't Be Reviewing All This Code](https://martinfowler.com/rachels-ramblings/code-review.html): we were already asking code review to solve problems better solved elsewhere.
- [We stopped reviewing code and started verifying intent](https://tessl.io/blog/we-stopped-reviewing-code-and-started-verifying-intent), Tessl.
- [Agentic Verification](https://addyo.substack.com/p/agentic-verification), Addy Osmani: quality comes from verification loops, not from reading every line.
- [How Kent Ships Features Without Reading the Code](https://mega.dev/ship-without-reading-the-code), Kent C. Dodds.
- [Stop being the code review bottleneck](https://posthog.com/newsletter/code-review-tips), PostHog.
- [Compressed Cognition: The Cost of Faster Coding](https://adamtornhill.substack.com/p/compressed-cognition-the-hidden-cost), Adam Tornhill: the mental cost behind what I call review fatigue.

**Software factories**
- Zach Lloyd (Warp): [The guide to software factories](https://x.com/zachlloydtweets/status/2077056692987027758), [The software factory stack](https://x.com/zachlloydtweets/status/2097739116720910619) and the ["designing the factory"](https://x.com/zachlloydtweets/status/2122348347088683232) quote.
- [Software Factories, Light and Dark](https://x.com/addyosmani/status/2079442194449232227), Addy Osmani: a vocabulary for agent loops, harnesses and lights-out delivery.
- [Can software factories actually work?](https://newsletter.posthog.com/p/software-factories), PostHog: where agent loops help and where human review still wins.
- [I built a software factory that actually works. Here's what I learned.](https://x.com/piersonmarks/status/2075361336381555096), Pierson Marks: a lightweight factory built around a ticketing tool.
- [Why Software Factories Fail](https://x.com/dexhorthy/article/2080697380379427275), Dex Horthy: the critique to read before building one.

**The changing job**
- [We are all Product Engineers now](https://seldo.com/posts/we-are-all-product-engineers-now/), Laurie Voss.
- [When code is cheap, judgement becomes the job](https://swizec.com/blog/when-code-is-cheap-judgement-becomes-the-job), Swizec Teller.
- [Becoming an AI team](https://medium.com/pinterest-engineering/becoming-an-ai-team-866d6b567803), Pinterest Engineering.
- [Understanding is the new bottleneck](https://www.geoffreylitt.com/2026/07/02/understanding-is-the-new-bottleneck), Geoffrey Litt: techniques to keep up with code you did not write.
- [Taste cannot be delegated](https://uxdesign.cc/taste-cannot-be-delegated-1706847a0b4b), UX Collective.
