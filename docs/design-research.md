# Designing for ages 8+: what the evidence says

Honest status labels:
- **Sourced** = a source I opened or got a summary of in a web search this session. Link given.
- **Standard** = a published W3C/WCAG rule. Well known; linked, but I did not re-read the page this session.
- **Judgement** = my design decision. Not proven. Test it with real kids.

Most "kids UX" evidence is small-sample and older. Where it is thin I say so.

## 1. Touch targets

- **Sourced.** NN/g's article on children's physical development recommends targets about 2 cm × 2 cm for young children, about 4 times the 1 cm × 1 cm used for adults, and says more advanced interactions are feasible from about age 9, and by about 11 children can use the same range as adults. The search result did not say exactly which ages the 2 cm figure covers, so treat it as guidance for the youngest users. [NN/g: children's physical development](https://www.nngroup.com/articles/children-ux-physical-development/)
- **Sourced.** An academic study found children have more difficulty with touch than adults because of target size and location. [Woodward et al., CHI 2016](https://init.cise.ufl.edu/wp-content/uploads/sites/378/2017/05/Woodward-et-al-CHI2016_0.pdf)
- **Standard.** WCAG 2.2 SC 2.5.8 (AA) asks for at least 24×24 CSS px; SC 2.5.5 (AAA) asks for 44×44. [W3C 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum), [W3C 2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced)
- **Judgement.** Main action 56px, everything else 48px, floor 44px, 8px gaps. Our learners are 8+, so we sit between "young child" and "adult" guidance.

## 2. Reading level and text size

- **Sourced, and mixed.** Evidence does not support one magic size. A PLOS ONE study of 100 second and fifth graders found age-dependent effects: for second graders smaller font and longer lines lowered comprehension, for fifth graders smaller font did not. [PLOS ONE 2013](https://doaj.org/article/4b393b5e9f87496da73aa680a5986392) Hughes & Wilkins found spacing and x-height matter more than point size alone for distance reading; this is about classroom books, not screens. A later study suggests typefaces "designed for children" may not help and a plain face (Verdana) read faster than Sassoon Primary for ages 7-9. (Wilkins et al., 2009; known only from a search summary, paper not opened)
- **Standard.** WCAG 3.1.5 (AAA): provide simpler content if text needs reading ability beyond lower-secondary level. WCAG 1.4.4: text must resize to 200%.
- **Judgement.** Floor 14px for anything a child must read. 17px UI, 19px lesson text, line height 1.6, line length ≤ about 60 characters, Nunito stays (round, plain, not a gimmick "kids font"). Instruction sentences ≤ 12 words, one idea per line. Target US reading grade 3-4 for instructions; this is my target, not a standard.

## 3. Colour contrast

- **Standard.** WCAG 1.4.3: 4.5:1 for normal text, 3:1 for large text (≥24px, or ≥18.66px bold). WCAG 1.4.11: 3:1 for the boundary of UI controls and meaningful graphics. [W3C 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum), [W3C 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast)
- **Judgement.** Contrast is calculated for every token in `docs/design-system.md`. Gold is fill-only because yellow cannot carry white or gold text. Soft pastel surfaces are fine because the text on them is dark ink.

## 4. Motion

- **Standard.** WCAG 2.3.3 (AAA) lets users turn off non-essential motion; 2.2.2 requires a way to pause moving content that lasts over 5 s; honour `prefers-reduced-motion`. The app already does both a media query and `data-reduced-motion`.
- **Judgement.** Motion is for cause and effect (press, pop, fill), 150-500 ms, played once. No looping animation next to a task. Byto may wave once; not on a loop.

## 5. Feedback and rewards

- **Sourced.** Mueller & Dweck (1998), JPSP 75(1): fifth graders praised for intelligence later chose easier tasks and did worse after failure than children praised for effort. Lab study; later growth-mindset interventions have mixed results, so treat as direction, not proof. [paper PDF](https://www.columbia.edu/cu/psychology/courses/3615/Readings/Mueller_Dweck.pdf)
- **Sourced.** Hanus & Fox (2015), Computers & Education 80: in a 16-week classroom study (two courses), a version with badges + leaderboard showed lower intrinsic motivation, satisfaction and exam scores than one without. About 70 students, so suggestive only; adult students, not children. [summary](https://pmc.ncbi.nlm.nih.gov/articles/PMC8916940)
- **Sourced.** UK ICO Children's Code, standard 13 (nudge techniques): don't use psychological nudges to push children to weaken privacy or extend use; wellbeing nudges such as breaks are encouraged. The ICO games guidance flags fear-of-missing-out tactics and randomised rewards. I did not find an ICO statement specifically on streaks. [ICO standard 13](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/)
- **Judgement, built on the above.** Sparks reward doing and trying (effort, steps), not being right first time. No leaderboards, no losing Sparks, no "streak lost" guilt, no random rewards, no timers on rewards. Praise names the action ("You spotted the real problem!"), not the child's ability ("You're so smart!").

## 6. Progressive disclosure

- **Sourced.** NN/g: show the few most important options first, hide advanced ones, and make the path to more obvious. [NN/g](https://www.nngroup.com/articles/progressive-disclosure/)
- **Judgement.** One task per screen, with at most 1 primary action. Extras (hint, example, "why?") sit behind a labelled button. Dashboard shows "next step" first; everything else is one tap away. NN/g tested children 3-12 on websites; the findings on reading and scrolling are in [NN/g children's websites](https://nngroup.com/articles/childrens-websites-usability-issues) (I only saw excerpts).

## 7. What we have not tested

No evidence here is from Byto's own learners. Before calling any of this "proven", run a 5-kid session on the dashboard and one lesson (see the case-study outline, "What is next").
