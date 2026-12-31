# Lit Windows

Every window is a real open job in India. Set your years of experience and see which ones light up.

https://litwindows.pages.dev

Every two hours a GitHub Action reads the public job boards that 337 companies publish on Greenhouse, Lever, Ashby, SmartRecruiters and Workable, keeps the jobs in India, and finds the sentence where each post says how many years it wants. On 31 December 2026 that was 2,882 jobs, and 63 of them were open to zero experience.

- If a post gives more than one number, the biggest requirement counts. Posts that say nothing are shown dim, never as open.
- Posts older than a year are left out. A board that fails to answer keeps its last known jobs.
- It is a sample, not every job in India: Naukri, government jobs and many large IT firms are not in it. Rules read the posts, so some will be wrong. Tell me and I will fix them.

`crawl/lib.mjs` holds the board readers and the rules, `crawl/run.mjs` makes `jobs.json`, `public/` is the site (plain JavaScript, no build step). Run it: `node crawl/run.mjs`, then serve `public/`.

MIT.
