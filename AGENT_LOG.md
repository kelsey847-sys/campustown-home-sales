# Agent log

Add a dated entry each time you work with your AI coding agent, with the newest entry at the bottom. Each entry records what you asked the agent, what it produced, and what you checked or changed. Paste your key prompts in exactly as you typed them. Include at least one time the agent got something wrong, and how you caught it.

Copy this outline for each entry:

```markdown
## YYYY-MM-DD: What you worked on

- **Asked:** "Paste your prompt here."
- **Agent produced:** What it made or changed.
- **Checked or changed:** How you checked it, and what you fixed.
```

## 2026-11-10: Build and polish the housing dashboard

- **Asked:** "Read AGENTS.md and docs/data_description_sheet.md first.

Build a simple, clean College Town Housing Market Dashboard using data/college_town_home_sales.csv.

The website should:

1. Show the median home sale price for each of the 18 cities and towns.
2. Include a horizontal bar chart comparing median prices.
3. Include a table with city names and median sale prices.
4. Exclude sales below $10,000 from the median calculations and clearly explain this rule on the page.
5. Format all prices in whole US dollars.
6. Have a professional, easy-to-read design.

Use plain HTML, CSS, and JavaScript, and keep the website compatible with GitHub Pages.

Do not modify the original files in the data/ folder. Keep the implementation simple and explain the changes you made."
- **Asked:** "can you make the site look a bit more profressional or will that mess stuff up:"
- **Agent produced:** A CSV-driven dashboard with a horizontal price chart, table, $10,000 sale-price cutoff, rounded whole-dollar prices, and a responsive visual redesign. The first draft used the data sheet's $1,000 cutoff; the assignment prompt specified $10,000, so the calculation was updated to match.
- **Checked or changed:** Confirmed the project instructions and data sheet were read, and the five original data files remain unchanged. The earlier dashboard commit went directly to `main` instead of through a pull request; this style and log update is being submitted as a pull request for review.

## 2026-12-08: Part 2 round 1 — Q1 and Q2

- **Asked:** "yes, please stop when i need to make pull requests and merges and tell me what part of the assingment we're at in between steps"
- **Agent produced:** Codex desktop added labeled Q1 and Q2 sections with data-driven written answers and charts. Q1 uses $10,000–$5,000,000 inclusive. Q2 uses all rows and explains the largest mean–median gap. Preserved the dataset and existing static hosting setup.
- **Checked or changed:** Independent Python CSV/statistics calculations confirmed 35,442 rows, 35,371 scoped sales, Davis at $889,000 for Q1, and Athens at a 32.8% mean–median gap for Q2. Headless Chrome checked rendering at 1280, 768, and 390 pixels with no JavaScript errors or page overflow. Screenshot review caught a mobile table requiring horizontal scrolling, which was corrected before committing. The initial Edge test browser failed to launch, so the successful browser checks used Chrome.
- **Workflow:** Changes prepared on part2-round1-q1-q2 for the student to create and merge the pull request. This is the first working analysis round. The three required design improvement rounds are still to come.

## 2026-12-08: Part 2 round 2 — Q3 through Q6

- **Asked:** "okay, i merged and pulled it i think, can we move on to next step"
- **Agent produced:** Added Q3 city ranking comparisons, Q4 campus median price changes from 2024 to 2025, Q5 median days on market with all fastest ties, and Q6 property tax ratios with the required tax eligibility rule. Added slope and dot charts alongside bars, exact-value detail panels, navigation, and a data-and-methods section.
- **Checked or changed:** Confirmed the round 1 merge and successful GitHub Pages deployment, then loaded the public page in Chrome. A separate Python CSV/statistics/date calculation verified 262 result fields across every city and campus, including means, ranks, medians, changes, tax totals, price totals, and sample sizes. Chrome checks passed at 1280, 768, and 390 pixels without JavaScript errors or page overflow. Reviewed mobile and desktop screenshots. Original dataset files remain unchanged.
- **Workflow:** Prepared part2-round2-q3-q6 for the student to create and merge the pull request. Q1–Q6 are implemented. Interactive Q7–Q10, the remaining features, Insights, README, and three separate design improvement rounds remain.

