# Handoff: Sơ Yếu Lý Lịch

## 1. What the player asked for
A Vietnamese life simulator, as rigorous as possible, that plays like BitLife:
- choose a **real university** and a **real major**
- work in **private and public** organisations, by real name
- pay **real tax**
- **go into government**, following current Vietnamese law and the real structure of the State
- facts taken from data; where a company has no sourced pay, use the field's average wage adjusted for the company's reputation (requested by the owner)

Working title: *Sơ Yếu Lý Lịch* (the CV form every Vietnamese job seeker fills in). The whole life becomes the lines of that form. Do not rename it "1 in X billion": the original of that name disowns more than 20 lookalikes.

## 2. Status
| Part | State |
|---|---|
| Research (`research/`) | Done, with gaps listed in section 6 |
| Data build (`scripts/build_data.py` to `game/data/`) | Done: 76 universities, 642 majors, 157 employers, 70 jobs, 34 provinces with all 3,321 communes, 77 gifted schools, 46 public high schools, 27 colleges, 30 exam questions, 116 sourced facts |
| `law.js` payslip, pension, unemployment benefit | Done and tested |
| `core, life, school, work, family, state .js` | First draft. They parse and load, but **a life has never been run from start to finish**. Expect bugs |
| `SY.index`, `SY.milestones`, all events | **Missing** |
| Activities, assets and shopping, interface, saving, tests beyond payslips, publishing | **Missing** |

