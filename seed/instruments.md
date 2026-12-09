# MU FacilityCare – Requirements Gathering Instruments

**Interview guides, student questionnaire, observation checklist, and document review sheet**

Phase I (Months 1–2) · Companion to the project proposal

## 1. How to Use This Document

The proposal promises four data-collection methods: semi-structured interviews, direct observation, document review, and a student questionnaire. This document turns each into a ready-to-use instrument. Every question is there to answer one of three things: how faults are handled today, what the system must do, or whether the planned design will work in practice (phones, connectivity, identity, hosting).

| Instrument | Who / what | Target | Main output |
| --- | --- | --- | --- |
| Interview A | Facility / Maintenance Office head | 1 | Process, authority, SLAs, escalation rules |
| Interview B | Campus or category coordinators | 2 | Roles, assignment rules, reporting needs |
| Interview C | Technicians | 2–3 | Dispatch reality, status needs, constraints |
| Interview D | Dormitory proctors | 3 | Current reporting channel, handover, logbook use |
| Interview E | ICT directorate / registrar (suggested addition) | 1 | Identity verification, hosting, data policy |
| Questionnaire | Dormitory students, all target campuses | 100+ | Pain points, feature ranking, device and network facts |
| Observation | Proctor handover, logbook use, technician dispatch | 2 campuses | Real workflow vs. described workflow |
| Document review | Logbooks, forms, maintenance records | Sample | Fields, categories, baseline response times |

**Why add Interview E.** Two key design decisions depend on the ICT office or registrar: how accounts are verified (student ID check or portal integration) and where the backend can be hosted. Better to learn this in Month 1 than in Month 6.

**Suggested order of work.** (1) Get a permission letter from the department or advisor. (2) Interview the Facility Office head first, since the other interviews will reference the process they describe. (3) Run the other interviews and observations. (4) Pilot and then distribute the questionnaire. (5) Review documents in parallel.

## 2. Ethics, Consent, and Language

**Consent script (read aloud or print at the top of every instrument).**

> We are final-year Software Engineering students at Mekelle University working on a system for reporting and tracking facility faults. We would like to ask you about how faults are reported and fixed today. Taking part is voluntary, you may skip any question or stop at any time, and your answers will be used only for this project. We will not publish your name; results will be reported in groups. May we take notes (and, with your permission, record audio)?

**Practical rules**

- Record audio only with explicit permission. Otherwise take handwritten notes and write them up the same day.
- Do not ask for names of students who reported faults or details of any complaint against a named person. Ask for patterns and examples instead.
- Use anonymous responses for the student questionnaire. Collect no names or ID numbers.
- Prepare each instrument in English and in **Tigrinya**, with Amharic if needed. Have one person translate and another translate back, to catch changes of meaning.
- Store notes and responses in one private folder shared only by the team.

## 3. Interview Guides

### 3.1 Common structure (all interviews, about 30–45 minutes)

1. **Opening (3 min):** introduce the project, read the consent script, ask permission to take notes or record.
2. **Warm-up (3 min):** role, years in the role, areas of responsibility.
3. **Core questions (20–30 min):** the guide for the group.
4. **Closing (5 min):** "Is there anything we did not ask that we should know?" and "Who else should we talk to?" Thank the participant and say how the results will be used.

**Interviewer tips.** Ask one question at a time. Use neutral wording ("How do you handle…" rather than "Don't you think…"). Probe with "Can you give a recent example?", "What happened next?", and "How long did that usually take?". Do not describe your planned solution until the end, or people will answer to please you.

### 3.2 Interview A – Facility / Maintenance Office head

**Goal:** understand authority, process, rules, and what "success" means for the office.

