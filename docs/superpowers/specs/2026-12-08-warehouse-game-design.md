# Pick · Pack · Ship — warehouse game (short design)

**Intent:** a fun hackathon demo. Players pick products from warehouse shelves, pack them into boxes for each destination on an order, and ship them. What they packed becomes the order's allocation draft. No real data. Kept simple.

**Goals:** a browser game in plain HTML/JS/Canvas with 80s-style 2D pixel graphics and keyboard controls. Each order ends in shipping/packing labels that act as the allocation draft.

**Non-goals:** real data, Salesforce, touch controls, accurate warehouse operations, saving a real draft.

**Approaches considered:** a game engine (Phaser and similar) or sprite-sheet art. Both were dropped as overkill. Plain Canvas drawn in code at 320×200 and scaled 3× was chosen and approved.

**Design (approved via mockup, `warehouse-game/mockup.html`):**
- **Screen:** HUD (order, level, timer, score), product shelves, packing stations (one box per destination, with a ticket), and a dock with a truck.
- **Play:** grab one product at a time and drop it in the box that needs it. A wrong drop buzzes and costs points. A complete box seals onto a pallet at its station. Press Shift at it to flag it READY (Space only grabs and packs; R returns the last item in hand, all levels). A forklift (queued, one box at a time) drives over, lifts the pallet, and lowers it into the truck. When everything is loaded, the truck drives off. (User direction, 2026-12-08: the player doesn't carry boxes to the dock.)
- **Levels:** 3 orders, each adding destinations (including non-school locations) and products.
- **Boss order (level 4, SO-1999 "District Rollout"):** shows what a large order looks like.
  - 8 boxes to 8 sites (trimmed from 18 after playtesting: too long), 18 products on the shelves, 39 cases with some 5–6-case lines, 3:00 clock, played in 3 waves (Grades K, 1, 2). Each wave swaps the shelves to that grade's aisle.
  - 3 packing stations. Shift slides the sealed pallet to a staging area in the dock (holds 3), and the next site rises into the station at once (user direction, 2026-12-08). A site from the next grade waits locked ("NEXT AISLE") until its aisle opens. The forklift loads from staging.
  - The pick cart holds 3 cases (R returns one), and the forklift drives faster.
  - The output is a manifest (a sites × products grid per wave) plus one label per site.
  - Same timing rule as the other levels (user direction, 2026-12-08). A race, not a quantity puzzle.
  - Builder's calls: a fixed aisle per wave instead of a scrolling warehouse; no second forklift.
- **Output:** after each order (shipped or out of time), a sheet of shipping labels, one per box. Each label shows From, Ship To, type, barcode/tracking, contents packed vs ordered, and a SHIPPED / SHORT stamp. It also has a fake **Save draft** button.
- **Extras:** WebAudio bleeps; original chiptune music (`music.js`), with Clock In on the title, Conveyor Bop in play and Deadline on the boss, faster under 10s; M mutes all, N toggles music; pause (P); high score in localStorage.

**Cabinet and characters (added 2026-12-08):** the game sits in an arcade cabinet styled as a wooden shipping crate (marquee, how-to-play card above the controls, coin door). Dragging the quarter into the slot starts the game; Enter still works. A select screen offers four characters (Worker, Angela, Kevin, Chris), drawn as 12×14 pixel maps in `characters.js` from coworker photos (the photos are not stored). The last pick is remembered per browser.

**Obstacles (added 2026-12-08):** each fires when a random 15–75% of the order's cases are packed (at least 6s apart), with an alarm and villain sting.
- **RMA (1–3 per level):** a site cuts a line by 1–2. If the box holds more than the new amount, the line shows e.g. 5/3 with a red flag, the box shows RMA HOLD, and Shift is blocked until Space takes the extra cases out and each one is carried back and shelved with Space (+50; R can't return RMA cases, and packing waits until they're shelved) (user direction). If it holds the new amount or less, the line just gets an RMA tag (user direction).
- **Order adjustment (one per level, added 2026-12-08):** a site adds 1–2 cases to a line on an open box, preferring finished lines (user direction; the count and timing are the builder's call). The box reopens and leaves the forklift queue until the extras are packed. The line gets a yellow ADJ tag, and the label shows ADJ +n.
- **Backorder (one per level from the second order on, builder's call):** a product on the shelves runs out (shelf shows OUT). Unfilled lines go gray with B/O and the box seals without them; labels stamp SHIPPED · B/O and the manifest marks B/O cells. No point penalty.

**Hold shipments (added 2026-12-08):** from order 2 on, 1–2 boxes are tagged "NOT BEFORE" the real ship date + 5 days. The dock shows SHIP DATE (today, fixed; it doesn't advance). H at a sealed tagged box sends the forklift to park it in the HOLD area under the truck; held boxes count as done and their labels get a green HELD · SHIPS stamp. Shift on a tagged box is the trap: the dock master pops up over the truck (stop sign, "TOO SOON!" bubble, whistle) and stops it and the forklift takes it to HOLD anyway, −300 and a red HELD · DOCK MASTER stamp (user direction). Used in orders 2, 3 and the boss, not order 1 (builder's call). The tag is set when the order comes up and never changes (user direction). In the boss, H slides the pallet straight into a HOLD row at the bottom of the dock, and the next site fills the station.

**Builder's calls:** fictional district (Oak Valley USD) and product names. A wrong item stays in your hands; press R to return it. The truck drives off once every box is loaded.