## 3. File map (load in this order)
| File | Contents |
|---|---|
| `law.js` | `SY.LAW` constants; `SY.law.payslip / payYear / pitMonth / pensionRate / dole / prizeTax / annuity` |
| `core.js` | Seeded RNG, `X` text pairs, `M` money, names, `create(opt)`, `log` |
| `life.js` | `G(S)` event helper, `view / choose / enqueue`, `ageUp`, `skip`, money, health, death, random event picker |
| `school.js` | School years, national exam, `chanceOf`, `submitWishes`, university, college, postgraduate |
| `work.js` | Job board, pay, promotion, layoffs, business and its taxes, working abroad, military service, retirement |
| `family.js` | Partner, wedding, children, divorce, `relActs / doRel` |
| `heir.js` | Wills, `estate(S)` by the 2015 Civil Code, `heirs / heirLife` to carry on as a child or grandchild, `tree(S)`. Screens in `ui-family.js` |
| `events/clan.js` | Family stories: 68 questions, 33 of them sequels. A sequel has `chain: 1`, is never drawn at random, and is booked with `go: [years, id]` in a choice or `g.later`. `p.id` is the person it is about and must still be alive. `SY.mourn` books what a death sets in motion. `S.fl.succ` is the child who takes over the shop at retirement (`b.by`) |
| `events/rich.js` | 8 questions for families with `S.fam.q` 6 to 8. `S.fam.q` runs from 1 to 8, named in `SY.CLASS` (core.js): 1 to 5 are the official income fifths, 6 to 8 are estimates from top income shares. Any list indexed by `S.fam.q` needs 8 entries |
| `scripts/stamp.js` | Run by the deploy workflow on its own copy of `game/`: adds `?v=<fingerprint>` to every script, style and data address, so a browser never mixes old and new files. Do not run it on `game/` and commit the result. `SY.mend(S)` in `heir.js` repairs saves that were hurt by such a mix |
| pay data | In `research/jobs.json`, `no_ad_discount` lists the levels that skip the 0.78 job-ad factor (`SY.adK`), because the figure comes from what workers say they earn. `estimate_bands` holds the game's own estimate for a level with no survey. Internship pay per major is the fact `intern_pay` in `research/extra.json`, read as `SY.ECO.intern` |
| `events/study.js` | VinUni, Fulbright, RMIT and BUV: `SY.hol(u)` (config from `holistic` in `research/extra.json`), `SY.applyHol` queues the interview `m_phongvan` in front of `m_nguyenvong`, the offer sits in `S.edu.hol[id]` for that year. `u.sch` is the share of tuition not paid; VinUni's list price is in the data and the 35% comes from `base` (`SY.schOf`). Also merit scholarships (`SY.merit`), the STEM scholarship of Decree 179/2026 (`stem` in extra.json, `m.st` group and `m.sb` higher rate set by the build, `SY.stemBack` on every way of dropping out) and graduate study (`m_sauhoc`, `pg.ft` blocks work). Points and cuts are game estimates, set by simulation so that 100% stays rare |
| `events/exam.js` | `SY.examDay` replaces a bare `sitExam`: base marks, then `m_phongthi` (one bank question per subject and one moment, moving marks through `SY.bump`), then `m_cathi` for police applicants, then the slip. `m_sotuyen` at 17 sets `S.edu.st`; `S.edu.bca.v` is the ministry's test out of 100. Majors with `m.sx` and `m.rg` are for one sex and one half of the country (`SY.mine`). `SY.cadet(u, m)` is true only for police and military places, not for civilian majors at the same schools. Calibrated so about 9% of ordinary police applicants get in |
| `events/turn.js` | Turning points: events with `turn: 1`, left out of the random pool and scheduled by `SY.turnYear` every 4 to 9 years. `SY.ACC` in `life.js` is the share of fatal traffic accidents that stay fatal |
| `events/gifted.js` | `m_chuyen` (school, then class, from `schools.json` `gif[].c` or `SY.NINE`), class stored in `S.edu.cl`; `m_doituyen` for the national olympiad (a class student plays their own subject, others choose); `S.fl.hsg = { s, g, a }`; `SY.hsgOk` (3 years) and `SY.hsgFit(subject, uni, major)` decide direct entry: natural sciences and informatics open every university, social subjects and languages open economics, business and their own fields but not technology or medicine (set by the project owner) |
| `state.js` | Civil service exam, ranks, leadership ladder with condition checklist, public teachers and doctors, officers, elections |
| `firm.js` | Money in and out of a business (`SY.capLim`, `SY.capMove`: in, loan, pay, out; for companies also exp, sb, ss) and the owner's projects (`SY.firmActs`, `SY.FIRM`). Optional fields on a business: `kf` size its capital can carry, `debt`, `tech`, `tm`, `esop`, `ex`, `fr`, `ceo`. Companies have their own cash `fund`, an index fund `sh` with cost `shc`, and `src` for who pays (1 company, 0 owner; read it with `SY.payer`). `eq` includes the fund; money in, loans and kept profit land in the fund and only `exp` turns it into size |
| `officer.js` | Officer careers: command posts 0 to 8 with rank ceilings (`SY.CMD.CAP`), appointment conditions, time at the ministry (`job.ctr`), courses, yearly actions. Senior lieutenant general and above only in ministry posts. Job fields: `cp` post, `cy` years in it, `cc` course, `ctr`/`cty` ministry; `SY.armsFix` fills them for old saves |
| `scholar.js`, `events/scholar.js`, `ui-scholar.js` | University lecturers (`SY.isLec`): papers, consulting, grants, lab, students, titles. `S.sch` is the lifelong record (`n` all, `p` since the doctorate for PGS, `c` since PGS for GS); `job.ti` title, `job.ty` years, `job.lab` {lv,a,dry} end with the job. Minimum record in `SY.SCHNEED` (Circular 116/2026). Yearly time in slots: `SY.schCap`, `S.yr.su`. Misconduct: `SY.schCheat`, `SY.exposed`, 5-year bar `sch.ban`. Late retirement `S.fl.ext`. Pay by degree and title: `SY.LECPAY` (sourced, `e` marks estimated columns) and `SY.lecPay`; `UNIT.gvtu` is a private university lecturer (contract pay, no steps), `job.un` the university id |
| `events/arms.js` | Officer events; the four `m_` ones are queued by `officer.js` |
| `goods.js` | Tables of vehicles (`SY.GOODS`) and property (`SY.PROPS`) with segment `g` 1 to 4, plus upkeep and rent. An area's kind is `prov.z[i][7]`: c, n, v, o, b beach, t hills, i industrial, r countryside. Saves store the area by index, so only append areas |
| `crime.js` | Offences (`SY.CRIME` brackets), traces in `S.sin.l`, yearly risk of exposure (`sinYear`), `SY.trial`, running away, records and their clearing, shady activities (category `sin`) |
| `vice.js` | Banned drugs (category `drug`, always arrested on the spot through `SY.trial` mode `flag`) and theft (category `theft`, may go unpunished but always lowers all four stats) |
| `events/crime.js` | Offers to officials scaled by `SY.power` (flag `br`), temptations for everyone, the summons, prison (flag `jl`) and life afterwards |
| `path.js`, `events/path.js` | Wrong turns. `SY.goWay(S,k)` moves the life onto `S.way={k,a,n}` (gang, bet, drink, drug, camp) for years: yearly toll, own events (flag `wy`), extra death risk (`SY.wayDeath`), a way back (`SY.outP`, `SY.endWay`). `S.jail.w` = 'camp' or 'rehab' means held but not in prison. Class stream `S.edu.cg` 0 top, 1 regular, 2 bottom feeds `SY.lure`, which scales every event flagged `lu`. `SY.lesson` is the closing message, `SY.score` the life score used by the local ranking |
| `events/goods.js` | Events for people who own cars, land and resort homes |
| Property in `acts.js` | `SY.shop(S, p)` and `SY.buy(S, id, how, p)` take a province. Assets have `p`, `z`, `u` (id a loan points to with `as`), `let` (1 let, 0 not, unset = automatic), `farm`. `SY.liveHome` is the home that saves rent. At most `SY.PROPMAX` properties |
| to write | `index.js`, `events/*.js`, `acts.js`, `ui.js`, `index.html` |

