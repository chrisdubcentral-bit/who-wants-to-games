# Who Wants To Games

A set of themed "Who Wants To Win…" quiz games that all run on one shared game engine, each with its own
question review system. Every edition has its own wording, stages, categories, questions, colours and images,
while the gameplay, admin tools and storage come from the engine. A fix to the engine reaches every edition.
Plain HTML, CSS and JavaScript. No frameworks, no build step.

## Editions

| Edition | Folder | Theme |
|---|---|---|
| Who Wants To Win The European Cup — Celtic Edition | `editions/celtic/` | Celtic football quiz in the "Celtic European Nights" style |
| Who Wants To Play Shea Stadium — Beatles Edition | `editions/beatles/` | Beatles quiz: the band's journey from Hamburg to Shea Stadium. Still in the Celtic colours |
| Who Wants To Play The Barras — Glasgow Edition | `editions/glasgow/` | Glasgow quiz: a band's tour of eight Glasgow venues, from Nice N Sleazys to The Barras. "Red Wash" gig-poster look |
| Who Wants To Play Knebworth — Oasis Edition | `editions/Oasis/` | Oasis quiz: from the Boardwalk to Knebworth. "Access All Areas" look: the user's mod-roundel collage behind every screen and the home screen as a backstage pass on a lanyard, in sky blue, navy, red and cream. Live since 2026-12-06; icons and link preview from `tools/brand/make-oasis-images.js` |
| Who Wants To Sign To Creation — Creation Records Edition | `editions/Creation/` | Creation Records quiz: from The Living Room to a Number One album. "Mustard Wall" look from the McGee painting. Live since 2026-12-06; icons from `tools/brand/make-creation-images.js` |
| Who Wants To Win The Scottish Cup — Scottish Football Edition | `editions/scottish-football/` | 153 years of Scottish football: eight Scottish Cup rounds to the Hampden Final. "Hampden Roar" navy, saltire blue and lion-rampant yellow over a floodlit Hampden photo, with cup-tie ticket questions; icons from `tools/brand/make-scottish-football-images.js` |
| Who Wants To Be A Britpop Star — Britpop Edition | `editions/britpop/` | Britpop quiz: the bands, hits, magazines and hangers-on, from a Camden pub gig to a Number One album. "Wall of colour" look: the pop-art collage behind every screen, torn cream paper, poster blue, brick red and mustard. Live since 2026-12-02; icons and link preview from `tools/brand/make-britpop-images.js` |
| Who Wants To Play The Haçienda — Factory Records Edition | `editions/factory/` | Factory Records quiz: from the Lesser Free Trade Hall to The Haçienda. Industrial look: the backdrop of hazard stripes and a factory skyline, with a weathered enamel factory sign (`assets/img/factory-emblem.svg`). Live since 2026-12-22; icons and link preview from `tools/brand/make-factory-images.js` |
| Who Wants To Win The Club World Cup — Manchester United Edition | `editions/ManUnited/` | Manchester United quiz: eight steps from Relegation Fodder to World Club Champions. "Theatre of Dreams" near-black, United red and trophy gold with a golden globe trophy. Not live yet (`"hosted": false`, not in `server/top100/editions.js`); icons from `tools/brand/make-manunited-images.js` |
| Who Wants To Win The Banter Years? — Sevco Edition | `editions/Sevco/` | Rangers 1998–2012 satire: eight steps from Wim Stops The 10 to Liquidation. "Shop Window" look: the user's 1970s-style EBT bubble gum cards as a wall behind every screen, with a red, dark blue, royal blue, light blue and white stripe; the home screen is a painted shop sign over the cards moving in columns (`assets/card-wall.js`, 68 cards in `assets/img/cards`). Still card-wall pictures from `mockups/sevco-front/render-wall.js`. Live since 2026-12-13; icons and link preview from `tools/brand/make-sevco-images.js` |
| Who Wants To Win Christmas | `editions/Christmas/` | Christmas quiz: films, songs, Number Ones, telly, traditions, food and adverts, from Junior Elf to Deputy Santa. "Northern Lights" look: a snowy forest with a moving aurora and falling snow (`assets/snow.js`) on the front page, and spinning presents instead of the newspaper. Live since 2026-12-12; icons and link preview from `tools/brand/make-christmas-images.js` |

