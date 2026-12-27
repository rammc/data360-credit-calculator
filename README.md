# Data 360 Credit Calculator

An open-source, interactive credit consumption estimator for **Salesforce Data 360** (formerly Data Cloud). Built as a single-page web application — no backend, no build step, runs entirely in the browser.

**[→ Launch Calculator](https://rammc.github.io/data360-credit-calculator/)**

---

## What This Does

Salesforce Data 360 operates on a consumption-based pricing model where different operations (segmentation, calculated insights, activations, etc.) consume credits at different rates. Estimating total credit consumption for a use case requires understanding these rates and projecting volumes over time.

This calculator helps architects, consultants, and business users:

- **Get a first estimate in three questions** — Goals, number of customers, and reaction speed are enough; refine the details afterwards
- **Start from templates** — 11 pre-configured scenarios for common Data 360 use cases (from CDP setup to AI-powered service agents)
- **AI-powered configuration** — Describe your use case in plain language and let Claude configure the calculator automatically
- **Compare contract models** side by side: Flex Credits, Profiles, Enterprise Profiles, and the earlier Data Services Credits
- **Estimate credit consumption** across 11 usage types based on the official Salesforce rate cards, grouped so that business users can work with them
- **Configure multiple use cases** — Compare credit consumption across different use cases side by side
- **Project costs over 3 years** with configurable YoY growth rates and custom currency/pricing
- **Account for testing overhead** with adjustable test volume and test run parameters
- **Understand what each usage type means** — Business-friendly explanations, examples, and volume hints for every service
- **Model the business case (beta)** — Estimate ROI, payback period, and net value over 3 years by comparing implementation/platform costs against expected benefits

## Rate Card Source

| Contract model | How it is billed | Source |
|---|---|---|
| **Flex Credits** (current) | $500 per 100,000 credits, cheaper with monthly volume | [Flex Credits Rate Card](https://www.salesforce.com/agentforce/rates/), December 15, 2026 |
| **Profiles** | $240 per 1,000 profiles per year, includes 1 Flex Credit per profile | [Data 360 pricing](https://www.salesforce.com/data/pricing/) |
| **Enterprise Profiles** | $420 per 1,000 profiles per year, includes 2 Flex Credits per profile | [Data 360 pricing](https://www.salesforce.com/data/pricing/) |
| **Data Services Credits** (earlier) | $500 per 100,000 credits, existing customers can stay on it | [Data Services Rate Card](https://www.salesforce.com/data/rates/multipliers/), November 2026 |

| Usage type | Flex usage type | Flex Credits | Data Services Credits | Unit |
|---|---|---:|---:|---|
| (External) Data Pipeline: on a schedule | Batch ingestion | Free | 2,000 | Per 1M Rows |
| (External) Data Pipeline: continuously | Streaming Pipeline | 3,500 | 5,000 | Per 1M Rows |
| (External) Data Pipeline: stays at the source | Zero Copy federation | Free | 70 | Per 1M Rows |
| Documents & Unstructured Data: text only | Unstructured Processing | 150 | 60 | Per 1 MB |
| Documents & Unstructured Data: with AI | Intelligent Processing | 600 | 750 | Per 1 MB |
| Profile Unification | Unification | 75,000 | 100,000 | Per 1M Rows |
| Batch Calculated Insights | Prep | 40 | 15 | Per 1M Rows |
| Streaming Calculated Insights: within seconds or minutes | Streaming Pipeline | 3,500 | 800 | Per 1M Rows |
| Streaming Calculated Insights: instantly | Real-Time Pipeline | 250,000 | 70,000 | Per 1M Rows |
| Inferences | Inferences | Free | 3,500 | Per 1M Inferences |
| Segmentation | Segmentation | 50 | 20 | Per 1M Rows |
| Batch Activation | Activation | 60 | 10 | Per 1M Rows |
| Activate DMO – Streaming | Streaming Pipeline | 3,500 | 1,600 | Per 1M Rows |
| Streaming Actions (incl. Lookups) | Streaming Pipeline | 3,500 | 800 | Per 1M Rows |
| Data Queries | Queries | 3 | 2 | Per 1M Rows |

**Flex Credits tiers:** Within a calendar month, each Flex usage type is charged at the base rate up to 300,000 credits, then at 80% up to 1.5 million, 40% up to 12.5 million, and 20% above that.

**Profile contracts** include batch ingestion, Zero Copy, unification, batch calculated insights, segmentation, batch activation, and inferences. Streaming, real-time, documents, and queries consume Flex Credits. Limits on insights and segments apply.

**Assumptions where the sources leave room:**
- Batch ingestion and Zero Copy federation are free with Flex Credits. The pricing page lists ingestion as free, and the rate card has no usage type for either.
- "Activate DMO – Streaming" is charged as Streaming Pipeline.
- Tier limits refer to credits after the volume discount. Usage is spread evenly over the year, and less frequent runs fall into single months.

**Grouping is intentional.** The calculator is a business-friendly entry point, not a copy of the rate card. Related rates sit behind one simple question inside a card, such as "How does the data arrive?". Not included: data transforms, outbound data shares, Private Connect, code extension, storage, and real-time profiles.

**Note:** Salesforce native data ingestion (Sales Cloud, Service Cloud, Marketing Cloud Engagement, Marketing Cloud Personalization, Commerce Cloud) has been free since September 2025 and is therefore not included in this calculator.

## How It Works

### Credit Calculation Formula

```
Credits = (Total Rows Processed / 1,000,000) × Multiplier
Credits = Megabytes Processed × Multiplier          (unstructured data)
```

### Total Rows Processed

```
Production rows = Volume × Frequency
Test rows       = Volume × Test Volume % × Test Runs per Year   (at 80% of the base rate, the sandbox rate)
```

### Cost Calculation

```
Cost = (Credits / 100,000) × Cost per 100K Credits
Cost with a profile contract = License fee + (Credits − Included Credits) / 100,000 × Cost per 100K Credits
```

The Salesforce list price is **$500 per 100,000 credits**. The calculator allows you to set a custom price and currency (USD, EUR, GBP, CHF, JPY) to match your negotiated contract rate.

### Year-over-Year Growth

Year 2 and Year 3 values are calculated by applying the configured growth rate compoundingly:

```
Year N+1 = Year N × (1 + Growth Rate)
```

## Getting Started

### Option 1: Use the hosted version

Visit **[rammc.github.io/data360-credit-calculator](https://rammc.github.io/data360-credit-calculator/)** — nothing to install.

The start page asks **three questions**: what you want to achieve, how many customers you have, and how quickly you must react. It turns the answers into use cases at Flex Credits list prices and shows its assumptions. **Refine this estimate** opens them with every volume editable.

You can also start from a template, describe your project to Claude, or begin with an empty estimate.

### Use Case Templates

11 templates cover common Data 360 scenarios:

**Common projects:**
- Proactive Service
- Personalized Marketing Journey
- Lead & Opportunity Scoring
- Real-Time Personalization
- Data Foundation / CDP Setup
- AI-Powered Service Agents

**Advanced Scenarios:**
- Historical Data Migration
- High-Frequency Web & App Events
- Complex Identity Resolution
- Cross-Cloud Activation (Batch vs. Streaming)
- RAG & Unstructured Data for AI

Each template pre-configures relevant usage types with realistic volumes for a mid-size enterprise. All values are adjustable after selection.

### AI-Powered Configuration (optional)

Describe your use case in plain language and let Claude configure the calculator for you. This feature requires an Anthropic API key (BYOK).

1. Click ⚙ in the header and enter your Anthropic API key
2. Use "Describe it in your own words" on the start page
3. Describe what you want to achieve — the more specific, the better
4. Claude selects usage types and estimates volumes based on your description

**Privacy:** Your API key is stored in your browser's LocalStorage only. It is never sent to our servers — API calls go directly from your browser to `api.anthropic.com`. This is a static GitHub Pages site with no backend.

**Cost:** Each AI configuration request costs approximately $0.01–0.03 in Anthropic API credits, depending on the length of your description.

### Multi-Use-Case Support

You can configure multiple use cases in parallel (e.g., "Proactive Service" + "Lead Scoring") and see:
- Total credits and costs aggregated across all use cases
- A comparison table showing each use case's contribution
- Where the money goes, by use case or by usage type

### Save and Share

Your estimate is saved in your browser and is still there after a reload. **Copy share link** creates a link that contains the whole estimate, including your credit price and business case. The data sits in the part after `#`, which browsers don't send to the server. Your API key is never part of the link.

### Business Case (Beta)

Expand the **Business Case** panel below the results to estimate ROI, payback period, and net value over 3 years. Enter one-time implementation cost, other annual license cost, and annual internal team cost, plus expected annual benefits per use case. The calculator projects cumulative cost vs. benefit over 36 months under conservative, realistic, and optimistic scenarios.

### Option 2: Run locally

```bash
git clone https://github.com/rammc/data360-credit-calculator.git
cd data360-credit-calculator

# Serve with any static file server
npx serve .
# or
python3 -m http.server 8000
```

Open `http://localhost:8000` (or the port your server uses).

### Option 3: Fork and deploy your own

1. Fork this repository
2. Go to **Settings → Pages**
3. Set source to **Deploy from a branch** → `main` → `/ (root)`
4. Your calculator will be live at `https://<your-username>.github.io/data360-credit-calculator/`

## Project Structure

```
data360-credit-calculator/
├── index.html          # The entire application (single file, zero dependencies)
├── README.md           # This file
├── LICENSE             # MIT License
└── CONTRIBUTING.md     # Contribution guidelines
```

The calculator is intentionally built as a **single HTML file** with no build step, no npm dependencies, and no framework overhead beyond React and Chart.js via CDN. This makes it trivially deployable, easy to audit, and simple to fork.

## Disclaimer

This calculator provides **estimates only**. Actual credit consumption depends on your specific implementation, data volumes, and processing patterns. Key things to keep in mind:

- The **list price** of $500/100K credits is the default. You can configure your negotiated rate.
- **Sandbox environments** have a 20% discount on multipliers (not reflected in this calculator).
- Salesforce may **update rates** at any time. Check the [official rate card](https://www.salesforce.com/data/rates/multipliers/) for the latest.
- AI-generated configurations are starting estimates — always review and adjust.
- This tool is **not affiliated with or endorsed by Salesforce, Inc.**

Always verify estimates with your Salesforce Account Executive before making purchasing decisions.

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

Common contributions that would be valuable:
- Rate card updates when Salesforce publishes new multipliers
- New use case templates (see CONTRIBUTING.md for template format)
- AI prompt improvements for better configuration accuracy
- Additional usage types
- Sandbox multiplier toggle
- Export functionality (PDF/CSV)
- Localization (DE, FR, ES, ...)

## Author

**Annika Schühle**
Consultant: Customer Data & Tech · Capgemini Invent

**Fabian Pfann**
Senior Manager Customer Data & Tech · Capgemini Invent

**Christopher Ramm**
Salesforce Certified Technical Architect (CTA) · Salesforce MVP (Class of 2025) · DCX CTO Germany @ Capgemini

- Website: [cramm.dev](https://cramm.dev)
- GitHub: [@rammc](https://github.com/rammc)

## Built with AI Assistance

This repository was developed with support from AI tools (Claude by Anthropic) for code generation, documentation, and architecture. All content has been reviewed, validated, and curated by the authors.

## Release notes

See the [changelog](CHANGELOG.md).

## License

[MIT](LICENSE) — use it, fork it, build on it.