1. What are the main responsibilities of this office? Which campuses and which types of facilities do you cover?
2. Walk us through what happens from the moment a fault is reported until it is considered fixed. Who does what at each step?
3. Through which channels do reports reach you today (phone, in person, written, through proctors, through department heads)? Which channel is most common?
4. How are faults grouped (electrical, plumbing, water supply, furniture, sanitation, network, other)? Who decides the category and priority?
5. What counts as an emergency? Are there target times for response and repair today, formal or informal? What would be realistic ones?
6. What happens when a fault is not fixed on time? Who is told, and who can overrule?
7. How many technicians do you have per campus and per specialty? How is work assigned to them?
8. What records do you keep today (paper, spreadsheets)? Could we see a sample, with names removed?
9. What are the biggest problems you face in handling faults? Please give a recent example.
10. What reports or numbers would you like to see each week or month?
11. Which parts of the work must stay under human decision-making even if a system exists?
12. Who must approve a new system like this, and what concerns would they have (cost, training, data, workload)?
13. What would make you trust and actually use such a system?

### 3.3 Interview B – Campus or category coordinators

**Goal:** define the coordinator role, assignment rules, and escalation expectations.

1. Which campus or category are you responsible for? What decisions do you make daily?
2. How do you learn about a new fault? How often do you find out late or not at all?
3. How do you decide whom to assign a fault to? What information do you need before you can assign it (location, photo, description, urgency)?
4. How do you know whether a technician has started or finished? How do you follow up?
5. How do you handle several reports of the same fault?
6. When a repair needs a part or a budget approval, what happens to the request? How long does that stage take?
7. Which faults are most frequent, and which take the longest? Why?
8. What should happen when a fault stays unresolved for too long? Who should be alerted, after how many hours or days?
9. What information on a dashboard would help you most (open faults by building, overdue faults, workload per technician)?
10. What would you need to see to trust that a fault was truly fixed?
11. How comfortable are you and your staff using phones or computers for work? Which devices and apps do you already use?

### 3.4 Interview C – Technicians

**Goal:** understand the real work conditions and what a technician-facing screen must show.

1. What type of work do you do and which buildings or campuses do you cover?
2. How do you receive a new job today? What information do you get, and what is usually missing?
3. Tell us about the last fault you fixed. How did you find out, how did you reach the place, and what happened after you finished?
4. How do you handle several urgent jobs at once? Who sets the order?
5. What stops you from finishing a job on time (missing parts, access to the room, waiting for approval, unclear location)?
6. How do you report that a job is finished? Does anyone confirm it?
7. Have you been blamed for delays that you could not control? How could a record help or hurt you?
8. Do you own a smartphone? Which kind, and do you have mobile data? Do you have signal where you work?
9. If you could update a job from your phone in less than a minute, which updates would you most want to make (started, finished, waiting for parts, photo)?
10. What would make a system annoying or impossible to use in your daily work?

### 3.5 Interview D – Dormitory proctors

**Goal:** understand the front-line reporting channel and why reports get lost.

1. Which dormitory or block do you supervise, and how many students live there? How are your shifts organized?
2. How do students report a fault to you? Verbally, in writing, by phone? How many reports do you receive in a typical week?
3. What do you do after receiving a report? Whom do you tell, and how?
4. Do you use a logbook? What is written in it, and who reads it?
5. How do you pass open faults to the next proctor on shift? Tell us about a time when something was missed.
6. How do you know whether a reported fault was fixed? How do you tell the student?
7. Which faults repeat most often? Which stay unresolved longest?
8. How do you handle several students reporting the same fault?
9. Have students complained that nothing happened after they reported? What did you say?
10. What would make your work easier (a list of open faults, alerts, a way to forward photos)?
11. Would you be willing to confirm student identities when they register on a new system? How would you do it?
12. What concerns would you have about students reporting directly instead of through you?

### 3.6 Interview E – ICT directorate / registrar

**Goal:** settle identity verification, hosting, and data rules early.

1. Does the university have a central student or staff directory or portal? Who manages it?
2. Would a verified list of student IDs, dormitories, and campuses be available to a student project? What approval is needed?
3. If not, what would be an acceptable way to verify that someone is a student or staff member (ID number, institutional email, proctor approval)?
4. Can the university host a small web service on its own server? What are the requirements (server specifications, uptime, domain, security review)?
5. Is there internal Wi-Fi or a campus network that could help or restrict mobile access?
6. What rules apply to storing personal data of students and staff (policies, retention, consent)?
7. Who maintains such a system after the students graduate? Under which office could it be adopted?
8. Are there existing systems with which this should not conflict or could later connect?