To add another, see [Starting a new edition](#starting-a-new-edition).

## Running it

The pages load their questions from JSON files, and browsers block that when a page is opened
by double-clicking. Run it from a local web server instead:

1. Open this folder in VS Code.
2. Install the **Live Server** extension (by Ritwick Dey) if you don't have it.
3. Right-click the `index.html` in the project root and choose **Open with Live Server**. It lists the editions.

| Page | What it is |
|---|---|
| `index.html` | List of editions (development only) |
| `editions/<name>/index.html` | An edition's game, e.g. `editions/celtic/index.html` |
| `editions/<name>/admin-review.html` | An edition's question review (approve, reject, edit, import, publish) and its Adverts tab |
| `tests/test-runner.html` | Unit tests for the game rules, validation and picker |

Live Server has no online Top 100 behind it, so the Top 100 shows "Couldn't reach the Top 100" there. To try it
locally, run `npm install` once and then `npm run dev`, and open `http://localhost:8888`. That serves the same
files plus a working Top 100 kept in memory (empty each time it starts). See [Online Top 100](#online-top-100).

## Playing on a phone

The game is one responsive page: on a phone the answers stack in a single column, the tournament
ladder is hidden so the question has the room (the stage name still shows above it) and the 50:50 button stays
within reach at the bottom of the screen. Each edition's `manifest.webmanifest` and the icons in its `assets/img/` let
it be added to a phone's home screen as an app. The examples below use the Celtic edition; swap in another edition's folder as needed.

### Testing in a desktop browser

In Chrome or Edge press `F12`, then `Ctrl+Shift+M` to toggle the device toolbar and pick a phone such
as "iPhone 14" or "Pixel 7". Refresh after switching so the layout and fonts settle.

### Testing on your phone

1. Make sure the phone and the PC are on the same Wi-Fi.
2. In `.vscode/settings.json`, change `"liveServer.settings.host"` to `"0.0.0.0"` and `"liveServer.settings.useLocalIp"` to `true`,
   then stop and restart Live Server. Change them back to `"127.0.0.1"` and `false` when you finish, because the admin
   page can only save straight into the question folder on 127.0.0.1.
3. Find the PC's address: run `ipconfig` in a terminal and look for **IPv4 Address** under your Wi-Fi adapter
   (e.g. `192.168.1.72`).
4. On the phone open `http://<that address>:5500/editions/celtic/index.html`.
5. If it doesn't load, Windows Firewall is probably blocking it. The first time Live Server starts you may
   get a prompt asking to allow it on private networks; otherwise allow **Node.js** or **Code** through the
   firewall for private networks.

The phone and the PC each keep their own statistics, because those are stored in the browser.

### Adding it to the home screen

- **Android (Chrome):** menu (⋮) → **Add to Home screen**.
- **iPhone (Safari):** Share → **Add to Home Screen**.

Over plain `http://` on your home network this makes a shortcut that opens full-screen. Installing it as a
proper app that works offline needs the game hosted over `https://`, for example on GitHub Pages or Netlify.

## Sharing a test link

Testers play a hosted copy on Netlify (free plan), built from the GitHub repo's **`live`** branch. Day-to-day work
goes to `main` and testers don't see it until it's copied to `live`.

`tools/build.js` makes the hosted copy in `dist/`: the game, the approved questions and the advert videos. An edition with no
approved questions yet is left out, so a new edition can be worked on without testers seeing it. The
question review page, pending and rejected questions, import batches and tests are left out. `netlify.toml` tells
Netlify to run it, so you never need to run it yourself (`node tools/build.js` still works locally to check the output).

### Setting it up (once)

1. In Netlify choose **Add new site → Import an existing project → GitHub**, allow access to the
   `who-wants-to-games` repository and pick it.
2. Set **Branch to deploy** to `live`. Leave the build command and publish directory as they are; Netlify reads them
   from `netlify.toml`. Then deploy.
3. You get a link like `https://something.netlify.app` to send to testers. You can rename it in the site's settings.

The live site's own domain is **`https://whowantstowin.co.uk`** (set up in Netlify under Domain management as the
primary domain; `www.` and `http://` forward to it). It replaced `https://whowantstowin.netlify.app` on 2026-12-06.
Netlify gives the build the primary domain as `URL`, so the link previews, sitemap and robots.txt use it.

### Updating what testers see

Publish any question changes and push your work to `main`, then copy `main` to `live`:

```
git push origin main:live
```

Netlify rebuilds the site a minute or two later. The link stays the same.

### One site, every edition

Every edition lives on the one Netlify site; there's no new site per edition. With two or more editions the front page
is a "Choose your quiz" page (written by `writeLandingPage` in `tools/build.js`) with the same 3D carousel as the
About page (see "About and Contact pages"). The project's own `index.html` is only a launcher for working locally. Each edition also gets a short address, e.g. `https://whowantstowin.co.uk/celtic`. The build
writes these as 301 redirects in `dist/_redirects`, because the game pages must really be served from
`/editions/<id>/`. The Share button and the link preview (og:url) use the short address.

**Holding an edition back.** Put `"hosted": false` in its `data/edition.json`. The build then leaves it out, even if it
has approved questions. Remove the line (or set it to `true`) when it's ready to go live. With only one edition hosted,
the front page goes straight to that edition, as before.

**Site logo.** The "Who Wants To Win" logo and social media pictures are in `media/brand/`. The front page uses
`logo.svg`, `icon-192.png` and `icon-180.png`. Its link preview uses `share-1200x630.png`. Use `profile-400.png` (or
`profile-1024.png`) as the profile picture on social accounts and `x-header-1500x500.png` as the X header. To change
the logo, edit `tools/brand/make-brand.js`, then run `npm install` and
`node make-brand.js Anton-Regular.ttf ../../media/brand` in that folder. The script turns the lettering into
outlines, so the logo looks the same everywhere without loading a font.

**Old address.** The site used to be called `wintheeuropeancupceltic`. After renaming it, upload
`tools/legacy-redirect/` (it holds just a `_redirects` file) as a separate site with the old name. It forwards old
links and QR codes. Check that the new name inside that file is right before uploading. Since 2026-12-06 that file
forwards straight to `whowantstowin.co.uk`; re-upload it to the old site whenever the address in it changes.

Each tester's statistics stay on their own device; the Top 100 is shared by everyone. Because the link is `https://`, adding it to a phone's
home screen installs it as a proper app. The build asks search engines not to list the site, but anyone with the link
can play, and the approved questions and answers can be read from the page's files, as with any browser game.

## Online Top 100

One Top 40 per edition, shared by every player (the files and the API keep the old "top100" name). The number of
places is `LIMIT` in `engine/js/game/ranking.js`. It runs on the same Netlify site:

- `netlify/functions/top100.mjs`: the API the game calls (`/api/top100`). The logic is in `server/top100/`.
- **Netlify Blobs** keeps each board as one small file (`server/top100/blobs-store.js`). Unlike Netlify Database,
  which is billed for every hour it's awake, Blobs has nothing to keep running. Two entries saved at the same moment
  can't overwrite each other: a save only goes through if the file hasn't changed since it was read.
- `netlify/database/migrations/`: the old Top 100 table (and the site statistics). The first time the function reads
  a board that isn't in Blobs yet, it copies it across from there, once. Never edit a migration that has been
  deployed; add a new numbered file.
- `moderation/banned-words.json`: the word filter (see below).
- `admin/top100.html`: moderation page, published at `https://<your site>/admin/top100.html`.

### Setting it up (once)

1. Nothing to create for Blobs: Netlify sets it up for the function automatically.
2. In **Site configuration → Environment variables**, add:
   - `TOP100_ADMIN_KEY`: the password for the admin page. Make it long and random.
   - `TOP100_IP_SALT`: any random text. It makes the stored IP hashes impossible to reverse and signs the run tokens, so changing it stops games in progress from entering the Top 100.
3. Deploy (`git push origin main:live`).

### How it stops cheating and abuse

- **Run tokens:** when a game starts, the game asks the server for a signed token holding the start time (nothing is
  stored). An entry needs a token, and the run must have lasted at least 3 seconds per question answered. A game started without a
  connection can't be entered (the player is told why).
- **Plausible results only:** the server checks that the cups, rounds won, stage reached, rounds played and time all fit
  the edition's tournament, and works out the stage name itself.
- **Rate limits:** 120 saved entries an hour per connection. IP addresses are only stored as a salted hash.
- **Limits of this:** the game runs in the browser, so someone determined could still script a perfect run in a
  believable time. Stopping that would need the server to deal and mark every question.

### Word filter

`moderation/banned-words.json` lists words and phrases that can't be used in a name or town. Its `_help` section explains
the lists: `words` (whole words only, so "Scunthorpe" is fine), `anywhere` (blocked inside other words too), and
extra lists per edition under `editions` (rival clubs and sectarian terms for Celtic). The checker ignores capitals and
accents and sees through tricks like `f.u.c.k`, `fuuuck`, `sh1t` and look-alike letters. Links, emoji and symbols
are refused too.

The board is re-checked every time it loads, so after adding a word and deploying, any existing entry that uses it
disappears straight away. It stays in storage and the admin page shows it as **Blocked**.

### Admin page

Open `/admin/top100.html` on the site and enter `TOP100_ADMIN_KEY`. It lists every stored entry: the board plus up to
80 spares below it, so hiding one lets the next move up. **Hide** takes one off the board (and **Show** puts it back).
Entries caught by the word list are marked **Blocked**.

### Starting a fresh board

Change `BOARD` at the top of `server/top100/handlers.js` (e.g. to `"2027"`) and deploy. The old board stays in
storage under the old name.

### Tests

`npm run test:server` runs the server tests: the word filter, result checks (using games played through the real
engine), the API with an in-memory store, and the Blobs storage against the local Blobs server from `@netlify/blobs`.

## Sharing scores

Players on the Top 100 get a **Share Your Score** button (on the Top 100 page and on the results screen). It shares a
message like "I'm number 12 in the Top 100 on Who Wants To Win The European Cup (Celtic Edition)… Can you beat me?"
with a link to the game, plus a scorecard picture drawn in the browser (name, town, position, cups, round, 50:50).

- **Phones and tablets:** opens the phone's own share menu (WhatsApp, Instagram, Facebook, Messages…), with the picture.
- **Computers:** a panel with WhatsApp, X, Facebook, Copy Message and Save Image.
- The wording is in `text.share` in the edition's `data/edition.json`; the code is `engine/js/game/share.js`.
- Shared links end in `?utm_source=shared-score`, so the dashboard counts the visits they bring as **Shared scores**,
  and the **Shared scores** panel shows how many players shared and how.

**Link previews:** the game page has preview tags, so links to it show a card with
`editions/celtic/assets/img/share-preview.png` (1200 × 630) on Facebook, WhatsApp, X and iMessage. The build makes the
picture's address absolute using the site address Netlify supplies (`URL`; set `SITE_URL` to override, e.g. once you
have your own domain). Facebook keeps previews for a while: after changing the picture, paste the link into
https://developers.facebook.com/tools/debug/ and press **Scrape Again**.

