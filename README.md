# CatchUp — a deadline rescue planner
An original prototype for student life, designed for Cosmo Hacks 2026. Open dist/index.html in a modern browser. No backend, accounts or API keys.

Enter assignments, courses, deadlines, estimated effort, and importance. Choose daily study capacity and a planning window. The scheduler prioritizes earliest deadlines and breaks tasks into blocks of at most 50 minutes, then displays remaining unscheduled workload rather than claiming everything can fit. Mark work complete, adjust the capacity, switch English/Vietnamese and export an .ics calendar. Fictional demo tasks are clearly marked. Local browser storage only.

The planner uses a deterministic earliest-deadline heuristic; it does not optimize motivation, break duration, daily variations, dependencies, sleep, commute or guarantees of grades. Calendar items are all-day summaries so dates do not falsely imply precise study times. AI assistance: ChatGPT assisted with implementation, tests and documentation. The entrant should inspect and understand the application, explain the algorithm and make final decisions before submission.