`SY.init(D)` must receive:
```
D.prov[]  {vi,en,pop,reg:N|C|S,city,big,zone:1-4,inc,incE,cv,ce,flat,rent1,rent2,com[]}   prov.json
D.uni[]   {id,vi,en,sh,ty:public|private|armed,prov,src,tsrc,hard?,maj:[{c,vi,en,f,cb[],cut,sc,c30,by?,y,t:[min,max],te?}]}   uni.json
D.occ[]   {id,vi,en,f[],ed,pay:{fresher..manager:[lo,hi]},est[]?,gig?,src}   occ.json
D.emp[]   {n,en,k:private|fdi|soe|unit,sec,prov,occ[ids],rp,src,gk}   emp.json
D.gif[], D.high[], D.col[]                   schools.json (3 records to merge)
D.names, D.mort, D.exam, D.state{min,dep}    misc.json (4 records to merge)
D.quiz[]  [q_vi,q_en,options,answer,why_vi,why_en]     D.src[]  [group,vi,en,doc,url,high]
D.empBy   {occId: [employer indexes]}        build this in SY.index()
```
`prov` fields elsewhere are indexes into `D.prov`. `c30` is the cutoff on a 30 scale; `cut` and `sc` are as published (always show those). `by` holds different cutoffs per subject combination. `te`, `est`, `incE`, `gk` mean estimate or general knowledge, not sourced.

### Event format
```js
SY.EV.c_muctim = {
  id:'c_muctim', cat:'edu', a:[6,10], w:1,          // age range, weight (number or (S,g)=>number)
  when:(S,g)=>true, cd:0, max:1, once:true,          // optional
  p:(S,g)=>({who:g.newName('F')}),                   // random parameters, drawn once
  t:['Mực tím','Purple ink'],
  d:(S,g,p)=>g.X('Bạn làm đổ mực lên áo {n}.','You spill ink on {n}.',{n:p.who}),
  law:['Căn cứ ...','Under ...'],                    // optional legal note shown under the text
  c:[ {l:['Nhận lỗi','Own up'], s:null, f:(S,g,p)=>{ g.fx({rep:2,joy:-1}); return ['...','...']; }} ]
};
```
Without `c`, the event is passive: `f(S,g,p)` returns one log line. The text a choice returns goes into the life log, so it must make sense on its own. `milestone:true` keeps an event out of the random pool. `ui:'subjects'|'exam'|'wishes'|'quiz'` opens a special screen instead of choices.

