---
title: MGLF1
slug: mglf1
summary: a telemetry and stats site for the F1 league i help run with my mates.
status: live
start: 2025
pinned: true
tools: [JavaScript, React, Next.js, Node.js, PostgreSQL, Redis, SQLite, Tailwind CSS, shadcn/ui, Three.js, Framer Motion, TanStack Query, Python, Docker, nginx, GitHub Actions, Discord, npm, HTML]
skills: [data analytics, data visualisation, full-stack development, database design, 3D graphics, UI design, CI/CD, self-hosting, performance optimisation, league management]
url: https://www.mglf1.co.uk/
---

# what it is

MG is a discord i joined back in 2019 via a mutual friend, and since 2020 i've been partaking in their formula one league. we play on the formula one series by codemasters and ea (ew), and when they removed league tracking from the games around the 2022 installment, we had to look for alternatives, and here we are. we capture all the telemetry during races, then it's uploaded to a database which the site turns into results, standings, telemetry, full corner and lap breakdowns and many, many more stats.

# why i made it

honestly, i love stats. and i love gaming. so when we could combine both for a project like this, i jumped at the opportunity. we needed a proper way to track the league, and the tool we had been using was crap, so i made our own!

# the hard part

collecting the data was the easy bit. the hard bit was showing it in a way that's actually useful rather than a wall of charts. the UI has been through a few versions to get there, and there were some questionable bits early on. the dashboard was rebuilt from scratch this march, and the whole site got another visual overhaul in november, focused on theming and accessibility.

# the bit i'm proudest of

the [replay viewer](https://www.mglf1.co.uk/replay). pick a race and watch it back in 3D, with every car on track, a live timing tower and the race's events as they happen. it absolutely rinsed the CPU when it first worked, but it got there.

319 commits and counting since february 2025.
