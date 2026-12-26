# Calculator review

On the first day of each month, a review agent visits the published calculator and reports what goes wrong. It never changes the page.

1. **Fixed checks** compare numbers on the page with each other. For example, a faster reaction must not be cheaper, and a share link must show the same total. They don't use AI.
2. **Use cases** are played by Claude in a real browser, each as a different person: a head of marketing, a procurement buyer, a controller, someone on a phone. Claude tries to reach that person's goal, checks the expectations, and notes where the person would get stuck or be misled.

Findings go into one issue with the label `calculator-review`. While it is open, later runs add a comment. Findings of low severity alone don't open an issue. Every run also has its full report in the summary of the workflow run.

Claude can be wrong. Check a finding before you change the page.

## Setup

Add an Anthropic API key as the repository secret `ANTHROPIC_API_KEY`. Without it, the fixed checks still run, but the workflow fails because the use cases were not reviewed.

Optional repository variables:

| Variable | Default | Meaning |
|---|---|---|
| `REVIEW_MODEL` | `claude-opus-5-6` | Claude model |
| `REVIEW_BUDGET_USD` | `5` | A run makes no new requests once its estimated cost reaches this amount |

## Add a use case

Add an entry to [`use-cases.mjs`](use-cases.mjs): a person, their task in their own words, and what must be true at the end. Avoid fixed prices in the expectations, because they change with the rate card.

## Run it locally

```sh
cd review
npm ci
npx playwright install chromium
node review.mjs --checks-only              # without Claude
node review.mjs --case=first-estimate      # one use case, needs ANTHROPIC_API_KEY
```

`REVIEW_URL` points the review at another address, such as a local server.
