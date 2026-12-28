# All work · morning review

At 10 am, the producer needs three answers.

1. What is already late, and by how much? **10 open jobs**. Oldest deadlines surface first with days late in red.
2. What is blocked, and who can unblock it? **4 jobs**. The blocked filter keeps owner initials and deadlines together. Open a job for names and roles. The data identifies owners but gives no cause for a block.
3. What still has to go out today? **5 jobs**. Due today isolates unfinished deliveries, including any awaiting review.

Counts use 20 November 2026 from the fixture. Blocked work can also be overdue or due today. Adding the three totals would double count some jobs.

## Design decisions

I removed the inactive sidebar links to give titles room on narrow screens. Client and brand share a line under the job. The ID distinguishes similar titles. I moved type and full owner details into a dialog so the queue keeps deadlines, status and responsibility in view. Completed jobs stay searchable at the end.

## Run and review

Run `python3 -m http.server 8000` here and visit http://localhost:8000. No build step. Use the header to change theme or dataset. Overloaded repeats the fixture five times with unique ID suffixes in memory. No fields were added. Search and dropdowns narrow the four counts together. Pages contain 15 jobs.

[Original starter](https://github.com/automation-gif/frontend-assignment)

AI use — ChatGPT Codex inspected both JSON files, proposed the hierarchy, wrote the implementation and README, and checked rendering logic with a simulated DOM in Node. The five-second goal is a design target, pending timed user testing.
