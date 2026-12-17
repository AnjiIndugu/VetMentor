# VetMentor legacy audit

P1 records the original single-file app before the requested Sim-tab removal. The workspace contains `VetMentor.html.html` at its root, rather than `legacy/VetMentor.html` as described in the task. The original app was 6,633,404 bytes with about 231,899 JavaScript bytes; after removal it is 6,606,157 bytes with about 205,722 JavaScript bytes. The original app had nine tabs; the standalone Sim tab and its environment/virtual-lab implementation have since been removed, leaving eight. The Breeding cross simulator and Rations tools remain. The embedded `DATA` and `IMGS` blocks were preserved.

## Tabs and sub-tabs

| Main tab | Sub-tabs, filters, or views |
| --- | --- |
| Home | No sub-tabs. Home includes global search, a daily disease case, quick links, and a topic directory. |
| Breeds | Species filters: Cattle, Buffalo, Goat, Sheep, Poultry, Pig, Horse, Dog, and Cat. A Classification chart is also reachable from the topic directory. Breed views include search, category filters, grid/list views, and detail pages. |
| Drugs | Library; Dose helper; Interactions; Withdrawal. |
| Rations | Formulate & test; Formulas; Lab tests; Feed database; PDF recipes. |
| Breeding | Cross simulator; Formulas; My developed breeds; Inventory. |
| Sim (removed) | Before removal: species selectors for Cattle, Buffalo, Goat, Sheep, Poultry, Pig, Horse, Dog, and Cat. |
| Diseases | Symptom search; Vaccination & treatment. |
| Community | Newest; Top voted; Unanswered. These sort/filter questions. |
| More | Quiz; Image quiz; Flashcards; Compare; Bookmarks & notes; Herd project; My inventory; Settings. |

## Content counts

| Content | Count |
| --- | ---: |
| Breeds — Cattle | 77 |
| Breeds — Buffalo | 29 |
| Breeds — Goat | 53 |
| Breeds — Sheep | 65 |
| Breeds — Poultry | 50 |
| Breeds — Pig | 30 |
| Breeds — Horse | 30 |
| Breeds — Dog | 58 |
| Breeds — Cat | 28 |
| **Breeds total** | **420** |
| Drugs | 291 |
| Diseases | 435 |
| Vaccination rows | 116 |
| Feed records (`feeds`) | 37 |
| Extra feed records (`feedsX`) | 86 |
| Recipes | 28 |
| Breed photos (`IMGS`) | 420 |
| Other embedded reference images (`DATA.img`) | 14 (7 genetics-guide pages and 7 nutrition pages) |
| **Embedded images total** | **434** |

## Calculators and tools

- **Home:** global search across breeds, drugs, diseases, and feeds; daily disease case with reveal/open actions; resume last tab.
- **Breeds:** species and category filtering, text search, grid/list views, breed detail/reference pages, bookmarks, breed comparison, and classification chart.
- **Drugs:** searchable formulary; dose helper (species, body weight, optional concentration); interaction checker (up to four selected drugs, text-match based); withdrawal-period date calculator.
- **Rations:** ration formulator with feed selection, ration presets, nutrient checks, automatic balancing/best-mix, and fit-to-appetite scaling; feed database search; recipe loading; nutrition formula cards; lab tests against BIS cattle-feed specifications; drinking-water TDS and selected-substance limit checks. Recipes also expose poultry practical-diet and compound-feed tables.
- **Nutrition formula cards (31):**
  - *Proximate analysis & carbohydrates:* Moisture % and Dry matter %; Crude protein (CP); Nitrogen-free extract (NFE); Van Soest detergent partitioning; Non-fibre carbohydrates (standard and adjusted); Physically effective fibre (peNDF).
  - *Digestibility, marker & in sacco:* Apparent and true digestibility; Nitrogen balance; Indicator (marker) digestibility; Lucas corrected digestibility; Grazing intake by external marker (Cr2O3); In sacco disappearance, potential and effective degradability.
  - *Energy, metabolism & protein models:* TDN and Nutritive ratio; Energy conversions; Brouwer heat production; Basal metabolism & maintenance nitrogen; Gaines 4% fat-corrected milk (FCM); Early lactation DMI (weeks 1–10); ME for maintenance and lactation (MJ); Tissue gain/loss, ration energy density, forage DM; Protein models: AFRC and ARC.
  - *Equine energy & protein:* Equine maintenance DE and growth/work/lactation; Lactating mare DE and CP; Hourly work energy.
  - *Poultry energy & protein:* AMEn and calorie:protein ratio; Laying hen energy; Growing chick daily protein.
  - *Dogs & cats:* Dog energy and protein.
  - *Rations & minerals:* Concentrate/roughage split (cattle); Mineral source required; Urea-molasses straw treatment (per 100 kg straw).