## 4. Design
**Main loop.** Big "+1 tuổi" button; each year adds log entries and 0 to 2 decisions. "Tua nhanh" skips to the next decision (`SY.skip`). Four stats: Sức khỏe, Tinh thần, Học lực, Uy tín. Four tabs: Học và việc, Tài sản, Quan hệ, Hoạt động.

**Start.** Random birth (weighted by province population) or custom: name, sex, province and commune, family income group. Continue a saved life. VI/EN toggle.

**Must-have screens**
1. Exam subjects at 17: Toán and Ngữ văn plus two electives; show which combinations open up.
2. Exam result slip, then **university wishes**: search, filter by field, region and "đủ điểm", each row showing major, school, published cutoff with its scale, tuition compared with family income; up to 15 ordered wishes; the highest one you qualify for wins.
3. Job board with real employers, gross and net pay, odds; separate tabs for public service units and civil service openings.
4. **Payslip**: gross, BHXH 8%, BHYT 1.5%, BHTN 1%, deductions, taxable income, tax per bracket, net.
5. Civil service exam: 5 random questions from `D.quiz` for round 1 (3 right to pass), then `SY.civilExam`. Show the explanation after each answer.
6. **Leadership ladder**: the next posts with the checklist from `SY.postChecks`, met and unmet.
7. Assets: savings, shares, gold, motorbike, car, flat, social housing; loans; taxes at purchase and sale.
8. Sources screen from `D.src`, grouped, with links; entries where `high` is 0 marked "chưa đối chiếu văn bản gốc". Plus a "Phương pháp" section listing every estimate and design setting.
9. End-of-life form: schools, jobs, posts, family, total earned, total tax, total insurance, a title for the life, copy-as-text button, and "Trò chơi mô phỏng, không phải giấy tờ thật".

**Look.** A Vietnamese school notebook: white paper with violet ô ly grid lines, purple ink, and a round red stamp as the "+1 tuổi" button. Fonts: Playwrite VN (the primary-school handwriting face) for ages and the title, Be Vietnam Pro for everything else. The character is an SVG "ảnh thẻ 3x4" on a blue background that changes with age, sex and job: baby, red scarf in lower school, white shirt or áo dài, graduation gown, hard hat, doctor's coat, plain green uniform, grey hair. No real insignia, emblem or seals, and nothing that could pass for a real document. Dark mode is the same notebook at night.

**Phone first.** 360 px wide with no sideways scroll, 44 px targets, 16 px body text, bottom sheets for decisions, reduced-motion support.

**Content.** Aim for 120 or more events with local flavour and dry humour, spread over: childhood, primary (Tết money "mẹ giữ hộ", purple ink, swimming, bullying and hotline 111), secondary (vaping ban, ID card at 14), high school (career arguments with parents, national olympiad, IELTS), university (dorm, part-time jobs, pyramid scheme, Party class invitation, volunteering, research), private work, civil service (gifts and envelopes, citizen reception, storm duty, asset declaration, relatives asking favours, transfers), love and family, money and scams, health, regional weather, Tết and weddings, old age. Every choice needs a real consequence. No stereotypes about regions, ethnic groups or either sex.

**Method choices already made**
- Child deaths under 6 are not simulated, and the player's own children do not die before 40. Say so in Phương pháp.
- Born in 2026, so elections fall in 2031, 2036 and so on. Law and prices never change during a life.
- Same-sex couples can hold a wedding and live together, but cannot register: this is current law.
- Crime appears only as choices with legal consequences, never as a path to success.

