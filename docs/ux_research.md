# UX research: consistency pass

Date: 2026-12-07. Builds on [byto_research.md](byto_research.md) (competitors) and [design-research.md](design-research.md) (child UX evidence). Only the consistency question is new here.

**Method:** web search summaries (pages were not opened in full), plus a scripted style audit and screenshots of the live app at 1280×900 with the seeded demo learner on a throwaway database. No children were tested.

## 1. What outside sources say

| Finding | Source | What we do with it |
|---|---|---|
| Internal consistency (inside one product) helps people predict what will happen and lowers confusion. | [NN/g: Consistency and standards](https://www.nngroup.com/articles/consistency-and-standards/) | One component per job, used on every screen. |
| Functions that repeat across pages should be identified the same way (AA). | [WCAG 2.2, 3.2.4](https://www.w3.org/WAI/WCAG22/Understanding/consistent-identification) | Same label and look for Back, Start, hint and "more". |
| Repeated navigation keeps the same order (AA). | [WCAG 2.2, 3.2.3](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html) | Top bar unchanged; page header, actions and footer keep one order. |
| Children's reading and motor skills differ by age band; under 9, small targets and dragging are hard. | [NN/g: physical development](https://www.nngroup.com/articles/children-ux-physical-development/), [NN/g: cognition](https://www.nngroup.com/articles/kids-cognition/) | 48px targets, short words, tap rather than drag. |

I found no study that measures visual consistency for children aged 8 and up specifically. Applying the general heuristic to them is a judgement.

## 2. What the audit found

**Colour in code.** Learner screens use tokens almost everywhere: no Tailwind named colours and only a handful of raw hex values outside the landing page. The "messed up colour" feeling comes from how tokens are used:

- Two near-identical pale blues (`#F3F8FE`, `#EAF4FF`) used interchangeably for panels, chips, cards and selected states.
- A blue gradient on some headers and panels, flat panels on others.
- Amber on things that are not rewards: "Sign in to save", "Free Sample", locked-lesson text, validation errors, the remove button, the "rushed guess" cards, the Saved filter.
- Token names `mint` and `oops` now point at blue and pale blue, so "done" and "selected" blur together.

**Components by screen**

| Screen | Header | `h1` | Main button | Cards |
|---|---|---|---|---|
| Dashboard | gradient panel, left | 36px | 56px tactile | cloud, 24 |
| Pick a path | none, centred | 48px | tabs only | cloud, 32 |
| Course | cloud panel | 36px | 50px flat | cloud 32, some bordered |
| Lesson | gradient panel | 36px, hidden on 3 of 4 steps | 56px tactile | cloud 32, white 24, amber 28 |
| Logic Lab | gradient panel | 48px | 48px flat | 16, 24 and 32 mixed |
| Awards | gradient panel | 48px | 44px and 48px flat | dashed and double borders |
| Guides | none, centred | 48px | white tiles | cloud 32 |
| Sign in | side panel | 24px | 50px flat | white 24 |
| 404 and error | bordered gradient card | 36px | outlined pills | bordered |

Also: three selected-state styles (solid blue, pale blue with ring, pale blue with bottom edge), two disclosure styles, three input styles.

**Words on screen** (script count): Dashboard 42, Paths 31, Course 202, Lesson Watch 134, Logic Lab 199, Awards 182, Guides 236.

**Content.** Logic Lab titles show raw backticks. Mission text is written in code terms. Three lesson texts mention parents.

**Found on the way, not changed** (auth and data are out of scope): "Try the demo learner" fails on the current local database with "Invalid email or password", because demo accounts are only created in an empty database. The sign-in panel said "No email needed" while the form requires an email.

## 3. Conclusions

1. The palette is right; the rules for using it are missing. Give each colour one job.
2. Consistency needs shared code, not more guidelines: header, buttons, tabs, cards, status screens in one file.
3. Text should shrink most on Logic Lab, Course and Awards.

## 4. Test next with children

Can an 8 or 9 year old, unprompted: start the next lesson, tell which Logic Lab level is selected, find the hint, and say what the amber things mean?