## About and Contact pages

`about.html`, `contact.html` and `thanks.html` (styled by `site.css`) sit at the project root and at the root of the
live site (`/about`, `/contact`). Each edition's home screen links to them, as does the "Choose your quiz" page.

- **About:** the site logo, a 3D carousel of every hosted edition, the X account (@WhoWants2Win), the Instagram
  account (@whowantstowingames), the Facebook page and a Contact button. Add other social accounts next to these
  under "Follow us", and in the footer of the "Choose your quiz" page (`tools/build.js`).
  - **The carousel** shows each game's front page in miniature: the current one in the middle, the others tilted
    either side. It moves both ways with the arrows, a swipe or drag, the ← → keys and the dots, and loops round.
    `about.js` moves it. The front page has the same carousel: the build copies it from between the `carousel:start`
    and `carousel:end` markers in `about.html`, so change it there and both pages update. The build writes one card per hosted edition between the `editions:start` and
    `editions:end` markers, using the home screen's words (`text.home` and `vars.start` in `data/edition.json`) and
    picture (`images.home`, or `images.prize`), so new editions appear on their own. The cards in the project's own
    `about.html` are a copy for Live Server and are replaced in the build.
  - **Each edition's look** on its card (fonts, colours, backdrop) is in `editions/<id>/about-card.css`, which styles
    `.front.<id>`. The build links it between the `edition-styles` markers. Without one, the card gets a plain look in
    the edition's background colour. For a new edition, copy another edition's file and change the colours and fonts.