- **Breeding:** cross simulator, developed-breed creator and inventory, guide pages, and quick offspring breeding-value predictor.
- **Genetics formula cards (20):**
  - *Phenotype & variance:* Phenotypic value and variance; Population mean for a single locus; Additive & dominance variance (single locus).
  - *Breeding value & merit:* Breeding value (BV) from progeny; EBV from own performance; Progeny difference (EPD/PTA) and expected offspring BV.
  - *Heritability & repeatability:* Heritability from relatives; Narrow and broad-sense heritability; Repeatability and Lush’s MPPA.
  - *Crossbreeding & heterosis:* Heterosis %; Expected crossbred performance (2-breed and 3-breed terminal); Retained heterosis (rotation, composite).
  - *Selection & genetic gain:* Response to selection (breeder’s equation); Annual genetic gain.
  - *Correlations:* Correlated response and phenotypic correlation.
  - *Inbreeding & population:* Wright’s inbreeding coefficient (one path); Effective population size and ΔF; Hardy–Weinberg: carrier frequency.
  - *Qualitative inheritance:* Cross combinatorics (n independent gene pairs); Linkage: map distance, coincidence, interference.
- **Removed standalone Sim tab:** animal/environment scenario model; simulated ration/feed and health projections; virtual lab with activity/hydration controls and a 3D viewer. Shared ration preset data and helpers remain for the Herd project and Rations tools.
- **Diseases:** symptom/sign search and matching; species-filtered vaccination and treatment view; disease details. More also has a disease-diagnosis quiz.
- **Community:** local question-and-answer board with search, sorting, voting, answers, and accepted-answer state.
- **More:** disease quiz; breed-image quiz; spaced-repetition flashcards; comparison of breeds, drugs, and feeds; bookmarks and notes; herd/project report and copy; inventory; settings/theme and saved-data reset.

## Technical inventory and problems

- **Repeated function declarations:** 12 names appear more than once in the inline JavaScript. For duplicate declarations at the same script scope, the last declaration is the one used. Counts: `nav` ×3, `head` ×3, `home` ×4, `breeds` ×2, `blist` ×2, `breedDetail` ×2, `dis` ×3, `dsearch` ×2, `discard` ×3, `vaxView` ×2, `themeSet` ×2, and `authUI` ×2. After Sim removal, the file contains 208 function declarations across 190 distinct names.
- **Inline event attributes:** 119 raw `onclick=` occurrences in the file, including event-handler markup inside generated HTML templates.
- **`innerHTML` assignments:** 45 raw assignments in the inline JavaScript source.
- **`localStorage` keys:**
  - `vm2` stores the serialized saved-state object `ST`. Its initial fields include `inv`, `dev`, `qa`, and `quiz`; initialization also ensures `bm`, `notes`, `recent`, `fc`, `fcs`, `iq`, and `farm`. The `me` field is also used for the local display name.
  - `vm-theme` stores the selected theme.
  - `vm-last` stores the last non-home tab.
- The UI and data are embedded in one HTML file, and most rendering is performed by string templates assigned through `innerHTML`. The formula runner evaluates source-defined expressions with `Function()`.
- Google Fonts are fetched from Google Fonts; the optional Supabase client is loaded from jsDelivr.

## Unclear or unresolved

- The requested source path/name does not match the workspace file name. Confirm whether the later migration should use `VetMentor.html.html` or rename/move it to `legacy/VetMentor.html`.
- Supabase configuration (`SUPABASE_URL` and `SUPABASE_ANON_KEY`) is blank in the file. Login and cross-device sync therefore need external project configuration; the community board explicitly says it is stored only in this browser.
- The visible Rations tabs omit “Standards & tables,” but legacy `stdUI()` code and an internal `std` route remain. The visible More tabs omit “Reference library,” but legacy `refUI()` code remains in the sub-view map. The product decisions in the Copilot instructions explicitly keep both out of navigation.
- There is no `package.json` in the workspace, so an `npm run check` script does not exist yet.
- The counts above describe the current file, except the P1 content inventory, which records the original source before the Sim-tab removal. Source-occurrence counts include generated-template markup; they are not browser-runtime counts of rendered handlers or assignments.