## 5. Corrections to apply first
The engine was drafted before all research came in. These are known to be wrong or outdated:
1. `state.js` A0 scale: add steps 9 and 10 (4.58, 4.89).
2. `state.js statePay`: public-duty allowance is **55% at commune level** from 1/7/2026 (25% where the province pays extra income; use 25% in Hà Nội and TP.HCM as a labelled assumption), 25% at province and centre.
3. `state.js UNIT.pc`: primary teachers 0.45, lower and upper secondary **0.40**, lecturers 0.25, doctors, nurses and pharmacists **0.40**. The hospital extra income (`add`) is an estimate: label it.
4. `state.js statePay`: remove the teachers' seniority allowance (`tn`), it could not be confirmed. Officers keep theirs (5% after 5 years, then +1% a year).
5. `state.js SQAGE.police`: company officers 55; major and lieutenant colonel 57 men / 55 women; senior lieutenant colonel 60/58; colonel and general 62/60. The table has to depend on sex.
6. `state.js` ranks: the law sets **no fixed number of years** for chuyên viên chính or cao cấp. Keep the 9 and 6 years as pacing, but label them as a game setting.
7. `state.js` leadership: `yrs` is an alternative to `from` in Nghị định 334/2025, so check either one, not only `from`, once the player holds a post. The jobs `pct_xa`, `ct_xa`, `pct_tinh`, `ct_tinh` have no standard in that decree: their conditions here are assumptions. State leaders' `hs` posts must not lose the officer's rank data when they step down.
8. `work.js milYear`: discharge pay is **10 x base salary = 25.3m** for 24 months, not 4 x. Monthly allowance is 1,012,000 rising with rank.
9. `work.js retire`: someone who starts insurance after 1/7/2025 (every player) can take the one-off withdrawal only on reaching retirement age without 15 years, or in special cases. At 15+ years offer the pension only.
10. Social pension: **540,000 a month from 75** if there is no pension. Not implemented yet.
11. `work.js qualifies`: the `medical` branch must check the job's own field, and doctors need 12 months of practice plus a licence exam (from 2027) before working independently.
12. `work.js makeBoard`: multiply pay by `emp.rp` (reputation 1.0 to 1.22, the owner's request). Mark the offer as an estimate if `gk` is 1 or the level is in `est`. Give `pilot` very low odds. Give nurses and doctors only medical employers.
13. `work.js KIND.soe`: label it "Doanh nghiệp có vốn nhà nước / State-invested company". One source lists the State's share of Vietnam Airlines as 39.29%, under the 50% that defines a state-owned enterprise. Check it.
14. `work.js hkdTax`: VAT on all revenue above the 1bn threshold rests on one author's reading. Keep it, but mark it medium confidence.
15. `work.js ABROAD`: Korea EPS costs about 630 USD plus a 100m deposit (refunded), about 40m a month, ages 18 to 39; Taiwan about 27m; Japan trainee 125,000 to 150,000 yen a month plus 600,000 yen on return; German nursing 77m to 90m with free training. See `law.json` ids `export_*`.
16. `school.js bestCombo / chanceOf`: use `m.by[combo]` when present and choose the combination with the best margin over its own cutoff, not the highest total.
17. `school.js REG`: 15 wishes, at most 5 of them teacher training. The bonus cap is 3 points in 2026, but award points are limited to 0.5 from 2027 and end in 2028, so only language certificates should give a bonus.
18. `life.js ECO`: quintiles from `society.json` `income_quintiles` (2.13, 3.84, 5.27, 6.97, 11.82m; national 6.01m); deposit 5.69%; floating home loan about 13%; social housing 5.4%; VN-Index about 9% nominal over 10 years, so about 5% real. `core.js` sex ratio: 109 to 110 boys per 100 girls, so P(boy) is about 0.523.
19. `family.js baby`: 7 months of leave applies to the **second** child, not every later one. Fathers get 10 working days for the second child, 5 otherwise. Women with two children before 35 get at least 2m from 1/1/2027.
20. Penal Code 36/2026/QH16 applies from 1/3/2027, so to every adult event: bribes from **5m** (2 to 7 years up to 200m, life at the top, no death penalty), theft and fraud from 5m, gambling from 20m, tax evasion from 300m. The 2m threshold in `state.json` and part of `law.json` is the old code.
21. In any file, where `state2.json` or `law2.json` disagrees with `state.json` or `law.json`, the newer file wins.

## 6. Data you should not trust blindly
- **Cutoffs** come mostly from the tuyensinh247 portal. Spot-check 10 schools against their own notices before publishing. Some scales (30 or 100) were inferred, especially Tôn Đức Thắng, KHXH&NV TP.HCM, ĐH Quốc tế and An Giang.
- **Tuition** flagged `te` is an estimate. PTIT and Hàng hải logistics figures are doubtful. Free tuition is confirmed for a military academy, but only assumed for the police and security ones.
- **Missing schools:** Giao thông vận tải, Kiến trúc Hà Nội.
- **Salaries:** only 15 of 70 jobs have five sourced levels; the rest are filled in by the build script and flagged `est`. Reputation tiers are the build script's own judgement, not a published ranking. Pay for pilot, flight attendant, psychologist, domestic worker, farmer and fisher is invented.
- **Employers** with `gk:1` have a head office or type from general knowledge. 37 employers were added in the build script this way.
- **Province populations** add up to 113.6m against an official 102.3m: use them as weights, never show them. Income for 26 provinces is a regional estimate (`incE`).
- **Rents, flat prices** outside Hà Nội and TP.HCM, living costs, wedding costs and vehicle prices are estimates.
- Gifted-school names come mostly from Wikipedia.
- About 40 facts in `law.json` were written from the research agent's own knowledge (see `_basis` in their value). Check any the game shows prominently.
- No official figure exists here for the share of men called up each year: use about 4% a year as a labelled setting.
- Each research file ends with an `unresolved` list. Read them.

## 7. Events and functions the engine already calls
Missing events: `m_lop10`, `m_monthi`, `m_diemthi`, `m_vay` (p: need, cap), `m_thieutien`, `m_ratruong`, `m_lucluong` (p: k), `m_nghihuu` (p: arms), `m_bonhiem` (p: k, a key of `SY.POST`), `m_cuoi` and `m_lyhon` (p: id of a person in `S.rel`), `m_lydi`, `m_vono`.
Also needed in `SY.milestones(S)`: first birthday tray, ID card at 14, military call-up for men 18 to 25 (27 after deferral), retirement check for people without a job, social pension at 75, Party invitation path (awareness class, 12-month probation, full member), election years.
Missing `SY.index()`: build `D.empBy`, copy the economy values into `SY.ECO`, prepare search text for universities.
Flags the engine reads in `S.fl`: `extra, prep, bonus, ielts, act, hsg {s,g}, hsgp, nckh, intern, civprep, supham, ktx, gym, smoke, drink, chronic, record, support, depPar, vet, moved, trying, preg`.
Achievements already used: `caocap congchuc daibieu doanhnhan ket_hon lambome lanhdao luonghuu ongba quanly thukhoa tiensi tuong xuatngu`.

## 8. Work order
1. `git init`, run the tests, apply all of section 5 with a test for each number.
2. `index.js` and milestone events, then a headless auto-player that picks random choices. Run 5,000 lives and fix every crash.
3. `acts.js`: activities (health check, exercise, IELTS, driving licence, travel, volunteering, lottery with real odds, voluntary insurance, book reading, military volunteering, standing for election, postgraduate study, starting a business, working abroad) and assets.
4. Interface and character portrait. Play it as soon as it runs.
5. Event packs, checked for language and tone in both Vietnamese and English.
6. Sources and method screens.
7. Autosave to localStorage (wrapped in try/catch), end-of-life screen, collection of endings.
8. Section 9, then publish: as an artifact if that tool is available, otherwise GitHub Pages or itch.io.

## 9. Done means
- `node --test` passes, with payslip, civil servant pay, pension, household business tax, admission and promotion tests checked against hand-worked numbers.
- 5,000 simulated lives with no crash, no `NaN`, no unreplaced `{placeholder}`, and no missing language.
- With average play, people who reach 6 die at a mean age near the 2025 official figure (72.3 men, 77.3 women; allow 2 years). Roughly half to two thirds of exam takers enter university. Median pay is in line with the official 9.2m a month average income for Q3/2026.
- Someone with high marks can get into Khoa học máy tính at Bách khoa Hà Nội (29.27 in 2026), and an average player cannot.
- Reaching minister is possible but rare. Prime Minister is possible only with a National Assembly seat. Self-nominated candidates almost never win: in 2026 none of the 5 on the ballot did.
- A full life played in Playwright at 390 x 844 in both languages and both themes, with no console errors, no sideways scroll and screenshots reviewed.
- Every number shown on a payslip or a condition checklist can be traced to the sources screen, and every estimate is labelled.
