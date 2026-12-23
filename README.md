# Account Scoring Simulator

One quarter at a fictional SaaS company, replayed week by week from a real AI agent's recorded run. Pick a week and
watch what came in, what the agent decided, and who was told to do what.

**Live:** [javierjotah.github.io/account-scoring-simulator](https://javierjotah.github.io/account-scoring-simulator/)

Built by Javier J. Hernandez. [linkedin.com/in/javierjotah](https://www.linkedin.com/in/javierjotah)

---

## What it does

Every go-to-market team says it sells to people, not companies. Then it builds an account score that measures the
company and ignores the people inside it. So I built one with the people at the centre and named it BRIEF: Buying
group, Reachability, Intent, Engagement and Fit.

Then I put an AI agent in charge of keeping it honest. Over the quarter, 150 inputs land on 405 accounts: calls,
meetings, email replies, forms, intent spikes and CRM changes. Code settles the routine ones. The agent decides the 74
that need judgment, writes the result to the account and tells the right person what to do next.

## What is interesting about it

**It is a replay of a real run.** The agent ran the whole quarter once, and everything on screen comes from that
recording, its tool calls and its own notes included. Nothing is written after the fact, and the whole quarter cost
under $5.

**The agent can't change the model.** It can suggest a change, and only a person can approve one. Every decision it
makes is on the record with the rule behind it.

**It is checked.** Every combination of filters, tiles and tile parts, 1,896 of them, is checked against the cards on
screen. The tour is walked at three screen sizes and has to end where it started.

## Running it

It is a static page. Open the live link, or open index.html from a copy of this repo. It is built for a wide screen;
a phone gets a short version instead.

## Licence

Not currently licensed for reuse. It is a portfolio piece.