## 4. Student Questionnaire

**Target:** at least 100 responses, spread across all target campuses and residence blocks. **Time to complete:** 5–7 minutes. **Format:** Google Forms or KoboToolbox for those with phones; printed copies for dormitory visits. Anonymous.

Add the consent text from Section 2 at the top. Questions marked (R) are required. Scale items use: 1 = Strongly disagree, 2 = Disagree, 3 = Neutral, 4 = Agree, 5 = Strongly agree.

### Section A – About you

1. (R) Which campus do you live on? *Endayesus / Adi Haki / Ayder / Kalamino / Other*
2. (R) Where do you live? *University dormitory / Private rental / Home / Other*
3. (R) Year of study? *1st / 2nd / 3rd / 4th / 5th or higher / Postgraduate*

### Section B – Faults you have experienced

4. (R) In the past 12 months, did you experience a facility fault (a problem with a building, room, or service) in your dormitory, classroom, or campus? *Yes / No* (If No, skip to Section F.)
5. Which types of fault have you experienced? (Select all) *Electricity / Water supply / Plumbing or toilets / Furniture or doors and windows / Network or internet / Cleanliness and waste / Safety (locks, lighting) / Other*
6. How often do faults like this occur where you live or study? *Weekly / Monthly / A few times a semester / Rarely*
7. How serious were the problems for you? *1 (minor) – 5 (very serious)*

### Section C – Reporting a fault

8. (R) Did you report your last fault? *Yes / No* If no, why not? (Select all) *Did not know whom to tell / Believed nothing would happen / Did not want to bother anyone / Afraid of blame / Someone else reported it / Other*
9. How did you report it? *Told the proctor / Wrote in a logbook / Phoned someone / Told a department office / Told a coordinator or technician directly / Other*
10. How easy was it to report? *1 (very difficult) – 5 (very easy)*
11. Did you know whom to contact? *Yes / Partly / No*
12. Did you ever hear or see that others had already reported the same fault? *Yes / No / Not sure*

### Section D – What happened afterwards

13. Did anyone confirm that your report was received? *Yes / No*
14. How long did it take until someone came to check or fix the fault? *Same day / 1–3 days / 4–7 days / More than a week / It was never fixed / Don't know*
15. Were you told what was happening with your report? *Always / Sometimes / Never*
16. Was the fault fixed properly the first time? *Yes / Partly / No / Not fixed*
17. How many times did you have to report or ask again? *0 / 1 / 2–3 / More than 3*
18. How satisfied were you with how the fault was handled? *1 (very dissatisfied) – 5 (very satisfied)*

### Section E – Your needs

Please rate your agreement with each statement (1–5):

19. I would report faults more often if I could do it from my phone.
20. I want to see the status of my report (received, assigned, in progress, fixed).
21. I want to receive a notification when someone is assigned or when the fault is fixed.
22. I want to attach a photo of the problem.
23. I want to see faults already reported in my building before I report one.
24. I want to confirm that a fault is really fixed before the report is closed.
25. I would worry about privacy if my name was linked to my reports.
26. Rank these features from most to least important to you: *Easy reporting / Status tracking / Photo upload / Notifications / Seeing others' reports / Anonymous reporting option / Rating the repair*

### Section F – Your phone and connectivity

27. (R) What phone do you mainly use? *Android smartphone / iPhone / Basic phone (no internet) / No phone*
28. How do you usually connect to the internet? *Mobile data / University Wi-Fi / Both / Rarely connected*
29. How would you describe your mobile data situation? *Enough for daily use / Limited, buy small packages / Very limited or none*
30. Which language would you prefer for the app? *English / Tigrinya / Amharic / No preference*
31. Which would you prefer? *Android app / Website in the phone browser / Either*

### Section G – In your own words

32. What is the biggest problem you face when a facility in your dormitory or campus breaks?
33. What one thing would make reporting and fixing faults better at Mekelle University?

**Why section F matters.** The proposal assumes an Android app built with Capacitor, with the website for others. Questions 27–31 test that assumption: if many respondents have no smartphone or very limited data, the design must lean more on the website, compressed photos, and proctor-assisted reporting.

