/* The people the review agent plays. One entry is one visit in a fresh browser.
   task:   what this person wants, in their words. Don't explain where to click: finding the way is part of the test.
   expect: what must be true at the end. Avoid fixed prices, because they change with the rate card. */

export const USE_CASES = [
  {
    id: "first-estimate",
    persona: "Head of marketing at a retailer with 2 million customers. Knows campaigns, but has never heard of credits or usage types.",
    task: "Find out roughly what Data 360 costs per year if you want one profile per customer and better audiences for email campaigns. Updating once a day is enough. You need a number and a one-sentence explanation for your managing director.",
    expect: [
      "The estimate reflects 2 million customers and only the goals this person has.",
      "The page shows a yearly cost, a range, and what drives the cost.",
      "The assumptions behind the number can be found and understood without technical knowledge.",
    ],
  },
  {
    id: "lower-the-cost",
    persona: "Digital manager of an online shop with 5 million customers. The first quote was too high.",
    task: "Start with a setup that reacts instantly to what customers do on the website. Then find out what makes it expensive, and bring the cost down without giving up the reaction to customer behavior altogether.",
    expect: [
      "Reacting instantly costs clearly more than reacting within minutes, and reacting within minutes costs at least as much as once a day.",
      "The page itself points to a cheaper option.",
      "The saving the page promises matches the difference between the totals, allowing for rounding.",
    ],
  },
  {
    id: "refine-and-check",
    persona: "Solution architect who has to defend the numbers in a steering committee.",
    task: "Turn the quick estimate into a detailed one. Add a second project from the templates, then double one of the volumes. Check that the detailed numbers add up to the total.",
    expect: [
      "The total stays the same, apart from rounding, when moving from the quick estimate to the detailed view.",
      "Adding a project and doubling a volume never lowers the total for the first year.",
      "The use cases in the detailed table add up to the total. If they don't, the page explains why.",
    ],
  },
  {
    id: "compare-contracts",
    persona: "Buyer in the procurement department, preparing a negotiation. Pays in euros.",
    task: "Compare the available Salesforce contract types for the same usage. Your negotiated price is 400 euros per 100,000 credits, and you have 300,000 profiles. Decide which contract is cheapest for you.",
    expect: [
      "All contract types can be compared for the same usage, and the page makes clear which one is selected.",
      "The negotiated price and the currency apply to the totals.",
      "It is clear what the profile contracts include and which number of profiles they assume.",
    ],
  },
  {
    id: "business-case",
    persona: "Controller who approves the budget. Sceptical about optimistic benefits.",
    task: "Build a business case: 200,000 dollars for implementation, 50,000 dollars internal cost per year, and a realistic benefit of 150,000 dollars per year in total. Find out when the project pays off, and what happens if the benefit is only half as high.",
    expect: [
      "Payback, return, and net value change plausibly when costs or benefits change.",
      "Halving the benefit never makes the result better.",
      "The person can tell which numbers are their own input and which are default values.",
    ],
  },
  {
    id: "on-the-phone",
    persona: "Head of service, on a phone between two meetings. Wants AI agents to answer from manuals and contracts. The company has 800,000 customers.",
    task: "Get a first estimate for this on the phone. Then change the number of customers to 1.6 million and see what it does to the cost.",
    viewport: { width: 375, height: 740 },
    expect: [
      "Everything can be read and operated at phone width, without scrolling sideways.",
      "The current total stays in view while answering the questions.",
      "The person understands what drives the cost for this goal, and how much the number of customers matters.",
    ],
  },
];
