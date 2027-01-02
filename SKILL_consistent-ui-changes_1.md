---
name: "consistent-ui-changes"
description: "Use whenever adding or changing any screen, panel, button or text in an existing app (e.g. the 讀心派對 HTML game, formerly 默契大挑戰) so new parts reuse the existing design instead of being bolted on."
---

# Consistent UI changes (no 違章建築)

Goal: every new feature looks like it was designed together with the rest of the app. Function passing tests is NOT enough.

## Working rules (which rule wins)
- When the user says 「討論」, only discuss: no code changes until they say so.
- Big rule or flow changes (e.g. how cards are played): go through every case with the user in tables (each card, each conflict, what happens, what the players see), then write the agreed rules into the matching section of DESIGN_RULES.md (edit the old lines in place, never append; mark new lines 「討論定案，尚未實作」 until they are built, then remove the mark), and let the user read it before coding. The user would rather be asked too much than have things changed wrongly.
- Same problem elsewhere → fix it everywhere right away (舉一反三), no need to ask. A NEW feature or a CHANGE of a game rule → ask first.
- When two rules here conflict, stop and ask which wins; then write the answer into this skill.
- Which source wins: ① a decision the user confirmed in the conversation (never overturn it yourself) → ② DESIGN_RULES.md (game rules, scoring, cards, fields, UI spec) → ③ this skill (how to work, check, test and deliver; it never overrides a game rule) → ④ the current index_9.html (what is built, not necessarily right). When they disagree, report it; never treat the code as the new rule.
- Example of a settings feature that must be reflected everywhere: ⭐ 必出題 (set only inside a 我的玩法 in 🛠️ 我的自訂; each question row has the checkbox on the left and ☆ on the right; starred questions always appear and come first; at most as many stars per stage as checked questions; in 房間設置 題數 − is greyed at the star count; 換題卡 only uses unstarred questions). Testers often ask "why did the swap give a non-star question?" — this is intended: each star keeps its own question slot, so a swap only removes the current star and cannot burn the other stars; a swapped-away star does not come back. Needed unstarred questions are the same either way (題數 + 換題卡 − stars). Explain this to testers; do not add more text to the 設定 page. The game log marks star questions with ⭐ and writes one line at the end of each stage saying whether every star question appeared. Questions in 設定 are numbered per list (一般題, 🎉 歡樂題, 自訂題 each from 1) so the user can say 「簡單題第 10 題」.
- Game rules (cards, fields, scoring) live in DESIGN_RULES.md, kept as ONE current version: when a rule changes, edit the old line in place; never append a dated note that contradicts an earlier section.
- Reviews from other AIs are input, not decisions. Check every item against DESIGN_RULES.md and the user's earlier decisions before changing code; if it would change a rule, ask first. If the review was made on a different file (its functions or keys don't exist in the current index_9.html), say so instead of applying it. Example: a review flagged the 加分卡 going back to the hand (allowed by the user's 12-23 decision); the right move was to check the user's decisions first, not to change it on the review's word. (12-25 the user later decided the 加分卡 no longer goes back to the hand.)

## 0. New features: settle everything first, then show pictures
- **Ask before ANY visible UI change, above all where the user did not mention it.** Adding, removing or moving even one line, tag or row of names needs a before/after picture (the fullest case: 8 players, 1280×720) and a yes first. Stay inside the mode the user named: "team mode" means team mode only, never "solo too while I'm at it". A question such as "can they see who is still missing?" asks how it is now: answer it, then offer a picture; it is not an order to add something. "Fix the same problem elsewhere" covers bugs only (broken, wrong, covered), never additions. (Lesson 2027-01-02: a row of names was added to the host screen in both modes without asking; in solo with 8 players it pushed the player boxes off the bottom of a layout the user had tuned many times.)
- Before coding a new feature (a new field, card or flow step), ask all the open detail questions in one go (question cards with a recommended option), then write the full spec back for a final yes.
- Draw the new screens before building: take real screens of the app and change only the text/content, so the mock uses existing components. Show phone and host, team and solo. Build only after the user approves the pictures. A whole-page redesign (e.g. the 房間設置 page, the home page, the ⋯ page) may be drawn as a design draft instead, but only with the app's existing components and colours.
- An approved mock is the spec, not a suggestion. Write every element of each approved mock into DESIGN_RULES.md as a checklist with the mock's file name. Before building that screen, open the mock image again (always after a conversation reset — text notes lose the layout). After building, put a screenshot next to the mock and tick every element; each difference is fixed or asked about. Dropping or changing an approved element is never "a decision I made for you" — ask first.
- A new step reuses an existing window/flow (e.g. picking a card to pass uses the same card sheet as using a card; only the title and button text change), so players need no new operation.
- Removing a feature removes it everywhere: code, strings (zh + fr), rules text, tests; old saved games with it must still load.

## 1. Inventory before building
- List the existing components in the file: button classes, chips/tags, panels/cards, modals, list rows, heading/body/small font sizes, colours already used on screen.
- For each new UI piece, write down which existing component it will reuse.
- A new CSS class / colour / font size is allowed only if no existing one fits. Ask the user before adding it, stating why.
- Before adding a class name (or id, or CSS selector), search the file for it: reusing a name already taken changes the old screen too (the home page grid once took the lobby's class name and broke the lobby seats; on 12-17 the 逆轉山丘 result row took `revrow` from the card-flip row and made the flip cards different sizes, and seat ordering took `pick` from the field-pick buttons). Before delivering, compare every class added this round against the version before the change: each one must appear 0 times in the old file. After changing a screen, also screenshot the screens that share its class names, not only the screen you changed.

## 2. Hard style rules
- Buttons of the same kind in one panel (e.g. 答錯／答對) are the same size and font whether they can be pressed or not (an auto-judged row shows them as non-clickable spans — style those too). If any row has an extra note (e.g. （手機自動判分）), every row keeps an invisible slot of the same width so the buttons line up in columns. Check this on the desktop host screen with a measuring script (same label → same font-size and height), not just by eye.
- When an animation is sped up, scale the timing of single sound cues with it, but keep the spacing of repeated sounds (claps, drum rolls) and just start earlier / stop before the end, so it doesn't sound rushed.
- Only colours that already appear on screen (the file has no colour variables except team colour --c and stage colour --k). Max 2 text colours per element.
- Nothing larger than the question text. Exceptions the user accepted: the countdown, the stage title page, the room code, the winner on the final page, card/field animations (e.g. ×2), the big score number in 本題得分. This applies to game screens that show a question; pages without a question (home, settings) follow the sizes in 2g.
- Inside one panel (every panel; fix a panel whenever it is touched) use only two font sizes: important (team names, answers, judge buttons) = the answer size; everything else = the size of the rule line under the question (e.g. 兩人選的一樣就 +1 分). A whole page may use the four sizes in 2g; each panel inside it still uses only two.
- Every icon has a text label beside it; same thing = same icon + same wording everywhere. The exceptions the user accepted are listed in DESIGN_RULES.md 三、圖示和文字 (🔍 next to an answer, the QR button, ⓘ for full card text, −／＋ steppers); add new ones only after asking.
- A toggle keeps exactly the same box size in both states (e.g. ☆ / ⭐, ☐ / ☑): emoji and plain symbols have different widths, so give the button a fixed width and height. Measure both states in a test.
- Team and solo modes look the same and use the same components. Their flows may differ only where the game itself differs (e.g. the new per-question flow is solo only, because team mode keeps its own steps); write every such difference in DESIGN_RULES.md.
- Paired buttons: negative / wrong / "不一樣" on the LEFT, positive / right on the RIGHT — everywhere, and search the whole file for other pairs when changing one.
- Same thing = same format, colour, icon and flow everywhere. An animation about something that already has a card (field, card) shows that same card picture, and all effects of one kind use the same duration (field effects: 2.5 s; the one exception the user approved is 迴轉壽司店 passing cards, 4 s).
- One word per thing. The full list is the table in DESIGN_RULES.md 二、用詞 (the only list; add new words there). The most common: 抽牌 (never 補牌 / 抽卡), 每題 (never 回合), 關 (never 階段), 比手畫腳 (never 比手劃腳), 房主 for the person who opened the room, 房主畫面 for that big-screen device (房主視角 / 玩家視角 appear only on the view-switch badge 「🎤 房主視角 ⇄」／「📱 玩家視角 ⇄」), 主持人 only for the solo player being guessed this question (never 本題主持人, never 主持人 for the room owner). Team mode has no 主持人: 猜題者／被猜者, and 房主 runs the screen.
- Wording: short, neutral UI words (e.g. 「清除資料」, not 「清除這支手機的資料」); no chatty particles (喔、啦、吧) or vague phrases (「怪怪的」).
- Confirmations and text prompts use the app's own modal (same look as the warning box shown when 設定完成 is blocked), never the browser's confirm / prompt.

## 2b. Results and side effects
- A field/card animation plays once, after the step is submitted (e.g. after 送出 in 學校), never on every intermediate choice (picking or changing a person, toggling a judgement).
- After a card/action is used, close its sheet/modal and bring the result into view; the user must not have to scroll to see what happened.
- A side effect caused by an action (e.g. a field bonus triggered by a card) appears on top of that action's own animation — also when the animation is deferred (wait for the other player, then show both together). Never a separate earlier pop-up.
- Check every card/field, not only the one reported.

## 2c. Icon vs button colour
- An icon/emoji on a button must contrast with the button colour (no red ❌ / ⭕ on a pink button). Prefer plain text glyphs that take the button's text colour.
- Judge buttons and results (one rule, everywhere): no ○ / × anywhere. Judge buttons say only 答對 / 答錯 (no points; green / red when selected); auto-judged results say only the points (+1 分 / 0 分, 完全一樣，+3) in green / red text. Buttons that pick a person or an option, vote, or bet (脫口秀 answer cards, 命題中心 picking a question, solo picking players, scores 0~4) carry no ○ / × either.
- Paired choice buttons are equal width and never wrap.

## 2d. Alignment (check with a script, fonts differ per device)
- A row that mixes items of different heights (badge + button, chip + avatar) must set align-items:center. Otherwise text inside a pill sits high on some fonts (e.g. Windows) even if it looks fine on the test machine.
- Rows of choice buttons in one list start at the same x. A tag in the name column (e.g. 本題 ×2) must never push that row's buttons sideways: use a shared column (grid / subgrid) for names.
- Run the layout check (tests/layout_js.txt) on every screen: it flags text not vertically centred in badges/buttons, flex rows without vertical centring, and button columns that don't line up.

## 2e. Line wrapping
- If a text fits on one line without crowding, keep one line.
- If it must wrap, wrap at the natural separator (・, ·) and make the two lines about the same length (segments as inline-block + text-wrap:balance). Never leave one or two orphan characters or start a line with the separator.
- Don't balance big CJK titles/questions: it can split a word (交往 → 交 / 往).
- Chinese text must not break inside a word (第三 / 隊, 被猜 / 者, 怎 / 麼, + / 3). Use word segmentation plus a game-term dictionary (被猜者, 猜題者, 第三隊, card and field names, player names, number + unit) so lines break only between words, and never put punctuation (、，。) at the start of a line. This applies to toasts, animations, card texts and questions too.

## 2f. Lists of settings / options (e.g. the 「⋯ 更多」 page)
- Rows that only show information (no button: room code, connection status) go at the top; then rows with actions, ordered by importance; destructive actions (clear data) last. Exception the user chose: in 編輯玩法 the editable ✏️ 名稱 row sits above the read-only 類型 row.
- Every action button in one list has the same size, the same style (no random pink vs grey) and a short verb; the icon sits only in the row label, not again in the button.

## 2g. Store-quality layout (the bar for every new or redesigned page)
- The user wants app-store quality, not a student project: aligned, roomy, few words. Spec: 8px spacing grid; text sizes 28 (page title) / 17 (body) / 15 (secondary) / 13 (small); option tiles at least 80px tall; the main button 56px tall; every tap target at least 44px; one main button per page (the app's existing pink main button; the user chose pink over yellow), at the bottom.
- Options in one group (mode tiles, team-count tiles…) are the same size and carry the same amount of text: an icon, a short name and at most one short line.
- Pressing a button never moves that button or any other button. A state change stays in the same slot (⏸ 暫停 ↔ ▶️ 繼續); an action that can't be used now is greyed, not hidden; a message that appears must not push buttons.
- On/off settings always use the existing green capsule switch (swHTML); never a new toggle style.
- A menu opened from a top-bar button (e.g. ⋯) opens as a full page, not a half sheet from the bottom, and its 「✕ 關閉」 sits at the top left, the same place as 「‹ 返回」 on every other page (the user's decision). Exception: the home 「⋯ 更多」 on a phone still slides up from the bottom (DESIGN_RULES.md).
- A redesign keeps the app's existing identity (the logo on the home page) and labels every icon (「⋯ 更多」, never a bare icon); the top-right language select says just 「中文 ▾」 with no globe (user's decision; 「🌐 語言」 inside ⋯ 更多 keeps it).

## 2h. UI basics every screen must pass (no exceptions, even when not asked)
- Close / 取消 / 返回 goes back exactly ONE layer, to the layer it was opened from (⋯ 更多 → 規則 → 關閉 = back on 更多, never the game screen or home). Opening something from inside a layer keeps that layer underneath.
- A long overlay scrolls, and its close button is always visible (sticky at the bottom); the user must never be trapped. (The ⋯ 更多 full page is the one exception: its 「✕ 關閉」 sits at the top left like 「‹ 返回」, see 2g.)
- When a page changes form (half sheet → full page, modal → page, new wizard), re-walk every path INTO and OUT OF it and every button on it; changing only its size is not done.
- Something that cannot be used is grey and not clickable, with the reason beside it. Never let a tap open a page just to say "you can't edit this" (the 🃏 卡片 / 🎪 場地 rows in 房間設置 are read-only for every mode and open a read-only list of what the mode contains, with ⓘ for full text, unusable items greyed with their reason, and one line saying where to change it: 首頁「我的自訂」). No exceptions per item (e.g. the bomb card is greyed like any other unusable card); the one exception the user chose: a card the current mode never has (team: 換人卡; solo: 大風吹卡, 比手畫腳卡) is not listed at all; only usable options are bright.
- Only actions valid in the current step can be pressed: e.g. while covering cards only covering works; after covering, or while cards are being revealed, no card can be used.
- Every waiting screen, on every device (host, each phone, the judge too), says what it is waiting for and who; a screen with no button and no waiting text is a bug. A step where nobody can do anything is not shown with a timer: show one short line (e.g. 「這題無人蓋卡」) for the few seconds DESIGN_RULES.md gives, then move on. A player who has nothing to do in a step gets one line saying so (e.g. 「你沒有能出的牌」), not a sheet full of greyed items.
- 上一步 (undo) goes back to the START of the previous screen, or one host action back inside the same screen (e.g. 本題得分 → 公布答案 with the judgements kept), never further. Automatic pass-through screens (a 3-second countdown, 「這題無人蓋卡」) are skipped. Any countdown on the restored screen restarts in full, and anything that opens by itself on that screen (the card picker) opens again. Test undo from every screen.
- Something every player must SEE (e.g. the question card being drawn) is never hidden under another sheet or page and is never replaced by the next animation; later animations wait for it.
- "Play again" / restart buttons return to where people expect (the lobby with the same players), not to settings.
- A view switcher appears only for the person who needs it (the host who joined); bots and other roles don't get it. Every button needs a purpose a real user has.
- Text shown to people never contains true/false/null/undefined/NaN: check every value that passes the phone sanitizer keeps its type (a count must stay a number).
- A phone must never loop forever on a dead room: after a while, show what happened and a way out (home / retry).
- Tests: tests/layers.py opens every layer and closes it again, and the screen must be the same layer as before; tests/human.py flags screens with no button and no waiting text. Break something on purpose once to confirm each check catches it.

## 2j. Test like the user: click the real screens
- "Tested" means a script clicked the real buttons on the real page the way a person would, not that functions returned the right value.
- Navigation: for every page you can go into (sub pages, pages inside sub pages), click forward through the real buttons, then press 返回 each time and check you land on exactly the previous screen (compare the title). Every new sub page is added to tests/nav.py. Break it on purpose once to see the check fail.
- Same page kind = same button place: every page of 房間設置 and 我的自訂 (and their sub pages) has 「‹ 返回」 at the top left (44px tall, same row as the language menu on the right) and only its one main action (下一步 / ✅ 儲存 / 設定完成 ▶) at the bottom; a page without a main action has no bottom bar. Never a back button at the top on one page and the bottom on another.
- Phone fit: run tests/fit.py (390×800) on every game screen and every settings page. The main action and 「目前在等」 must be visible without scrolling, and so must the question except where DESIGN_RULES.md hides it on purpose (e.g. the phone shows only the cards while they are turned over); a long list the user accepted (8 players judged on one phone) may scroll, but nothing may be covered; 「目前在等」 sits just above the bottom buttons so it is always visible. Tighten spacing first; never shrink text below readable size to force a fit; if a page still can't fit, tell the user which and why.
- A screen where the host shows a player is being waited on must give that player a way to act on their own screen (not only a tab). The card picker does this by opening by itself and having no close button until the player picks a card or 「🙅 不出」 (user decision 12-17); do not add a second 「選一張卡蓋牌」 button on the screen.
- Big text is only for the most important thing on the screen (question, countdown); values in a settings list use the list's normal size.
- Animation order must match what happens: e.g. flip the card → play its effect → then slide the next card in. A flip uses the same 3D flip as the question draw (two faces back to back), never a fake half-turn.

## 2k. Every new screen, box or component goes through this skill
- Each time you add or change a screen, a box (row, panel, card, sheet) or a component, re-read this skill and check the new part against every rule here before delivering; list in the report which rules you checked it against.
- Rows in the same list are the same height on PC and phone, whether a row holds plain text, a value with ›, a switch or a stepper. Measure the rows (heights must match), don't eyeball. Check every page that has a list, not only the one the user pointed at.
- A protective rule must never swallow a real first press (e.g. an anti-double-click guard may only drop the second click of a double click). If a press sometimes needs two taps, look for: the screen re-rendering between press and release, and guards that ignore clicks.

## 2l. A new layer must open on top, from every place that opens it
Bug that slipped through (12-30): in a room that had not started, 「⋯ 更多」→「遊戲規則」 and 「📊 分享匿名遊玩數據 ⓘ」 did nothing until 更多 was closed, because two render paths (phone-size 各自為營 lobby, phone seat picker) returned early and only drew the 更多 page, not the windows opened from it.
- Every window, full page, QR, sheet or overlay must be drawn in EVERY render path from which its opener can be pressed. Never list overlays by hand in an early `return`: use the shared group (`moreOv()` for 更多 and everything opened from it). When you add a new window, add it to that group, not to one path.
- A new layer must be the topmost thing where the user looks: check with elementFromPoint, not by reading z-index values (z-index is only one cause; an overlay that is never rendered, or one inside another stacking context, fails the same way).
- When you add or change anything that opens a new screen or window, run tests/opens.py (in tests: `HTML=../index_9.html python opens.py`). It opens home, 房間設置, lobbies (host and player, team and solo), in-game host and player, on PC (1280) and phone (390), clicks every visible on-top button and every button one layer deeper, and flags: (a) ui changed but the screen did not (not drawn), (b) a new layer that is not on top (covered). 0 problems is required. Add a scene to opens.py for every new screen that has openers.
- Break it once on purpose (or run it on the previous version) to see it fail.
- Openers inside openers count: test 2 levels deep (e.g. 更多 → 規則 → a card's ⓘ).

## 2m. The first tap must always work
Bug that came back (12-30): the pink 「下一步／送出」 buttons sometimes needed two taps. Cause: the anti-double-click guard dropped any `.ctrl` click within 0.7 s of the previous one when the screen had changed. When the next screen appears at once, a player who knows the game taps 「下一步」 about 0.5 s later, and that real tap was swallowed.
- An anti-double-click guard may only drop a tap that lands on a NEW screen less than 0.4 s after that screen appeared (no human reads and taps that fast). Never measure the time from the previous tap.
- Never re-render between finger down and the click being handled: renders wait until the click handler runs (or 0.25 s after release with no click, 0.6 s at most). Do not move that release back to `setTimeout(…,0)` after pointerup.
- A button disabled during an animation must look disabled (grey, 「動畫播放中…」). Never ignore a click on a button that looks normal.
- When you change buttons, rendering, the guard, the animation gate, or add a step that follows another quickly, run tests/taps.py (in tests: `HTML=../index_9.html python taps.py`). On a phone with touch it plays one 各自為營 and one 組隊 game as the host, taps each pink button 0.42–0.8 s after it appears, and does a real double tap every 4th tap. Every tap must do something (game moves on, confirm box, toast), and a double tap must move only one step. 0 problems is required.
- Run it on the previous version as well, to see it catch the bug.

## 2i. Mode / preset contents
- A preset contains exactly what the user said, nothing more (🎲 桌遊 = ordinary cards only; advanced cards (搶奪卡, 炸彈卡) only in 🎉 派對; card counts come from the fixed deck table in DESIGN_RULES.md, not from a formula). Write the exact mapping in DESIGN_RULES.md; if a card or option's place is not stated, ask instead of choosing.

## 3. Read the text
- For every affected screen (phone + host, each mode), list ALL visible text.
- The same information may appear only once per screen; remove duplicates. Example: the phone header never says 「主持人是 X」, because every page already shows the judge (in the question, the rule line or the judge's own page). When removing a duplicate on one page, remove it on every page.
- Reuse existing I18N strings instead of writing near-duplicates.
- Every rule/description text must match what the code actually does. Before delivering, read each card / field / rules text next to its code path (stages it is allowed in, who can use it, when it triggers, exceptions) and fix the text or the code. Wording must be unambiguous: say exactly when the exception applies (e.g. 出牌時你是最低分，再多 +1, not 最低分再 +1).
- A script can catch some mismatches (e.g. texts saying 困難、專家題 vs the card's real stage list) — run it.

## 3a. Every word AND every element must earn its place
- Not only text: every box, empty slot, placeholder, divider and button must be needed. Example: a 3-player game must not show 4 or 5 grid cells (empty columns, empty answer tiles beyond the set player count). Exception decided by the user on 12-27: the 各自為營 lobby always shows 8 round seats, and the seats beyond the set player count are shown locked (🔒) on purpose. When one screen has this problem, check every grid in the app (lobby seats, answer tiles, player/team cards, result lists) the same way.
- For each piece of text, especially on buttons, ask: what is this word for, and does the user need it right now? If not, remove it. If yes, say it plainly (e.g. no bare “（1）” on a vote button — hidden vote counts until everyone has voted, then a clear result line).
- Never show internal / grouping names to players (e.g. “已公開的卡片 −1”). Name the actual thing: “🪢 懲罰卡 −1”.
- Score breakdowns: total is the most prominent; below it, one small line per source in settlement order (答案得分 +3, ⛰️ 逆轉山丘 +1, 🪢 懲罰卡 −1 …). Never merge two sources into one number. Voided items are still listed and marked （無效）, then the line that voided them, then what still counts after it. Host and phone use the same wording and style.

## 3a2. Same words for the same thing, host and phone
- The phone's 「目前在等 房主：…」 must quote the exact label of the host's button for that step.
- One word per concept everywhere: see the list in section 2.
- Say who, not which question: 「主持人不能用」, never 「主持人那題不能用」. Counts: 「剩 N 次」 only inside a game (the player's own cards); outside a game (my plays, rules page) write 「一場遊戲可以用 N 次」. When you add such a sentence, search the whole file (zh and fr) for the other form and fix it too.
- Texts that differ by mode show only the current mode's version (team: 每隊; solo: 每人), never 「每人（每隊）」 during a game.
- Icon-only buttons get a word (🔊 音效, ⇄ 對調, ⋯ 更多). Exceptions: see section 2 (the list lives in DESIGN_RULES.md).

## 3b. Buttons must say where they go
- For every button: does its label describe what happens next? (e.g. a button that leads to the field reveal must say 翻開場地, not 開始抽卡.) Walk the whole flow phase by phase and write down `label → next screen` for each main button.
- Editing something that already exists (name, profile, settings) uses ✅ 儲存 at the bottom + 「‹ 返回」 at the top left (back to where you came from), never the first-time 下一步 / 回首頁.
- The same control lives in ONE place on every screen (e.g. the view-switch badge 「🎤 房主視角 ⇄」: always at the same spot in the top bar, never also hidden inside the QR overlay or the ⋯ page).
- A button that cannot work right now is shown disabled (greyed), never clickable-but-dead. Number steppers with a maximum disable ＋ at the maximum.
- Multi-select with a fixed count (e.g. discard 2 cards): tapping another card when the selection is full replaces the oldest choice; it is never silently ignored. (Exception written in DESIGN_RULES.md: solo 押人 replaces the LAST person picked.)
- Any text or picture that describes the flow (challenge list / map, hints, rules) must follow the REAL order of the code (e.g. field reveal happens BEFORE dealing cards, so the map shows the field row first). After changing a flow, re-read every flow description and walk the game to compare.
- Reordering seats: on both desktop and phone the user taps people in order to number them (1, 2, 3…; tap again to cancel), never ▲▼ arrows or long-press drag. Hint text may be shorter on the phone, but must describe the same action.

## 3b2. Choices must be visible without scrolling
- The host's main next-step button is sticky at the bottom of the screen, so long pages (maps, intros, card catalogues) never hide it.
- Anything the player has to press now (judge buttons, picking people, 押幾人, picking cards) must be on screen without scrolling; players don't know they should scroll. Put the choice right under the thing it judges, and auto-scroll the active item into view if it is off screen.
- Before adding a confirm dialog like 還沒判…, check the thing is actually visible and judgeable on that device.

## 3b2b. One screen shows everyone (design the layout first, then the font size)
- On every judging / answer / score screen, ALL teams' (or players') answers AND their judge buttons must fit in ONE screen on the host (check 1280×800 with the most teams/players, e.g. 4 teams with a friend row, 8 solo players). Decide the layout first, then pick font sizes that fit; never keep a big uniform size that pushes rows off screen.
- Use the width: extend sideways (answers in one row: who + answer on one line, buttons at the right end of the row; solo: one row per player, the judge's buttons inside that row), not downward. Tags (×2) sit next to the team name in small chips, not stacked.
- Small helper text that belongs to buttons (e.g. （手機自動判分）) goes directly under those buttons.
- Don't list the same players twice on one screen (e.g. solo: put the score buttons inside each answer card instead of a second list).
- After changing one of these screens, screenshot all the others (reveal, field step, post-reveal cards, result) with the largest group and fix any that overflow.
- Count the rows the screen actually lists: 5 rows or fewer → one centred column with a max width (answer and buttons stay close); more than 5 rows → two columns filled top-to-bottom (8 = 4+4, 7 = 4+3) instead of shrinking the font.
- Multi-select exception: the 8+ player pick-three (+3/+2/+1) is ordered picks, not a free multi-select; show the order number on each pick.

## 3b3. No repeated content on the next page
- Don't repeat on the next page what the previous page already showed (e.g. 本題得分 must not show the answers again). Exception: the host's judging pages show answers on both steps because everyone watches the judging.

## 3b4. Game log = full story, in processing order
- Each question's log follows the game flow: question → cards before answering → judge reveals own answer → everyone's answers → field result (學校、脫口秀、逆轉山丘、競標場…) → this question's score. Entries written earlier during the reveal are re-sorted into this order when the question is scored; a test checks the order.
- Every field and card effect is written to the game log, with who did what and the result (脫口秀: who got +1, or 這題不加分; 命題中心: who picked the question; 學校 who; 迴轉壽司店 who passed what to whom).
- A side effect of an action goes in brackets on the same line, not as a separate line: 💣 B 猜對，把炸彈（❌❌）傳給 D（時間到，隨機）. A turned-over card that did not work gets its own short line under the card that caused it (✖ …（…）無效：…), written once.
- Score explanations list items in the order they are processed: answer → field → cards (雙倍、加分、懲罰). Points that a field or card gives during the question are counted in that question's 本題得分 and its log line.
- An effect that changes score during an animation also shows on the animation.

## 3b5. In-game card texts show only what applies now
- On the in-game (not settings) big card, parts that don't apply to this game are light grey: player-count tiers, stage-specific points, 最低分 extras when not lowest. Check every card when adding one.

## 3b6. Effect timing and complete explanations
- An effect starts only AFTER the thing that triggered it. Example: with blind card play, each card is affected only by cards turned over before it, never by later ones. For every field/card, check what was active at the moment of the action.
- A score explanation must add up to the number shown. Include everything that changed the score during that question, e.g. 答案得分 +3、⛰️ 逆轉山丘 +1、🪢 懲罰卡 −1 → total +3.
- The game log shows each event once, at the moment it happened, in time order. Don't repeat it inside another line (e.g. 💣 炸彈爆炸 gets its own line after the score line, not merged into it).

## 3b7. Buttons people choose from
- Choice buttons don't carry penalty text when the context already says it (說得出來 / 說不出來, not 說不出來（扣 1 分）). For judge buttons see 2c.
- Every data-* parameter on a button must be non-empty (an empty data-mode="" is dropped by the click handler and the button is dead). A test scans the source for empty data-* values.

## 3c. Avatars / icons line up with text
- Every avatar or icon next to text must be vertically centred with that text, for BOTH emoji avatars and uploaded-photo avatars (img), in titles, chips, buttons, lists, cards.
- Photo avatars must be clipped to a circle (img + border-radius needs overflow:hidden).
- Check with a script: for each avatar, compare its vertical centre with the adjacent text's centre on every screen; flag > 15% of the avatar height.

## 4. Re-arrange the whole page
- After inserting the new part, re-plan the page's order, spacing and placement as a whole. Don't just fill an empty spot or overlay something.
- Check narrow (phone) and wide (host) widths; nothing may cover the toolbar or other content.
- Lay out by the SCREEN, not by a fixed grid: a group with few items is centred and sized to its content (3 answers = a centred block, not 3 cells of a 5-cell row). For grids of cards: up to 5 in one row; more than 5 → two rows split evenly (6 = 3+3, 8 = 4+4, 7 = 4+3). Cards in the same row have the same height.
- Something that appears/disappears inside a card (e.g. 「考慮用卡中…」) sits on an existing line and is no taller than that line, so the card does not change height.
- Warnings and hints that appear because of a setting (e.g. the 題數公平性 or 勾的題目太少 warning) must never push the buttons the user is pressing. Put them where nothing the user is about to press sits below them (in 設定: at the very bottom, above 設定完成), or reserve their space. If neither works, drop the warning.
- Pictures for every count: when a layout depends on how many players/teams there are, screenshot each count that changes the layout (e.g. 3, 4, 5, 6, 8 players; solo is 3–8 players) and look at all of them before sending.
- Pictures for the worst case: example screenshots must show every feature that can appear on that screen at once, with the LONGEST content (12-character names, several used cards, all tags, long questions), at the user's screen size (host 2560 wide and 1280×800, phone 390). Check that nothing overflows, is cut off, or becomes too small.

## 4a. Screen inventory: check every screen's state, not only the changed one
These mistakes kept slipping through, so this check is mandatory before every delivery:
- Run the screen-inventory script (tests/inv.py): it walks every stage (簡單／普通／困難／專家) × every step (作答前出卡、作答、公布前、公布後) for 4 and 8 players, saves a screenshot of each, writes every visible line into 畫面文字清單.txt and flags: (a) the same line twice outside the answer area, (b) the judge's name more than once outside the answer area, (c) any right/wrong result visible before the judge presses 公布我的答案, (d) card-usage lines such as 「X 用了懲罰卡」. 0 flags is required. Then open the screenshots and read them yourself.
- Same thing, same component: when several stages show the same kind of data (answers + result), ONE function renders all of them; only the content (選項／選人／文字) and the result on the right differ. If two stages look different, merge them. The judge row is always first (on a phone the player's own row comes right after it).
- Hidden information must not leak: nothing that depends on the judge's answer (答對／答錯, 自動判分, points) appears before the judge reveals.
- Waiting states: whenever the game waits for players (知道了, card windows, votes…), each player card on the host shows that player's state for THIS step, so the host knows who we are waiting for; never a stale state from another step (e.g. 「決定好了」 while waiting for 知道了). Check the host on a phone-sized screen and on desktop.
- Names in the question, option buttons and revealed answers: name only, no avatar (avatars draw the eye and hide the name). Where an avatar is shown (player cards, seats, answer rows), it sits left of the name on the same line.
- The host screen shows only what is needed right now. No rule hints (「猜對可以用加分卡…」) and no history (「X 用了懲罰卡」) — those belong in 規則 and 紀錄. (A player card may keep 「本題已用：🔀 換人卡」, so the host sees who has an effect this question.)
- Waiting for phones (「知道了」, decisions): show each person's status inside their existing card on the host screen, where 「決定好了」 normally is. On the host screen never add an extra box or a separate 「目前在等」 list for the same information (phones always keep their own 「目前在等」 bar). When adding this, list EVERY phone page that waits for a press (team mode: map, field, deal, stage end; both modes: blind card pick, 脫口秀, 命題中心, 調查局, 學校…) and cover all of them; the two pages that look the same on a phone are easy to miss. 各自為營 has no 「知道了」 pages any more: those pages count down and move on by themselves.
- A host button that a hidden condition blocks is a dead button: grey it out with the reason visible. A button never silently changes meaning (no 「不等了」 hidden behind a normal label); waits end by a countdown instead.
- The judge is shown by colouring the judge's name in the question yellow; no separate 「👑 主持人：X」 line (only when the question has no judge name, e.g. a custom question).
- Question subject words: solo questions are written with 主持人 and show the judge's name in yellow. Team questions are written with 被猜者 (team mode has no 主持人; the 房主 only runs the big screen and does not guess): the host screen shows 「被猜者」 in yellow, each guesser's phone shows ITS OWN team's 被猜者 name in yellow, and the 被猜者 sees the 「我」 version (French without a 我 version: their own name). New questions must keep this: write 被猜者 in the team banks, 主持人 in the solo bank, and give a 我 version.
- Phones receive a sanitized state WITHOUT the settings object. Anything a phone shows that comes from settings (player count, seat count, role swap…) must be sent explicitly. Test the phone render for several setting values (e.g. 3, 6, 8 players; solo has at most 8) — a test that only checks one value can pass by accident.
- Test a feature by playing it end to end the way the user does (real bots using cards, 再玩一次, 回到設定), not only by calling one function: e.g. ⭐ 必出題 looked fine in a unit test, but in real play bots swapped the stars away.

## 4b. Test buttons the way real players press them
- Clicking on the host screen alone is NOT enough. Test every role: host view, host who also plays (judge and non-judge), remote phone player, spectator; team modes and solo.
- Phone actions travel through the network sanitizer (cleanAct). The host-who-plays path must go through the same sanitizer so local tests catch dropped fields (e.g. data-mode was once dropped → field buttons were dead on phones).
- Run the dead-button detector on each state: click every visible, enabled button; if state, ui and screen are all unchanged, it is a bug (either fix it or make it disabled with a reason).
- When adding a new data-* field to a button, add it to the sanitizer and to a test.
- The dead-button check must visit every sub-state of a flow, not just its first screen: e.g. 學校 after a person is picked and after 送出; 脫口秀 after a card is picked and after 確認; 迴轉壽司店 card picking and 丟牌 (host proxy and phone).
- Test bots must perform every role's steps, including the judge who also picks or writes an answer and judges; if bots get stuck in a field, players will too.
- Bots call actions directly and never press buttons, so they cannot see a button that stays grey. Also run the real-button test (tests/human.py): the host joins as a player and only presses visible, enabled buttons (switching to 房主畫面 when the phone says it waits for the host), bots fill the other seats; no progress for 60 s = stuck, with host and player screenshots. Run a full game for every mode × preset, with the human as judge and not as judge.

## 4c. Flows can't be skipped, and must survive a lost phone
- Everyone plays with a phone (no whiteboard mode): a game starts only when every seat is taken by a phone (solo: exactly the 人數 set in 設定, nobody beyond it can sit down), and the deck has at least 「人數（組隊：隊伍數）× 5 + 3」 cards. The start button says why it is disabled.
- The host has no proxy (代按) buttons (removed 12-25): a disconnected phone reconnects by itself; timed steps resolve automatically on timeout. Never silently skip a field step.
- A field step that needs input (學校, 脫口秀, 命題中心, 調查局) blocks the next button until done; the disabled button names who we are waiting for (e.g. 等房主選…).
- Test each card and field with all phones and with a disconnected phone (host proxy), team and solo.

## 4c2. Only show flows that exist in this game
- If the game has no cards, no card step may appear anywhere (no card windows, dealing, discarding, sushi, hand texts); if it has no fields, no field reveal / field step / field texts. A screen that is still needed (e.g. showing the question before answering) must not mention cards. The rules page writes 「這個遊戲模式沒有開放…」 for the sections that don't exist in this game.
- Check with the long-run tool's 🚫 不用卡片 and 基本設定 (no fields) runs.

## 4c3. Every card and field: animation, log line, real effect
- Every card and every field must (1) play its animation (cards that only matter when they score — 雙倍卡 — play it only when they actually add points), (2) write its game-log line, and (3) really change the state (question swapped, roles swapped, bonus added, hand drawn…).
- An animation must never be overwritten by the next one (e.g. the last card is turned over and the question settles at once): chain the new animation after the unplayed one (setAnim).
- Rare combinations (e.g. two cards that conflict) won't show up in normal runs, so force them: (1) one scenario test per row of the rule table, set up directly (hands, seats, chosen cards), each checking four things at once — the resulting state, the game-log line, the host screen notice, and every affected phone; missing any one = fail; output a table of rule IDs and results. (2) A long run with a deck full of conflicting cards at the maximum player count, checking that nothing gets stuck, the total number of cards never changes, and every notice is logged and shown. (3) A screenshot sheet of each scenario for the user to read. (4) After a big rule change, ask a fresh helper that did not see the discussion to compare DESIGN_RULES.md with the code.
- A turned-over card never goes back to the hand (the one exception: a 加分卡 with a wrong answer, see DESIGN_RULES.md): it is either 「✅ 生效」 or 「✖ 無效」 (used up) with the reason shown on the host, the phone and the log. Cards that stop making sense when their owner becomes the judge (✨ 雙倍卡, ➕ 加分卡, 🪢 懲罰卡) are one group: whether the owner was already judge or became judge later, the card is 無效. Test them together, so a fix for one card is checked on all of them.
- Read the WHOLE test output, not only the FAIL lines: a syntax error stops the runner before any test runs (it once hid a broken build for several steps). Check the syntax step passed, then the FAIL list.
- Every time a flow, card or field changes, run the long-run tool (🔁 自動跑, also tests/run_lrt in run_all) over all modes, presets and player counts and read the report: it checks score maths, rules recomputed independently, card effects, animations, log lines, stuck flows, cards/fields appearing when off, and values dropped on the way to phones. Break something on purpose once to confirm the check catches it.

## 4d. Phone and host must agree
- Phones compute guards (can I use this card?) from the sanitized state (cleanState(stateFor(pid))). Any state a phone-side check needs must be sent and kept by the sanitizer (e.g. cardTime).
- Test: compute usable/guard results on the host state and on the sanitized phone state and compare; list the fields the phone does not receive and check each one.
- When a fix is reported as working, test it from the phone's point of view, not only the host's.
- Dead-button checks on the host are not enough: a phone button can change the host state but look dead on the phone because the value is dropped on the way back (cleanState) — e.g. a card's 是／不是 choice was once stored but never shown. Tests must (a) check every field a phone action uses is kept by cleanAct, (b) compare stateFor(pid) with cleanState(stateFor(pid)) at every step of a bot game and fail on any dropped value, and (c) render the phone view after the round trip.

## 5. Report when delivering
- Before EVERY file sent to the user, go through this whole skill against the whole file (not only the changed parts): all text, every page (host + phone, team + solo), every card and field. Fix what you find before sending.
- In the report, list every new class with its count in the old file (must be 0).
- Also check this skill and DESIGN_RULES.md against each other and against the code before sending. If two rules conflict, ask the user which one to keep, then delete or rewrite the losing rule — never leave an outdated rule next to the new one.
- New classes / colours / font sizes / strings added (expect 0 or very few), each with a reason.
- tests/opens.py result (number of buttons clicked, problems; must be 0).
- tests/taps.py result when buttons, rendering, the anti-double-click guard or the animation gate changed (taps, double taps, problems; must be 0).
- Before/after screenshots of each affected screen. Actually look at them and fix issues before sending.
- Then the usual: tests, undo tests, Vercel re-upload + refresh reminder.

## 5a. Before every push: game, DESIGN_RULES and stats app must agree (do this yourself, every time)
- Run the full suite (`python run_all.py ../index_9.html` in tests). It includes `sync.js`, which compares the three files automatically:
  - versions: APP_VER (0.1_n; after 0.1_99 comes 0.2_00, always two digits) = last version in the DESIGN_RULES「版本號」line = last entry of the stats app VERS (no gaps); DEC_VER = last DVERS entry;
  - every card / field / job code, Chinese name and icon is the same in the game and in the stats app tables (CARDS, FIELDS, JOBS); every phase the game uses has a name in the stats app PHASES;
  - every card / field / job name appears in DESIGN_RULES; old names (the list is in sync.js) are gone from the game, the stats app and this skill (history lines such as「原○○」in the version log are fine);
  - every zh string has fr and the other way round; every card and field has fr name + text.
- Any ✗ must be fixed before pushing. Decide which side is wrong by the rule priority (user decision > DESIGN_RULES > this skill > code). If it is not obvious, or the code works differently from the rule, ask the user first; do not silently change the rule to match the code.
- Also read, by eye, the DESIGN_RULES lines for what this push changed, and the stats app parts that read the same data (new fields in the stats record, renamed things, new phases or buttons). Report what you compared and what did not match.
- When something new is added to the game that the stats app should know (card, field, job, phase, button, setting), add it to the stats app table in the same push, and add a check to sync.js if it can be checked automatically.
- Then copy index_9.html to index.html (sync.js reminds you when they differ) and commit both.