### Optional short staff questionnaire

If you want broader staff input beyond interviews, reuse Sections B–E with these changes: replace Section A with *role* (proctor / technician / coordinator / other) and *campus*, and replace Section C with *how you receive and forward reports today*.

## 5. Observation Checklist

Visit at least two campuses, ideally at a shift change. Record what actually happens, not what people say should happen. Ask permission from the person you are observing, and do not record faces.

| What to observe | Notes |
| --- | --- |
| Where and how a student reports a fault (person, place, time of day) |  |
| How the report is recorded (verbal only, written, logbook entry, message) |  |
| What details are captured (location, description, urgency, contact) |  |
| What details are missing that a technician would need |  |
| How the proctor passes the report on (phone, in person, written) |  |
| Handover between shifts (what is communicated, what is written) |  |
| Technician dispatch (how a job is received, order of work, travel) |  |
| How completion is confirmed and communicated to the student |  |
| Phone use by proctors and technicians (devices, signal, apps used for work) |  |
| Physical conditions (where the logbook is kept, who has access, lighting, space) |  |
| Anything unexpected (workarounds, informal practices) |  |

## 6. Document Review Sheet

Sample the last 3–6 months of logbook pages or forms from each campus, with names removed. Photograph or copy only with permission.

| Item to extract | Why |
| --- | --- |
| Fields recorded (date, location, description, reporter, assignee, status) | Defines required ticket fields |
| Fault categories and terms actually used | Builds the category list and vocabulary |
| Date reported and date resolved (where available) | Baseline response and repair times |
| Share of entries with no resolution recorded | Estimates how many reports are lost |
| Repeated entries for the same fault or location | Evidence for duplicate detection and recurring-fault reports |
| Entries by location and category | Identifies hotspots and priority categories |
| Existing forms, approval steps, signatures | Reveals approval flow and stakeholder roles |

## 7. From Data to Requirements

| Source | Analysis method | Feeds into |
| --- | --- | --- |
| Interviews and observation | Transcribe or summarize the same day; code responses by theme (e.g., lost handover, no feedback, no ownership); count how many participants mention each theme | Functional requirements, roles and permissions, ticket lifecycle, SLA rules |
| Questionnaire | Percentages per question; compare by campus; read open answers for themes | Feature priorities, device and language decisions, non-functional requirements |
| Document review | Compute median reporting-to-resolution time and share of unresolved entries per campus | Baseline for evaluating the system in the pilot |
| ICT interview | Summarize constraints and approvals | Hosting and identity verification decisions |

**Baseline measures to record now** (for comparison in the pilot): median time from report to first response, median time from report to resolution, share of reports with no recorded outcome, number of repeat reports per fault, and student satisfaction (Q18).

**Requirements traceability.** Give each finding an ID (for example F-07 "Proctors lose faults at shift handover") and link it to the requirement that answers it (for example FR-12 "Open faults are visible to any coordinator and to the next proctor"). This table is useful in the SRS and impresses examiners because it shows the design came from evidence.

## 8. Pilot, Logistics, and Timeline

- **Pilot the instruments first.** Try the questionnaire with 5 students and one interview guide with a proctor. Note unclear wording, questions that take too long, and any that people refuse to answer. Revise before the full round.
- **Sampling.** For the questionnaire, aim for a spread across campuses and years, not only friends or one dormitory. Record how many responses came from each campus. If one campus is under-represented, collect more there.
- **Interview selection.** Choose participants with different experience (new and long-serving staff) and from at least two campuses. Ask each interviewee to suggest one more person.
- **Two interviewers per session where possible:** one asks, one takes notes.

| Week | Activity |
| --- | --- |
| 1 | Permission letter, translations, pilot of instruments |
| 2 | Interviews A and E; revise guides |
| 3–4 | Interviews B, C, D; observation visits |
| 3–5 | Questionnaire distribution; document review |
| 6 | Analysis, findings list, baseline measures |
| 7–8 | Requirements draft for the SRS; share summary with participants for feedback |