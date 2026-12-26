# Java in 8 Weeks

**Retired on 26 December 2026.** Its topics now have a guide each on [yashgandhi.app/guides](https://yashgandhi.app/guides/). `index.html` only opens the matching new guide for each old link; the table of old and new places is at its top.

To bring the old page back: `git checkout aaa7cc5 -- index.html`. The labs are still here. What follows describes the old page.

A free day-by-day plan from JavaScript to entry-level Java full-stack interviews: Java 21, Spring Boot 4, Angular or React, SQL and DSA.

**Use it here: https://yashgandhi.app/java-in-8-weeks/**

- 10 labs that run in the browser: HashMap internals, streams, a Product API simulator, JWT, Angular or React pieces, SQL on a real SQLite database, race conditions, deadlocks and mock interviews
- 20 Java exercises that check themselves (you run them with a JDK)
- Interview questions with answers for every topic, and one full project

It is a static page with no build step. Open `index.html`, and keep the `java-8-week-labs` folder next to it.

## Tests

`node java-8-week-labs/test/verify.mjs` compiles and runs every Java exercise (needs Node and JDK 21). `java-8-week-labs/test/browser.js` plays every lab in the browser: load it on the page and call `runLabTests()`. It clears lab progress.

Found a mistake? Please [open an issue](https://github.com/yashgandhi876/java-in-8-weeks/issues).

The SQL lab uses [sql.js](https://sql.js.org) (MIT, see `java-8-week-labs/sql-js-LICENSE.txt`).