## 2026-12-08: Part 2 round 3 — Interactive Q7 through Q10

- **Asked:** "okay it should be merged."
- **Agent produced:** Added independent controls and dynamically computed written answers and charts for Q7 exact-bedroom city prices, Q8 price-range days on market, Q9 monthly sales for a city/year using all prices, and Q10 campus distances by budget and minimum bedrooms. Added inclusive boundaries, all ties, eligible sample counts, input validation, zero-sale months, empty-state messages, and corresponding methods notes.
- **Checked or changed:** Confirmed the prior merge and successful deployment, then loaded the public Q1–Q6 page in Chrome. Independent Python calculations generated expected results for 190 interactive settings. Browser checks verified all bedroom options, all 72 city/year combinations, arbitrary and exact price ranges, every campus with multiple budgets and bedroom counts, and empty selections. Compared chart values, counts, histogram bins, and computed medians. Verified invalid inputs are handled and Q1–Q6 remain fixed. Rechecked all 262 Q3–Q6 result fields and rendering at desktop, tablet, and phone widths with no JavaScript errors or horizontal page overflow. Reviewed screenshots. Original dataset files remain unchanged.
- **Workflow:** Prepared part2-round3-q7-q10 for the student to create and merge the pull request. All ten graded questions are implemented. Exploration features, Insights, final README, and three separate design improvement rounds remain.

## 2026-12-08: Part 2 round 4 — Exploration filters and interactive map

- **Asked:** "yeah i see 7-10"
- **Agent produced:** Added an exploration section with campus/city, sale year, exact bedrooms, price range, and basement filters. Basement choices distinguish Any, Yes, No, and Unknown. Added matching-sale counts, median prices, median days on market, a city-price chart, synchronized distance slider handles and number inputs, filter reset, and URL sharing for exploration and Q7–Q10. Added a local US outline with keyboard- and mouse-selectable city markers, zoom controls, and equivalent city buttons. City coordinates are medians computed from the original dataset. The outline is generated from public-domain Natural Earth data using scripts/build-map.py.
- **Checked or changed:** Python independently verified 82 exploration settings and all 18 map coordinates. Chrome verified displayed summaries and city-chart values, mouse and keyboard map filtering, campus/city consistency, actual slider dragging, typed range synchronization, copy-link behavior, and restoring the same state after URL reload. All 190 Q7–Q10 settings and 262 static Q3–Q6 fields passed regression checks. Q1–Q6 remain fixed. Screenshots reviewed at desktop and phone sizes, and no page overflow occurred at 1280, 768, 390, or 320 pixels. Map marker sizes were adjusted to remain visible on phones. Fixed the fallback share field's hidden styling before review. Original dataset files and deployment workflow remain unchanged.
- **Workflow:** Prepared part2-round4-explore-map for the student to create and merge the pull request. This round covers required features 1–5. Comparison, sorting, dark mode, Insights, README, and three separate design improvement rounds remain.

## 2026-12-08: Part 2 round 5 — Comparison, sorting, and light/dark modes

- **Asked:** "okay it's done"
- **Agent produced:** Added side-by-side city and campus comparisons of median sale price and sale count, with full valid-price scope clearly stated. Added an exploration results table sortable by city, median price, and sale count, with SVG direction icons and accessible sort states. Comparison choices and sorting are included in shared URLs. Added a light/dark toggle, saved browser preference, system-theme default, and theme colors across charts, SVG rank labels, map, controls, tables, and text.
- **Checked or changed:** Confirmed the prior merge and successful deployment, and loaded the published exploration page. Compared 29 market pairs against independent Python results covering every city and campus, plus identical-market selections. Checked both directions for all three sortable columns, missing medians sorting last, and sharing/reloading comparison and sort settings. All 190 interactive settings, 82 exploration settings, 18 map locations, and 262 static result fields passed regression checks. Browser checks covered light and dark themes at 1280, 768, 390, and 320 pixels with no JavaScript errors or page overflow. Verified theme persistence and system preference. Screenshot review caught white control backgrounds in dark mode and wrapping comparison prices at 320 pixels. Both were fixed, and targeted layout checks confirmed prices fit on one line in both themes. Original dataset files and publishing workflow remain unchanged.
- **Workflow:** Prepared part2-round5-compare-sort-theme for the student to create and merge the pull request. All ten required features are implemented. Insights, three separate design improvement rounds, final README, and submission checks remain.

