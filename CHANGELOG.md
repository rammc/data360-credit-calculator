# Changelog

Notable changes to this project, newest first.

## 2026-12-26

### New
- **Start page with three questions.** Goals, number of customers, and speed give a first estimate with a likely range. Every number can be refined afterwards.
- **New design** with light and dark mode, a phone layout, and a new logo.
- **Four Salesforce contract models side by side:** Flex Credits, Profiles, Enterprise Profiles, and Data Services Credits. The calculator shows from which usage on Profiles pay off.
- **Save and share.** Estimates stay in the browser and can be shared as a link.
- **Monthly review.** An agent plays six typical users on the published page and reports problems as an issue.

### Changed
- Rates follow the Flex Credits rate card of December 15, 2026, including monthly volume discounts and the sandbox rate.
- Number fields accept "2 million", "1.5m", or "300k".
- The business case marks example values until someone edits them, and adds the Data 360 cost from the estimate automatically.
- The rate card is readable on phones without scrolling sideways.

### Fixed
- One-time runs were charged every year. They now cost something in the first year only.
- Typing into a number field reached with the Tab key added digits to the old number.
- Switching to a slower reaction speed in the detailed view left out event loading and follow-up actions.
- The AI assistant used a retired Claude model.

### Existing estimates
- Results differ from earlier versions because rates, discounts, and one-time runs are calculated differently.

## Earlier versions

See the [commit history](https://github.com/rammc/data360-credit-calculator/commits/main).
