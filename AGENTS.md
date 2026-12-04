# Working on ATAA

- Read `docs/PROJECT_MASTER_PLAN.md`, `docs/PROGRESS.md`, the latest `docs/CHANGELOG.md`, and `docs/ARCHITECTURE_DECISIONS.md` before resuming. Inspect the actual files; distinguish plans from implemented behavior.
- Work one phase at a time. The current scope is product decisions, documentation, and design skill setup. Do not build all applications or claim runtime checks during a documentation task.
- Keep Arabic, RTL, Android, YER, separate donor/admin apps, NestJS, PostgreSQL/Supabase, and the backend as the only financial authority.
- Count late transfers and surplus in the original campaign after authorized receipt review. Only the platform manager may reverse entries or reopen campaigns; neither action edits or deletes financial history.
- Financial review uses private receipt images. Public campaign execution proof uses separately reviewed photos and videos. Never publish donor receipts as execution evidence.
- OTP is deferred until the owner configures its provider. Guest donations and secure tracking remain available; never simulate successful production OTP.
- Read `DESIGN.md` and `docs/design/SKILLS_SETUP.md` for every UI task, including later screens, refactors, loading/error states, reports, and bug fixes. Read the installed skills named below before applying them.
- Use `C:/Users/amar7/.codex/skills/unprompted/SKILL.md` as the design filter, and the applicable `unprompted-direction`, `unprompted-ui`, `unprompted-mobile`, `unprompted-a11y`, `unprompted-copywriting`, and `unprompted-code` companion skills.
- Use `C:/Users/amar7/.codex/skills/ui-ux-pro-max/SKILL.md` for relevant searches and the `react-native` stack. Verify result relevance, request RTL for product/style searches, and reject generic output that conflicts with ATAA.
- Use `C:/Users/amar7/.codex/skills/react-native-reusables/SKILL.md` with the current official React Native Reusables documentation. It is a community skill; confirm API/version compatibility before copying components into `packages/ui`. Keep Supabase Auth; do not adopt sample Clerk authentication.
- On another machine, install the pinned skills described in `docs/design/SKILLS_SETUP.md`. If a skill is missing, restore it or clearly report the limitation; do not silently skip it.
- Adapt web-oriented rules to native Android as documented in `DESIGN.md`: no DOM/CSS/GSAP assumptions, no Arabic letter-spacing damage, 48dp touch targets, TalkBack, safe areas, scalable text, reduced motion, and real device verification.
- UI changes require visual review plus applicable functional and accessibility checks; a static audit score is not proof of native UI quality. Report the Unprompted delivery gate honestly, marking unavailable checks as not run or not applicable.
- Update related requirements, schema/API docs, decisions, progress, changelog, and known issues for each meaningful task. Preserve previous decisions and record replacements. Never claim a test or implementation succeeded without running it.
- Do not put secrets or real donor data in Git, APKs, shared packages, fixtures, screenshots, or logs. Do not modify/delete approved ledger entries; use linked reversals in an atomic, idempotent transaction.