## 2026-12-08: Part 2 round 6 — Insights

- **Asked:** "ok done"
- **Student reflection input:** "i enjoyed it, i think it made everything much faster and easier to trouble shoot i basically had someone guiding me through the assignment and making sure everything was progressing as it should. While i do think pandas and SQL are great, as someone that doesn't have a strong coding background, being able to use a coding agent is incredibly helpful"
- **Agent produced:** Added the Insights section. P1 computes the effect of missing listing/contract dates, with a 205-word explanation and three supporting tables. It compares the correct available-date median with an intentionally incorrect zero-filled calculation for all valid-price sales, Pittsboro, and State College. P2 is a 215-word draft based on the student's experience and actual project events, including calculation verification, learning Git terms, and resolving the failed deployment. Added navigation to Insights and comparison sections.
- **Checked or changed:** Confirmed the prior merge and successful deployment and loaded the published comparison/theme features. Independent Python date/statistics calculations matched every P1 count and median. The overall median is 11.0 days with available dates and 6.0 if missing cases are filled as zero. Pittsboro changes from 38.0 to 4.0 days, and State College from 8.0 to 4.0. Both responses meet the 150–300-word requirement. Verified the evidence stays fixed when exploration/question settings change. Checked tables and screenshots at 320, 390, 768, and 1280 pixels in both themes with no JavaScript errors or page overflow. Dataset files and publishing workflow remain unchanged.
- **Workflow:** Prepared part2-round6-insights for student review and merge. The student should read P2 before merging to confirm it represents their experience. Three separate design improvement rounds, final README, and submission checks remain.

## 2026-12-08: Design improvement round 1 of 3 — Layout, typography, and navigation

- **Asked:** "done"
- **Agent produced:** Redesigned the working site as a market report with an open-source Newsreader heading font, a new masthead and coverage panel, grouped primary and question navigation, a sticky section bar, clearer answer callouts, consistent spacing, and a wider desktop layout. Exploration filters sit beside the map on desktop, and the chart and results table sit side by side at wide widths. Phone layouts stack the sections. Coverage totals are computed from the CSV. Added a keyboard skip link and section offsets for sticky navigation.
- **Checked or changed:** Confirmed the Insights merge and successful deployment and loaded the published Insights page. Verified the new coverage numbers of 35,442 sales, 11 campus areas, and 18 cities. Checked all navigation destinations and that sticky navigation does not hide headings. Regression checks passed for 262 static result fields, 190 interactive settings, 82 exploration settings, 18 map coordinates, 29 comparison pairs, and all six sort combinations. Reviewed header, map/filter workspace, comparison, and chart screenshots. Both themes passed at 1280, 768, 390, and 320 pixels with no JavaScript errors or horizontal page overflow. The share-control test was updated to wait for the asynchronous clipboard response before checking its status. Dataset files and analysis rules remain unchanged.
- **Workflow:** This is the first of the three required design improvement rounds after the working version. Prepared part2-design1-layout for student review and merge. Design rounds 2 and 3, final README, and submission checks remain.

## 2026-12-08: Design improvement round 2 of 3 — Chart presentation and tooltips