- **Contact:** Name, Email Address, Subject (a drop-down) and Message. It's a **Netlify form**: Netlify finds it when
  it deploys and emails each message out. Spam protection is a hidden trap field that bots fill in, Google reCAPTCHA
  (Netlify's own, so no Google keys are needed) and Netlify's spam filter. After sending, people land on `thanks.html`.
- The form only sends from the Netlify site, not when testing locally.

**Setting it up (once), in the Netlify dashboard:**
1. **Forms → Enable form detection**, then deploy again so Netlify finds the form.
2. **Forms → Form notifications → Add notification → Email notification**: form `contact`, sent to
   the contact Gmail address (it's kept out of the code so it can't be harvested by spammers).
3. Send a test message from the live `/contact` page. Messages are also listed under **Forms → contact**; anything
   marked as spam is under **Spam submissions**.

## Site statistics

A dashboard of anonymous visit figures, at `https://<your site>/admin/stats.html` (same admin key as the Top 100 page;
locally `npm run dev` then `http://localhost:8888/admin/stats.html`, key `dev`). Pick 7 days, 30 days, 90 days,
12 months or your own dates. It shows:

- visits, visitors, average and typical time on site, and how many leave within 10 seconds without playing;
- visits per day (hover for visitors and games; **Show as table** for the numbers);
- **adverts**: views, clicks (and whether the video or the button was tapped), click rate, skips and how long people
  watched before skipping, and how many watched to the end;
- how far players get in their first season, stage by stage;
- where visitors come from, time-on-site bands, phone / desktop / tablet, countries and regions.

**Telling your posts apart:** add `?utm_source=` to links you share, e.g.
`https://<your site>/?utm_source=facebook-group` or `?utm_source=newsletter`. Each shows as its own source. Shares on
WhatsApp and in apps usually arrive with no referrer, so they show as Direct unless tagged.

**Leaving yourself out:** open the game once on each of your devices with `?notrack` on the end of the address. That
device is no longer counted (open it with `?track` to undo).

**Privacy:** no cookies, nothing saved on the player's device for tracking, and no IP addresses stored. Each visit gets
a random id that only exists while the page is open. Unique visitors are counted with a salted code of IP address and
browser that includes the date, so it changes daily and can't be traced to a person or followed across days. Players
with Do Not Track or Global Privacy Control switched on aren't counted. The How To Play page tells players this.
Figures older than about 13 months are deleted automatically. The admin's preview of unpublished questions isn't counted.

How it fits together: `engine/js/core/analytics.js` (in the game), `netlify/functions/stats.mjs` and `server/stats/`
(the server), `netlify/database/migrations/0002_create-stats.sql` (the tables, created on the next deploy) and
`admin/stats.html` (the dashboard). Advert sign-ups aren't visible here: those are in the advertiser's affiliate account.

## How the game works

These rules come from the engine and apply to every edition. Stage names, the prize and the wording come from each
edition's data; the examples here are from the Celtic edition.

- A ladder of stages, set in the edition's `data/meta/stages.json`. Celtic has 8: 1st Qualifier → 2nd Qualifier → Playoff → First Round → Second Round → Quarter Finals → Semi Final → Final.
- One question per stage. A wrong answer means elimination.
- One question per stage is followed, when you get it right, by a spinning newspaper splash (Celtic: "Celtic Progress in Europe"; the Christmas edition restyles it as a spinning present).
  It clears itself after about three seconds, or tap or press any key to skip it.
- **Sound:** a crowd cheer plays after each correct answer. Turn it on or off on the How To Play page (saved in
  the browser). The cheer is generated in the browser; to use a real recording instead, save it as
  `editions/<name>/assets/sfx/cheer.mp3` (make sure you're allowed to use it). To switch sound off for everyone and
  hide the toggle, set `"sound": { "enabled": false }` in the edition's `data/edition.json` (Celtic: off for now).
- **Adverts:** an edition can play a short video between stages, after the newspaper. Every edition has the same
  breaks: after round 2, then after every 4 rounds (so rounds 2 and 6 of the eight, in every season).
  It plays muted, a Skip button appears after a few seconds, and the time it holds the game is given back so it
  doesn't count towards your Top 100 time. The adverts showing take turns, one per break, carrying on into the next
  game, or the edition can pick them at random (Celtic does). They are managed
  on the [Adverts tab](#managing-adverts) and stored in the edition's `data/adverts.json`. The videos live in
  `media/ads/` at the project root (the compressed 720p copies only; see `media/ads/README.md`). If a video is
  missing the game simply carries on.
- **50:50:** once per game, removes two wrong answers. It isn't handed back if you play on into a new season.
- **Seasons:** win the Final and you can start another season as holders, from the stage set by `seasons.restartStage`
  (Celtic: the First Round, five questions). You can keep going until a wrong answer, and you keep the prizes already won.
- If you refresh mid-game you can resume; ending the campaign instead counts as being knocked out at that stage.
- Keyboard: `A`–`D` or `1`–`4` to answer, `F` for 50:50.
- Statistics are saved in the browser (localStorage).
- **Top 100:** anyone who finishes a game can enter their name and city or town. It ranks by most prizes won,
  then the furthest round reached, then players who didn't use the 50:50, then the fastest time. A champion who
  plays on keeps one row, which is updated as they win more. The board is online and shared by all players (see
  [Online Top 100](#online-top-100)). The ranking rules are in `engine/js/game/ranking.js`, used by the game and the server.

## Reviewing questions

Each edition has its own questions, in three files in `editions/<name>/data/questions/`:

- `pending-questions.json`: waiting for review
- `approved-questions.json`: live in the game
- `rejected-questions.json`: rejected, with the reason

In the edition's `admin-review.html` you can approve, reject (with a reason), edit, add, import and export questions.
The search box on the Review page looks through the question, answers, tags and labels, and also finds questions by
id: `q_000527`, `q527`, or several ids at once. The status filter starts on Pending; if a search finds nothing there,
a button offers to show the matches in all questions.
The dashboard's **Assign Questions To Rounds** panel lets you move any question to another round, or change its
difficulty, without sending approved questions back for review. Click a round name in the coverage table to jump to its questions.
Every question is checked automatically before approval: length, four different answers, a valid
correct answer, stage, category, difficulty, and duplicates against the approved list.

### Publishing

A browser can't change files on your disk by itself, so your changes are kept in the browser until you **Publish**:

- **Chrome / Edge:** Publish asks you to pick the edition's `data/questions` folder (e.g. `editions/celtic/data/questions`) once, then saves the three files directly.
  This only works when the admin page is open on `http://127.0.0.1:5500` or `http://localhost:5500`. On the PC's network
  address (e.g. `http://192.168.1.72:5500`, used for phone testing) the browser blocks saving to folders, so Publish downloads
  the files instead.
- **Other browsers:** Publish downloads the three files. Copy them into the edition's `data/questions` folder, replacing the old ones.

The project's `.vscode/settings.json` tells Live Server to ignore the `data` folder. Without it, Live Server
reloads the page after the first file is saved and the other files are never written.

Until you publish, the game in the **same browser** uses your unpublished questions and shows a "Preview mode" chip,
so you can try changes first.

Unpublished questions are kept in the browser's IndexedDB, which has far more room than localStorage (about 5 million
characters, shared by every edition on the same address). An edition with no unpublished changes stores at most a small
note of when it was last published. Copies left in localStorage by older versions are moved across the next time any
edition's admin page opens on the same address. If the browser can't save your latest changes, the page shows
**Not backed up: publish now**: click Publish before you refresh or close it. Clearing the browser's site data deletes
unpublished changes, so publish first.

If new questions are added to the files while you have unpublished changes (for example a new batch in
`pending-questions.json`), the review page adds them to your unpublished copy when it next loads, so they are not hidden
or lost on the next Publish.

## Managing adverts

The **Adverts** tab on the edition's `admin-review.html` lists every advert with a video preview. For each one you can:

- switch it **on or off**;
- give it a **Show from** and/or **Show until** date, so a time-limited advert starts and stops by itself (both days
  included, using the player's own date). Its badge says **Showing now**, **Starts …**, **Ended …** or **Off**;
- change when the **Skip** button appears, the **advertiser name** shown under the video, the **button text** and
  the **link**;
- change the **turn order** (the adverts take turns in the order listed), or **delete** it.

Breaks come after round 2, then every 4 rounds, in every edition (`FIRST_BREAK` and `BREAK_EVERY` in
`engine/js/core/adverts.js`). The **Order** setting above the list chooses which advert plays in a break. **Take
turns** plays the adverts showing today one after another, one per break, carrying on into the next game. **Random**
(Celtic) plays any of them, picked at random, never the same advert twice in one game. It is saved as `"order"` in
`adverts.json`. (Older adverts have an `"after"` stage in the file; it is no longer used.)

The panel at the top says which adverts are showing today. Changes are kept in the browser until you click
**Save Adverts** (separate from the questions' Publish). The first time, Chrome or Edge asks for the edition's `data`
folder (e.g. `editions/celtic/data`, the one with `edition.json` in it); other browsers download `adverts.json` to
copy there. Then push to `live` as usual. The game reads the adverts file fresh each time it starts, so phones get
the change as soon as the site is rebuilt, and dated adverts switch on and off by themselves without another push.

**A new advert:** put its compressed videos in `media/ads/`, then click **Add Advert**, type the file names (just the
file name is enough) and fill in the rest. The tab checks the files are there. New adverts start switched off.

## Seed questions: please fact-check

The Celtic edition's starter questions (48 approved, 10 pending) were written from general knowledge and should be checked
before you rely on them. Some pending questions are broken on purpose so you can see the validation working:

- `q_000106`: two identical answers
- `q_000107`: duplicate of an approved question
- `q_000108`: too short
- `q_000109`: no question mark and the wrong difficulty for its stage (warnings only)
- The last pending question uses the old format from the original brief and is upgraded automatically on load.
  Its old id clashes with an approved question, so it gets a new id.

## Project layout

One shared engine, and one folder per edition. A fix to the engine reaches every edition.

```
index.html                 lists the editions (development only)
engine/                    shared by every edition
  css/                     base, components, animations, game, admin; chrome.css is the game show look
  js/core/                 config, edition wording, storage, validation, search, migrations, sound, utilities
  js/data-sources/         JSON loading, admin working copy, publishing
  js/game/                 engine (pure rules), picker, controller, stats, leaderboard, screens
  js/admin/                admin store and views
  js/ui/                   DOM helpers, modal, toast, ladder
editions/
  celtic/
    index.html             the game page (loads ../../engine)
    admin-review.html      question review
    manifest.webmanifest   home-screen app settings
    theme.css              colours and design tokens
    assets/                logo, prize image, icons (and sfx/cheer.mp3 if added)
    data/edition.json      the edition's wording
    data/adverts.json      the adverts played between stages (Adverts tab)
    data/meta/             stages.json, categories.json
    data/questions/        pending / approved / rejected
    data/imports/          question batches as they were first written
media/ads/                 advert videos played between stages (compressed 720p copies)
media/brand/               the site logo, icons and social media pictures (made by tools/brand/)
netlify/functions/         the online Top 100 and site statistics APIs (Netlify Functions)
netlify/database/          database tables (migrations): site statistics, and the old Top 100 copied to Blobs
server/top100/             the Top 100's checks, word filter and storage, used by the function
moderation/                banned-words.json, the Top 100 word filter
admin/top100.html          Top 100 moderation page (published at /admin/top100.html)
admin/stats.html           site statistics dashboard (published at /admin/stats.html)
server/stats/              the site statistics: event checks, report and storage
tools/build.js             makes dist/, the game-only copy for a web host (dist/ is not in git)
tools/dev-server.mjs       local server with a working Top 100 (npm run dev)
netlify.toml               tells Netlify how to build the test site from the live branch
tests/                     browser unit tests (run against the Celtic data); tests/server/ for the Top 100 server
```

## Edition wording

Everything that makes an edition what it is lives in its own folder, e.g. `editions/celtic/`. The wording is in `data/edition.json`:
the team and prize names, the newspaper name and headlines, the home page title and tagline, and the How To Play,
results, Top 100 and stats wording. `{team}`, `{prize}`, `{prizes}`, `{champion}`, `{game}` and `{start}` are
filled in from its `vars` section. Stage names are in `data/meta/stages.json`. `seasons.restartStage` sets where a
champion's next season starts.

The colours are in `theme.css`, the images in `assets/`, and the page titles in the two pages and the manifest.
Both pages also have a `<meta name="storage-prefix">` tag, which keeps each edition's stats, Top 100 and unpublished
admin changes separate. Every edition needs its own prefix. Publish also remembers a separate question folder per edition.

### Starting a new edition

Copy `editions/celtic` to `editions/<name>`, then change `data/edition.json` (including its `id`, which must match
the folder name; set `vars.season` if later runs shouldn't be called "Season 2", e.g. Beatles: "Album"), the stages, categories and questions, `theme.css`, the images, the titles, and the storage prefix.
Add a line for it to the root `index.html` and to the [Editions](#editions) table above. For its online Top 100,
add it to `server/top100/editions.js` (the build warns if you forget) and, if needed, give it its own word list under
`editions` in `moderation/banned-words.json`.

### Adding a batch of questions from a text file

`node tools/add-questions.mjs <edition> <file.txt>` adds questions written one per line as
`difficulty | category | question | correct answer | wrong | wrong | wrong | tag; tag` to the edition's Pending list.
It shuffles the answers, picks the round from the difficulty, runs the same checks as the review page and skips
questions already in the edition. Add `--dry` to check a file without writing anything. The Beatles batches in
`editions/beatles/data/imports/` were made this way.

**From a web page, with Claude Code:** type `/add-questions <edition> <url>`, optionally followed by how many and a
topic. Claude reads the page, writes the batch file and runs this tool for you. The steps it follows are in
`.claude/skills/add-questions/SKILL.md`.

## Adding to it later

- **More stages or categories:** edit the edition's `data/meta/stages.json` or `categories.json`.
- **A cloud database:** add a new data source next to `engine/js/data-sources/json-file-source.js` with the same functions.
- **Schema changes:** bump `schemaVersion` and add a step in `engine/js/core/migrations.js`.
