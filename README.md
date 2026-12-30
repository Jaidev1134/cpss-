# Aptitude Lab — independent educational practice

A sky-blue and white browser-based collection of original aptitude exercises, designed for accessible practice rather than reproducing or predicting any official selection examination. This project is not affiliated with DRDO, the Indian Air Force, or an examination authority. No official CPSS/PABT test items, screens, software, hardware calibration, scoring weights, norms or cutoffs are reproduced. It does not determine selection readiness or predict passing.

## Run locally

Requires Node.js 20 or later. No external packages, accounts or build tools.

```sh
npm start
# open http://127.0.0.1:4173
npm test
npm run check
```

Windows: double-click `Start App.cmd`, or open a terminal in the repository and run `npm start`. Keep the terminal open while using the app. If the port is occupied, set PORT to another number, then open that address. Ctrl+C stops the local server. All assets are in `public/`. Vercel: import the repository, use Other/static as the framework, no build/install command, output directory `public` (included config).

## Exercise design and evidence

The official [DRDO product description][1], [DRDO technical brochure][2], and [2025 Technology Focus overview, page 6][3] describe the broad cognitive, psychomotor and concurrent-task abilities assessed. They do not supply usable item-level official scoring, test forms, thresholds or validation distributions. Our original drills therefore use general skills, not an asserted official battery or reproduction. [PIB's historical release][4] provides background on CPSS replacing PABT; [IAF AFSB guidance][5] and [UPSC CDS notification, p.19][6] describe the once-only rule for the official flying aptitude test, not these unrestricted educational drills.

| Module | Original design and rationale | Evidence/limits |
|---|---|---|
| Instrument literacy | Original heading, indicated airspeed, pressure altitude, vertical speed and attitude diagrams with explanations. Understand displayed quantities, not flight operations. | [FAA Pilot's Handbook of Aeronautical Knowledge][7] for civil terminology and instrument interpretation. [DefenceXP][10] is background only, not authoritative for gauge units. |
| Spatial reasoning | Clockwise rotations, marked-square orientation, and relative compass directions; no borrowed questions. | Broad cognitive domain [1–3]; generic spatial aptitude as discussed in [8–9]. |
| Numerical reasoning | Randomized arithmetic, ratios, and arithmetic progressions. | Broad reasoning domain [1–3]; original practice questions without claims of official content. |
| Visual memory | Memorize a randomized symbol sequence, then recognize it. | Broad cognitive domain [1–3]; [9] general aviation aptitude research, not CPSS validation. |
| Color interference | Identify ink color vs mismatched printed word. | Generic attention/interference exercise inspired by broad cognitive domain [1–3]; it depends on color perception, not a color-vision test. |
| Size and time estimation | Compare lengths and estimate an unlabelled visual interval. | General visual/numerical estimation; not an official-format claim [1–3]. |
| Reaction and vigilance | Random delay and GO signal, recording hit, missed response or early response. | Broad psychomotor domain [1–3]; not a calibrated hardware or clinical reaction test. |
| Pursuit tracking | Follow a smooth abstract target with pointer or keyboard on a normalized canvas. | Broad psychomotor domain [1–3]; original path and interface, no flight simulation. |
| Divided attention | Same abstract tracking plus separate intermittent cue responses, with independent measures. | Concurrent-task domain [1–3]. [8–9] contextual validity literature, not validation of this implementation. |

Difficulty changes number of quiz items, timed question limit, memory exposure and tracking target speed. Different modules use different difficulty parameters. Practice quiz mode reveals immediate feedback; timed quiz mode limits response time, then reviews after completion. Reaction and tracking modes use different durations/windows; scores are for practice within the same configuration only.

## Timed challenge (CPSS-oriented exercises)

Timed challenge is now the default on the nine original exercises; relaxed Practice remains available. These are deliberately chosen independent practice targets, **not official CPSS timing**. The deadlines start only when the question is shown, not while a memory or time-estimation stimulus is presented. First answer locks in, 1–4 keys or mouse/touch can be used, and expiry automatically records a miss and advances. No live correctness feedback in timed quizzes.

| Exercise | Easy | Medium | Hard |
|---|---:|---:|---:|
| Instrument literacy | 10 s | 7 s | 5 s |
| Spatial reasoning | 10 s | 7 s | 5 s |
| Numerical reasoning | 15 s | 10 s | 7 s |
| Visual memory (answer) | 6 s | 4 s | 3 s |
| Color interference | 5 s | 3 s | 2 s |
| Size and time estimation (answer) | 8 s | 5 s | 3 s |
| Reaction and vigilance | 1000 ms | 750 ms | 550 ms |
| Pursuit / divided attention | 30 s, target ×1.15 | 30 s, target ×1.25 | 30 s, target ×1.35 |
| Divided attention cue | 1100 ms | 850 ms | 650 ms |

Timed records use a new practice protocol so they cannot be compared directly with older, slower exercises. The ten SSB reference activities retain their existing session structure and timings, including count-up timers and self-submitted recall/serial-subtraction responses.

## Metrics and limitations

- Quiz accuracy = correct / all completed or timed-out items × 100. Median correct response time uses only correct items and excludes memorization/interval presentation.
- Reaction: one hit, miss, or false start per trial. Median response time uses successful hits only. No results are weighted into a composite score.
- Tracking: each sample computes Euclidean cursor-target distance in normalized x/y coordinates, divided by √2; displayed mean error is ×100 (% of maximum normalized diagonal distance). It is not in pixels, degrees or physical distance. Lower is better. Samples occur approximately every 50 ms, subject to frame scheduling.
- Divided attention: same tracking metric plus cue hits, cue misses, false presses and median hit response in ms. The metrics are not combined.
- Browser clocks, display refresh, background tabs, touch/mouse hardware, input latency and viewport aspect ratio affect results. Compare only the same module, difficulty, mode, control type, device and environment; no clinical calibration or official interpretation is warranted.
- No backend, logins, synced accounts or analytics. Local browser storage retains up to 200 completed records; export JSON to preserve a copy. Clearing browsing data removes history. No data is uploaded. Different origins (localhost and Vercel) store data separately.
- This is a practice tool, not a substitute for official guidance. No claim of item equivalence, prediction, normative rank or official accuracy can be made.

## Source review

Official sources are preferred; independent candidate guides are secondary context. Coaching [Centurion][11] and [DefenceXP][10] give unverified and sometimes inconsistent timing/count claims, which were **not** implemented as official rules. [Wikipedia][12] is secondary historical context only. [Pilot's Compass][13] expressly describes independent practice rather than a verified official test. [Illustrative YouTube video][14] is contextual only: no questions, interface or audiovisual content was copied. General peer-reviewed aptitude studies [8–9] motivate skill practice but do not establish CPSS validity or scoring, nor this app's validation.

See [SOURCE_REVIEW.md](SOURCE_REVIEW.md) for the extended source-by-source review.

References (reviewed as part of the December 28, 2026 project; external sources may change):

[1]: https://drdo.gov.in/drdo/en/offerings/products/computerized-pilot-selection-system-cpss
[2]: https://www.drdo.gov.in/drdo/sites/default/files/inline-files/CPSS.pdf
[3]: https://www.drdo.gov.in/drdo/sites/default/files/technology-focus-documrnt/TF_MarApr2025.pdf#page=6
[4]: https://www.pib.gov.in/newsite/PrintRelease.aspx?lang=2&reg=48&relid=112177
[5]: https://careerairforce.gov.in/air-force-selection-board-afsb-testing
[6]: https://upsc.gov.in/uploads/2026/09/Notif-CDSE-I-27-Engl-02122027.pdf#page=19
[7]: https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak
[8]: https://pubmed.ncbi.nlm.nih.gov/11539171/
[9]: https://doi.org/10.1111/ijsa.12258
[10]: https://www.defencexp.com/explained-all-about-iaf-cpss-test-how-to-practice/
[11]: https://www.centuriondefenceacademy.com/ssb-coaching/cpss-coaching/
[12]: https://en.wikipedia.org/wiki/Computerised_Pilot_Selection_System
[13]: https://thepilotscompass.com/blog/cpss-test-computerised-pilot-selection-system
[14]: https://www.youtube.com/watch?v=zgZAEJEwlok

## Additional SSB cognitive practice (local preview)

The requested Sustained section includes ten activities. The public [FaujiPrep practice page](https://faujiprep.app/practice/cognitive-tests.html) and [reference repository](https://github.com/ravilpatel/FaujiPrep) were audited for exact session structure. The reference repo was cloned separately for inspection; its unlicensed source code, fixed passages and audio files are not redistributed here. The three passage sets are independently authored and fixed across repeated attempts. Numerical and shape stimuli, patterns and tones are original or generated.

| Exercise | Test / practice configuration |
|---|---|
| [Attention to Detail](https://faujiprep.app/practice/Sustained/attention-detail/) | 30 / 10 randomized stimuli. F: red border, blue fill; J: blue border, red fill; otherwise no response. Inter-stimulus delay 800–2500ms, visible 700–1500ms. No live correctness feedback. |
| [Numerical Count](https://faujiprep.app/practice/Sustained/numerical-count/) | 24 / 10 random rounds, count 4–6 repetitions of a digit. 800–2200ms gap; 700–1400ms visible. |
| [Shape Reflex](https://faujiprep.app/practice/Sustained/shape-reflex/) | 28 / 10 random rounds, F for circle and J for square. 800–2300ms gap; 700–1300ms visible. |
| [Cancellation](https://faujiprep.app/practice/Sustained/cancellation-drills-1.html) | Independent 10×10 prime (2,3,5,7 from digits 1–9) and vowel grids. Random generation; start, check, reset, new grid and independent count-up timers. |
| [Passage 1](https://faujiprep.app/practice/Sustained/passage-comprehension-1.html), [2](https://faujiprep.app/practice/Sustained/passage-comprehension-2.html), [3](https://faujiprep.app/practice/Sustained/passage-comprehension-3.html) | Each has fixed original passage and seven fixed questions, 110 seconds reading and 25 seconds per question. |
| [Serial subtraction](https://faujiprep.app/practice/Sustained/serial-subtraction-1.html) | Three fixed start/step pairs; enter ten values comma-separated, check separately, no artificial time limit. |
| [Auditory 2-back](https://faujiprep.app/practice/Sustained/audio-detail/) | 30 / 12 randomized tone stimuli, F on 2-back match, two warm-up stimuli, five original synthetic tones; 900–2300ms gap, 800–1400ms visibility, additional 1250ms gap. |
| [Visual pattern recall](https://faujiprep.app/practice/Sustained/visual-pattern/) | Both modes progress through 3 easy (4×4, 5–7 marked cells, 2000ms), 4 medium (5×5, 8–11, 2500ms), and 5 hard rounds (6×6, 12–15, 3200ms). One combined result after all 12. |

No linguistic ability tests or standalone visual N-back have been added to this reference section. Exercise counts and timing are based on the public reference workflow, not verified official selection assessment specifications. New sustained-protocol records are separate from earlier practice configurations for comparison. Shared history and existing CPSS activities otherwise remain intact.

## Practice evaluation

Every result displays an explanation of the recorded metrics, previous and personal-best values from matching module, level, mode, input and section, and actionable advice tied to errors and speed/accuracy trade-offs. The initial 80% review-versus-repeat branch is a disclosed practice heuristic, not an established norm or cutoff. Comparison does not identify the physical device automatically; repeat under the same conditions. Faster responses alone do not indicate improvement if accuracy falls. This system is independent and cannot predict official selection results.


## Additional cognitive skills (original timed practice)

These eight new exercises are a separate group beneath the ten Sustained drills. FaujiPrep lists these categories as **coming soon**; no released implementation was available to clone. The following independently designed drills draw on established general cognitive task paradigms, not private assessment content.

| Skill | Original activity and evidence | Per-response time: easy / medium / hard |
|---|---|---|
| Space perception | Relative position on an abstract grid, with both landmarks randomized and mixed A-from-B / B-from-A questions every session; [visual cognition research](https://pubmed.ncbi.nlm.nih.gov/28734164/) | 5 / 4 / 3 s |
| Visualisation | Rotated asymmetric cell patterns; [mental rotation research](https://pubmed.ncbi.nlm.nih.gov/28734164/) | 10 / 7 / 5 s |
| Form perception | Exact match among one-cell differences; [NIH Toolbox visual reasoning](https://nihtoolbox.org/domain/executive-function/) | 8 / 5 / 3 s |
| Perceptual speed | Same/different symbol strings; [NIH Toolbox pattern comparison](https://nihtoolbox.org/test/pattern-comparison-processing-speed/) | 3 / 2 / 1.5 s |
| Map memory | Memorise an abstract neighbourhood landmark grid, then recall a cell. Practice has a manual Ready button; timed exposure is unchanged; [Corsi block memory paradigm](https://www.psytoolkit.org/experiment-library/corsi.html) | 7 / 5 / 4 s |
| Working memory | Recall a generated sequence backwards: Easy 3–4 digits; Medium 4–5 digits and letters; Hard 5–6 digits, letters and symbols; [NIH Toolbox working memory](https://nihtoolbox.org/domain/working/) | 8 / 6 / 4 s |
| Selective attention | Central arrow amid distracting arrows: 5 Easy, 7 Medium, randomized 5/7/9 Hard; [NIH Toolbox flanker description](https://nihtoolbox.org/test/flanker-inhibitory-control-and-attention-test-age-12/) | 2.5 / 1.8 / 1.2 s |
| Auditory discrimination | Same/different pitch using original synthesized tones; [working memory and auditory discrimination research](https://pubmed.ncbi.nlm.nih.gov/30306828/) | 3 / 2 / 1.5 s |

Each timed drill has 10, 12 or 15 rounds by difficulty (six in relaxed practice), automatic timeouts, answer review and shared local history. Keyboard number keys and mouse/touch work, with F/J for two-choice exercises. Stimulus presentation is separate from the answer timer. All time targets and scores are independent practice settings; no standardized, clinical or military selection threshold is asserted.

Official context: [DRDO April 2023 newsletter, p.8](https://drdo.gov.in/drdo/sites/default/files/newsletter-document/NL_Apr2023.pdf#page=8) confirms a computerized cognitive battery comprising eight cognitive abilities was handed over to Army and Navy. [DRDO March–April 2025 Technology Focus, p.8](https://www.drdo.gov.in/drdo/sites/default/files/technology-focus-documrnt/TF_MarApr2025.pdf#page=8) describes audiovisual testing and standardized items, but does not publish actual forms or scoring norms. [UPSC's December 2026 NDA notification, p.58](https://egazette.gov.in/WriteReadData/2026/278759.pdf#page=58) continues to describe Stage I as OIR and PP&DT; the suggested CSSS/OPAM format should not be treated as universally implemented. OPAM is a separate personality-assessment concept, not these cognitive drills. [FaujiPrep category list](https://faujiprep.app/practice/cognitive-tests.html) is an independent reference, not official evidence.

### December 29 feedback refinement

Active question views use compact responsive patterns, two-column choices, and compact controls. Cancellation grids and subtraction sequences appear one at a time without changing the two-grid or three-sequence scoring/session structure. Practice answer deadlines are removed; reflex practice uses manual advancement, passage practice allows self-paced reading and responses, and CPSS reaction practice leaves GO on screen until answered. The timed reflex cue and memory exposure windows, timed passage limits, and actual question counts remain unchanged. Map Memory practice can show the map indefinitely until **Ready · Show question**; its timed exposure is unchanged. The compact layouts and changed practice protocols keep old records intact while evaluating new sessions against the new protocol, so reduced scrolling cannot distort earlier comparisons. Compact views are designed for commonly sized desktop and phone screens; the long passage can scroll in its own reading area and tiny screens may still require scrolling rather than making text unreadable.


## Extended aptitude practice (11 additional exercises)

The four user-supplied illustrated/handwritten format notes are **unverified**, not official test specifications. The extension uses independent, procedurally generated questions and original diagrams, never copied official forms. It is available under SSB practice → Extended aptitude practice. Existing 27 exercises remain; total 38. No personality questionnaire or profiling is included.

| Exercise | Timed challenge (configurable practice settings) |
|---|---|
| Paper Folding | 40 items, 30s each by default; 1–3 folds, punched-paper result, four options. |
| Figure Classification | 40 items, 30s each; three figures share a property, one differs. |
| Rapid Visual Matching | 40 items, 3s each; five visual options. |
| English Aptitude | 60 grammar and usage items, 20s each; independent prompts, not a vocabulary bank. |
| Route & Distance | 8 maps × 10 questions, 90s per map; shortest route, distance and detours. |
| Alphabet Mapping | 3 maps × 10 route questions, 60s per question by default; 26 lettered entrances, nine numbered huts, blocked roads and a unique open route. |
| Picture & Word Memory | 20 picture exposures (two per four-second word), letter counts, then yes/no picture and word recognition. |
| Cue–Target Letters | 60-letter stream, 1s per stimulus by default; respond only to target immediately after the cue. |
| Target Letter Vigilance | 10-minute stream, 1s default stimulus interval; target hits, misses and false responses. |
| Figure Formation | 24 items, 8s each; determine which piece is not used in the original target assembly. |
| Auditory Word Recall | 18 rounds, 8s response target; hear four words and identify three among twelve. Uses original bundled synthesized MP3 word clips, independent of installed browser voices. |

Relaxed practice offers short sessions without answer deadlines. Letter streams have manual advancement, and picture presentation uses a manual second-picture button. Challenge timings are editable; the notes differ on some timings, so these are disclosed defaults for independent practice. All results are local practice metrics, never a selection score. Keyboard and pointer/touch controls are available.

## Coordination and visual interpretation update

The home practice section now includes independent dual-axis coordination, moving-target
interception, dynamic size judgment, visual search, and a dedicated multi-instrument
interpretation activity. These are original general aptitude exercises using randomly
generated stimuli, not official test content or a copy of a selection battery.

- Pursuit and divided attention have keyboard speed settings and mouse/touch controls.
  Divided attention records separate cue hits, misses, incorrect responses, early
  responses and median response time. Dual-axis coordination requires both positions
  to match simultaneously. It does not simulate real pedals or hardware.
- Motor Practice is self-paced; Challenge begins with a self-paced familiarisation
  and follows with three 60-second scored rounds. Results show each round, best
  practice round (lowest mean tracking error or highest exercise accuracy), spread,
  time in target zone, response time and errors as applicable. Scores are local-only
  practice metrics, never official scoring or pass predictions.
- Multi-instrument interpretation uses six simplified educational displays, with
  questions combining randomized readings. Visual memory includes original mixed
  letter/digit items; relaxed memory exposure stays until Ready. Color interference
  alternates between word and ink rules. Timed cognitive answers remain locked;
  exercise-specific practice timing is not an official timing specification.
- Keyboard sensitivity and game protocol changes are isolated in history comparisons.