- **Asked:** "done"
- **Agent produced:** Added chart scale labels, clearer color legends, readable separate Q2 mean/median/gap values, larger desktop rank-chart labels, consistent chart row spacing, and a median marker on the Q10 distance histogram. Added theme-aware tooltips for mouse hover and keyboard focus, including data that updates after filters change. Dense histogram count labels are hidden on phones while exact bin counts remain available through focus/hover. Tooltips support Escape and stay within the viewport.
- **Checked or changed:** Confirmed the prior design merge and deployment and loaded the published first design round. All 262 static result fields, 190 interactive settings, 82 exploration settings, 18 map coordinates, 29 comparisons, and six sort combinations passed regression checks. Browser tests confirmed tooltip values, theme colors, keyboard focus, Escape, updated values after selecting new settings, and the Q10 median marker position. Found and fixed automatic scrolling dismissing a tooltip when a chart mark receives focus. Focused follow-up checks passed in both themes at 1280, 390, and 320 pixels, including pointer/focus interactions and tooltip viewport bounds. Reviewed chart and normal viewport screenshots. No JavaScript errors or horizontal page overflow occurred. Analysis calculations and original dataset files remain unchanged.
- **Workflow:** This is the second of three required design improvement rounds after the working version. Prepared part2-design2-charts for student review and merge. Design round 3, final README, and submission checks remain.

## 2026-12-08: Design improvement round 3 of 3 — Finishing touches and accessibility

- **Asked:** "done"
- **Agent produced:** Added a visible loading state, a friendly loading-failure message with retry, empty-state reset actions for exploration and interactive questions, accessible range validation messages, current-section navigation highlighting, reduced-motion support, larger phone controls, and a focusable target for the keyboard skip link. Changed the exploration bedroom default label to Any so it fits on phones.
- **Checked or changed:** Confirmed the prior design merge and successful deployment and loaded the published second design round. Simulated a delayed CSV request to verify the loading state, then a 503 failure to verify the error message, disabled controls, and successful retry without duplicate rows. Checked empty-state resets, validation flags, focus after reset, navigation highlighting, keyboard skip behavior, reduced motion, 16px phone inputs, and 44px city buttons. All 262 static result fields, 190 interactive settings, 82 exploration settings, 18 map coordinates, 29 comparisons, and six sort combinations passed regression checks. Both themes passed at 1280, 768, 390, and 320 pixels without JavaScript errors or horizontal page overflow. Reviewed loading, error, empty-state, and mobile-control screenshots. Original data and analysis rules remain unchanged.
- **Workflow:** This is the third of three required design improvement rounds after the working version. Prepared part2-design3-finishing for student review and merge. Final README, repository metadata, and submission checks remain.

## 2026-12-08: Final README and submission checks

- **Asked:** "done"
- **Student approval:** "Create the cloud chat share link"
- **Agent produced:** Replaced the README template with a visitor-facing description, live site link, Q1–Q10 overview, calculation rules, data-quality notes, tools, dataset citation, and links to all three design-round commits. Prepared submission details and a share link for the earlier Codex Cloud setup conversation after the student's approval. App metadata identifies GPT-6.1 Sol as the configured model for this local project chat and the earlier cloud chat.
- **Checked or changed:** Confirmed the third design merge and successful deployment. Verified that the repository is public and its About homepage equals the submitted website URL. Compared all five original dataset blob hashes against the initial commit; all are unchanged. Verified that all 12 final website/CSV blobs match the tested local source. The public site loaded without authentication in a fresh browser context. Checked all ten question sections, sample settings for Q7–Q10 against independent expected results, Unknown basement filtering, map selection, shared-view restoration, comparison, table sorting, Insights word counts and evidence tables, and both themes at 320, 390, 768, and 1280 pixels. No JavaScript errors or page overflow occurred. Verified that the cloud share link renders publicly without signing in. Checked README links, removal of template text, all question descriptions, and the three distinct design commits.
- **Workflow:** Prepared part2-final-readme for student review and merge. After that merge and successful deployment, the student can submit the repository URL, site URL, exact tool/model names, local-session designation, and cloud session link on Canvas. Main must remain unchanged after the December 15, 2026 deadline until grades are released.
