# Campus Home Sales

An interactive market report exploring home sales around university campuses. Compare prices, selling speed, property tax burden, bedroom needs, and distance to campus across 35,442 recorded sales in 18 cities and towns near 11 campus areas.

[Open the live website](https://kelsey847-sys.github.io/campustown-home-sales/)

## Explore the report

- Filter sales by campus, city, sale year, exact bedroom count, price, distance, and basement status.
- Select a city on the map to update the exploration chart, summary numbers, and sortable results table.
- Set distance bounds with slider handles or precise number inputs.
- Compare two cities or campus areas side by side using median sale price and number of sales.
- Copy a link to restore exploration filters, question settings, comparison selections, and sorting.
- Switch between light and dark modes. Chart details are available through mouse hover or keyboard focus.
- Read the Insights section for a measured missing-date example and a reflection on working with a coding agent.

## Questions answered

| Question | Analysis |
| --- | --- |
| Q1 | Highest median sale price, with every city compared |
| Q2 | Largest percentage gap between mean and median using all prices |
| Q3 | Changes in city rankings by mean price before and after applying the price scope |
| Q4 | Change in each campus area's median price from 2024 to 2025 |
| Q5 | Fastest and slowest campus areas by median days on market |
| Q6 | Annual property tax as a percentage of total sale price by campus area |
| Q7 | Lowest city median price for an exact bedroom count |
| Q8 | Shortest city median days on market within a chosen price range |
| Q9 | Monthly sale counts for a selected city and year |
| Q10 | Median campus distance and qualifying sale count within a budget and bedroom requirement |

Q1–Q6 retain their full-dataset answers under each question's rules. Q7–Q10 have independent controls that update both the written answer and chart. The exploration section has its own filters. Side-by-side comparisons use the full valid-price dataset.

## Data and methods

The website reads [the original CSV](data/college_town_home_sales.csv) and computes the results in the browser. The five supplied dataset formats are preserved. The [data description](docs/data_description_sheet.md) explains the fields and known data-quality issues.

- Valid prices range from **$10,000 to $5,000,000 inclusive**. This leaves 35,371 sales. Q2, Q3's unrestricted ranking, and Q9 use all prices as required.
- Cities combine city and state. Campus areas use the `university` field.
- Days on market is `contract_date - list_date`, in calendar days. Both dates are required, and same-day contracts count as zero days. Missing dates are excluded from this calculation. The price-scoped dataset has 28,028 sales with both dates.
- Year and month come from `sale_date`. Q9 includes all twelve months, including months with zero sales.
- Medians describe typical prices, days, and distances unless a question requests another calculation. Calculations use full precision before display rounding. All ties are reported.
- Q6 divides the sum of annual taxes by the sum of sale prices for the same eligible rows. Annual tax must be greater than zero and strictly below 10% of the sale price.
- Q7 matches bedrooms exactly. Q10 uses an inclusive maximum budget and minimum bedroom count. Its distances are straight-line miles.
- Blank feature values remain Unknown. Zero and missing values retain their distinct meanings. Sales sharing an address remain separate records identified by `listing_id`.
- City map coordinates are median latitude and longitude across each city's sales. The local US outline is made with [Natural Earth](https://www.naturalearthdata.com/), whose geography is in the public domain.

The data-quality insight demonstrates the effect of filling missing dates as zero. That sensitivity check changes the overall median from 11.0 to 6.0 days. The report's actual days-on-market answers use available dates.

## How it was built

The report uses plain HTML, CSS, JavaScript, native SVG, and the free Inter and Newsreader fonts. GitHub Actions publishes the repository root to GitHub Pages after changes reach `main`.

The coding agent was **Codex desktop, running locally**, with **GPT-6.1 Sol** configured for the project chat. The student directed the work, reviewed and merged pull requests, checked the published site, and supplied the experience used in the reflection. An earlier Codex Cloud setup attempt failed before changing the repository.

Independent Python calculations checked the browser's results. Development checks covered 190 interactive settings, 82 exploration settings, comparison results for every city and campus, sorting, shareable views, missing values, empty results, keyboard tooltips, loading recovery, and responsive layouts in both themes. The [agent log](AGENT_LOG.md) records the work and checks.

## Design improvement history

The working report was improved through three separate design rounds.

| Round | Improvements | Commit |
| --- | --- | --- |
| 1 | Report layout, typography, navigation, and desktop filter/map arrangement | [View round 1](https://github.com/kelsey847-sys/campustown-home-sales/commit/821773d77c706949e978b4a25df48c0158e2768b) |
| 2 | Chart scales, legends, labels, accessible tooltips, and a histogram median marker | [View round 2](https://github.com/kelsey847-sys/campustown-home-sales/commit/c9b26cbbc88f7205ad814460683def0f66b272bf) |
| 3 | Loading and retry states, empty-result recovery, validation, mobile controls, and accessibility | [View round 3](https://github.com/kelsey847-sys/campustown-home-sales/commit/414f676ca821378b6c4e8607ce6d36c3e3e1c4e0) |

## Dataset citation

College-town home sales dataset, version 1.0 (2026). University of Illinois-Deloitte Foundation Center for Business Emerging Technologies. Data collected March 2026.
