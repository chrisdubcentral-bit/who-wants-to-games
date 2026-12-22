# Advert videos

Short videos played between stages of the game. Which ones play, after which stage, and on which dates is set on the
**Adverts** tab of the edition's `admin-review.html`, which saves `editions/<name>/data/adverts.json`. Adverts after
the same stage take turns: one per game (a new season counts as a new game), in the order listed. With the tab's
**Order** set to Random, each advert break instead plays any of the adverts showing that day, picked at random.

The compressed 720p copies **are committed to git**, because Netlify builds the test site from the repo. The large
1080p masters are not (see `.gitignore`); they stay in the Marketing project (`Who Wants To Games - Marketing`).

Use the compressed 720p copies, not the 1080p masters:

| File | Shape | Used when |
|---|---|---|
| `celtic-pools-weekly-lottery-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `celtic-pools-weekly-lottery-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `celtic-pools-beanie-promo-landscape-832x464.mp4` | 16:9 | browser / phone held sideways |
| `celtic-pools-beanie-promo-portrait-464x832.mp4` | 9:16 | phone held upright |
| `rhebel-rhebel-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `rhebel-rhebel-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `celtic-in-the-fifties-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `celtic-in-the-fifties-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `beatles-trivial-pursuit-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `beatles-trivial-pursuit-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `beatles-epstein-1967-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `beatles-epstein-1967-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `beatles-rubber-soul-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `beatles-rubber-soul-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `beatles-liverpool-book-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `beatles-liverpool-book-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `celtic-jungle-days-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `celtic-jungle-days-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `celtic-maestro-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `celtic-maestro-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `glasgow-depardon-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `glasgow-depardon-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `glasgow-cookery-book-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `glasgow-cookery-book-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `glasgow-get-around-glasgow-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `glasgow-get-around-glasgow-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `scottish-football-big-quiz-book-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `scottish-football-big-quiz-book-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `scottish-football-99-iconic-moments-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `scottish-football-99-iconic-moments-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `scottish-football-games-of-my-life-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `scottish-football-games-of-my-life-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `britpop-john-harris-book-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `britpop-john-harris-book-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `britpop-modern-life-is-rubbish-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `britpop-modern-life-is-rubbish-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `britpop-definitely-maybe-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `britpop-definitely-maybe-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `britpop-while-we-were-getting-high-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `britpop-while-we-were-getting-high-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `britpop-uncommon-people-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `britpop-uncommon-people-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `britpop-pulp-hardcore-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `britpop-pulp-hardcore-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `britpop-suede-drowners-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `britpop-suede-drowners-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `creation-loveless-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `creation-loveless-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `creation-isnt-anything-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `creation-isnt-anything-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `creation-creation-records-story-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `creation-creation-records-story-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `creation-grand-prix-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `creation-grand-prix-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `oasis-noel-funko-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `oasis-noel-funko-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `oasis-knebworth-book-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `oasis-knebworth-book-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `oasis-gallagher-two-pack-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `oasis-gallagher-two-pack-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `christmas-oral-b-io2-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `christmas-oral-b-io2-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `christmas-whoop-5-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `christmas-whoop-5-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `christmas-pamper-hamper-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `christmas-pamper-hamper-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `christmas-aroma-diffuser-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `christmas-aroma-diffuser-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `sevco-rhebel-rhebel-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `sevco-rhebel-rhebel-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `sevco-tangled-up-in-blue-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `sevco-tangled-up-in-blue-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `sevco-into-the-bear-pit-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `sevco-into-the-bear-pit-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `sevco-taxtopia-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `sevco-taxtopia-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `factory-graphic-album-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `factory-graphic-album-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `factory-ian-curtis-guitar-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `factory-ian-curtis-guitar-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `factory-without-a-trace-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `factory-without-a-trace-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `factory-joy-division-poster-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `factory-joy-division-poster-portrait-720x1280.mp4` | 9:16 | phone held upright |
| `factory-shadowplayers-landscape-1280x720.mp4` | 16:9 | browser / phone held sideways |
| `factory-shadowplayers-portrait-720x1280.mp4` | 9:16 | phone held upright |

Sources, in `Who Wants To Games - Marketing/editions/CelticPools/Adverts/` (Celtic Pools) and
`…/editions/celtic/Adverts/` (everything else):

- Weekly lottery: `weekly-lottery/output/`.
- Beanie promo: `BeaniePromo/`. Its files are smaller than their names say (832x464 and 464x832), and two are named
  with the wrong shape: `Beanie-CelticPools-Landscape-1280x720.MP4` and `Beanie-CelticPools-Portrait-1080x1920.MP4` are
  the ones used here.
- Rhebel Rhebel t-shirts: `rhebel-rhebel/output/` (9 seconds, links to the shop at rhebelrhebel.myspreadshop.co.uk).
- Celtic in the Fifties book: `celtic-in-the-fifties/output/` (9 seconds, Matt Corr's book, links to Amazon UK via
  https://link.amazon/B0b6VfMs3, which carries the whowantstowin-21 affiliate tag).
- Jungle Days book: `jungle-days/output/` (9 seconds, John Wight's book on supporting Celtic in the 1980s, links to
  Amazon UK via https://link.amazon/B0cvMPYl5, which carries the whowantstowin-21 affiliate tag).
- Beatles Trivial Pursuit (Beatles edition): `…/editions/beatles/Adverts/trivial-pursuit/output/` (9 seconds, links to
  Amazon UK via https://link.amazon/B00nXlBW7, which carries the whowantstowin-21 affiliate tag).
- 1967 – The World of Brian Epstein and The Beatles (Beatles edition): `…/editions/beatles/Adverts/epstein-1967/output/`
  (9 seconds, Gary Kemp and Simon Halfon's book, links to Amazon UK via https://link.amazon/B05BPxPjM, which carries
  the whowantstowin-21 affiliate tag).
- Rubber Soul Super Deluxe box set (Beatles edition): `…/editions/beatles/Adverts/rubber-soul/output/` (9 seconds,
  links to Amazon UK via https://link.amazon/B0gTSoIVr, which carries the whowantstowin-21 affiliate tag).
- The Beatles' Liverpool book (Beatles edition): `…/editions/beatles/Adverts/beatles-liverpool/output/` (9 seconds,
  Mike Haskins' guide, links to Amazon UK via https://link.amazon/B0i6DIVhA, which carries the whowantstowin-21
  affiliate tag).
- Maestro, the Paul McStay autobiography: `maestro/output/` (9 seconds, links to Amazon UK via https://link.amazon/B044pK3Hd,
  which carries the whowantstowin-21 affiliate tag).
- Glasgow by Raymond Depardon (Glasgow edition): `…/editions/glasgow/Adverts/depardon-glasgow/output/` (9 seconds,
  photo book, links to Amazon UK via https://link.amazon/B08I0c4DY, which carries the whowantstowin-21 affiliate tag).
- The Glasgow Cookery Book (Glasgow edition): `…/editions/glasgow/Adverts/glasgow-cookery-book/output/` (9 seconds,
  links to Amazon UK via https://link.amazon/B075Nwu09, which carries the whowantstowin-21 affiliate tag).
- Get Around Glasgow t-shirt shop (Glasgow and Scottish Football editions): `…/editions/glasgow/Adverts/get-around-glasgow/output/` (9 seconds,
  links to the shop at getaroundglasgow.myspreadshop.co.uk).
- The Big Scottish Football Quiz Book (Scottish Football edition):
  `…/editions/scottish-football/Adverts/big-quiz-book/output/` (9 seconds, Gavin Noon's book, links to Amazon UK via
  https://link.amazon/B0eRE0ePW, which carries the whowantstowin-21 affiliate tag).
- 99 Iconic Moments in Scottish Football (Scottish Football edition):
  `…/editions/scottish-football/Adverts/99-iconic-moments/output/` (9 seconds, Mark Poole's book, links to Amazon UK via
  https://link.amazon/B02coJSKS, which carries the whowantstowin-21 affiliate tag).
- Games of My Life (Scottish Football edition): `…/editions/scottish-football/Adverts/games-of-my-life/output/`
  (9 seconds, Alex Ferguson's memoir with Michael Moritz, links to Amazon UK via https://link.amazon/B0ec3qnBo, which
  carries the whowantstowin-21 affiliate tag).
- Britpop! by John Harris (Britpop edition): `…/editions/britpop/Adverts/john-harris-book/output/` (9 seconds, the
  "Cool Britannia and the Spectacular Demise of English Rock" book, links to Amazon UK via
  https://link.amazon/B0dUOAWaV, which carries the whowantstowin-21 affiliate tag).
- Blur, Modern Life Is Rubbish orange vinyl (Britpop edition):
  `…/editions/britpop/Adverts/modern-life-is-rubbish/output/` (9 seconds, links to Amazon UK via
  https://link.amazon/B00yXgJaX, which carries the whowantstowin-21 affiliate tag). Limited edition: check it is
  still on sale.
- Oasis, Definitely Maybe vinyl (Britpop edition): `…/editions/britpop/Adverts/definitely-maybe/output/`
  (9 seconds, links to Amazon UK via https://link.amazon/B08EHOM3v, which carries the whowantstowin-21 affiliate
  tag).
- While We Were Getting High by Kevin Cummins (Britpop edition):
  `…/editions/britpop/Adverts/while-we-were-getting-high/output/` (9 seconds, photo book, links to Amazon UK via
  https://link.amazon/B0aHhqi2C, which carries the whowantstowin-21 affiliate tag). Low stock: check it is still on sale.
- Uncommon People by Miranda Sawyer (Britpop edition): `…/editions/britpop/Adverts/uncommon-people/output/` (9 seconds,
  links to the Kindle edition on Amazon UK via https://link.amazon/B0bgChQRc, which carries the whowantstowin-21
  affiliate tag).
- Hardcore: The Cinematic World of Pulp (Britpop edition): `…/editions/britpop/Adverts/pulp-hardcore/output/` (9 seconds,
  links to Amazon UK via https://link.amazon/B0azNDfhF, which carries the whowantstowin-21 affiliate tag). Low stock:
  check it is still on sale.
- Suede, The Drowners 30th anniversary picture disc (Britpop edition): `…/editions/britpop/Adverts/suede-drowners/output/`
  (9 seconds, links to Amazon UK via https://link.amazon/B0azO0xAr, which carries the whowantstowin-21 affiliate tag).
  Limited edition of 1000: check it is still on sale.
- My Bloody Valentine's Loveless by Mike McGonigal (Creation edition): `…/editions/Creation/Adverts/loveless/output/`
  (9 seconds, 33⅓ book, links to the Kindle edition on Amazon UK via https://link.amazon/B08HesZEQ, which carries the
  whowantstowin-21 affiliate tag).
- My Bloody Valentine, Isn't Anything vinyl (Creation edition): `…/editions/Creation/Adverts/isnt-anything/output/`
  (9 seconds, Domino reissue LP, links to Amazon UK via https://link.amazon/B09QPjO04, which carries the
  whowantstowin-21 affiliate tag).
- The Creation Records Story by David Cavanagh (Creation edition):
  `…/editions/Creation/Adverts/creation-records-story/output/` (9 seconds, new edition paperback, links to Amazon UK
  via https://link.amazon/B0hDO5Yyr, which carries the whowantstowin-21 affiliate tag).
- Teenage Fanclub, Grand Prix marble vinyl (Creation edition): `…/editions/Creation/Adverts/grand-prix/output/`
  (9 seconds, National Album Day edition LP, links to Amazon UK via https://link.amazon/B08t8DZhz, which carries the
  whowantstowin-21 affiliate tag). Special pressing: check it is still on sale.
- Funko Pop! Rocks: Oasis – Noel Gallagher, No. 257 (Oasis edition): `…/editions/oasis/Adverts/noel-funko/output/`
  (9 seconds, vinyl figure, links to Amazon UK via https://link.amazon/B0dhZW7at, which carries the whowantstowin-21
  affiliate tag).
- Oasis: Knebworth by Jill Furmanovsky and Daniel Rachel (Oasis edition): `…/editions/oasis/Adverts/knebworth-book/output/`
  (9 seconds, hardback photo book, links to Amazon UK via https://link.amazon/B0d34IZbu, which carries the
  whowantstowin-21 affiliate tag).
- Funko Pop! Rocks: Oasis – Liam & Noel Gallagher 2 Pack (Oasis edition):
  `…/editions/oasis/Adverts/gallagher-two-pack/output/` (9 seconds, two vinyl figures, links to Amazon UK via
  https://link.amazon/B097nsiPA, which carries the whowantstowin-21 affiliate tag).
- Oral-B iO2 electric toothbrush (Christmas edition): `…/editions/Christmas/Adverts/oral-b-io2/output/` (9 seconds, Night
  Black with travel case, links to Amazon UK via https://link.amazon/B044Rbf4n, which carries the whowantstowin-21
  affiliate tag).
- WHOOP 5.0 fitness band (Christmas edition): `…/editions/Christmas/Adverts/whoop-5/output/` (9 seconds, 12-month Peak
  membership, links to Amazon UK via https://link.amazon/B06rlVo0u, which carries the whowantstowin-21 affiliate tag).
- Nurture by Nature pamper set (Christmas edition): `…/editions/Christmas/Adverts/pamper-hamper/output/` (9 seconds, six-piece
  vegan spa gift box, links to Amazon UK via https://link.amazon/B0dwW7V4W, which carries the whowantstowin-21 affiliate tag).
- Salubrito aroma diffuser (Christmas edition): `…/editions/Christmas/Adverts/aroma-diffuser/output/` (9 seconds, white
  100ml essential oil diffuser, links to Amazon UK via https://link.amazon/B09UrpGOL, which carries the whowantstowin-21 affiliate tag).
- Rhebel Rhebel t-shirts (Sevco edition): `…/editions/Sevco/Adverts/rhebel-rhebel/output/` (9 seconds, bubble gum card
  version, links to the shop at rhebelrhebel.myspreadshop.co.uk).
- Tangled Up in Blue by Stephen O'Donnell (Sevco edition): `…/editions/Sevco/Adverts/tangled-up-in-blue/output/`
  (9 seconds, hardback book, links to Amazon UK via https://link.amazon/B04xUKD2f, which carries the whowantstowin-21
  affiliate tag). Low stock: check it is still on sale.
- Into the Bear Pit by Craig Whyte (Sevco edition): `…/editions/Sevco/Adverts/into-the-bear-pit/output/`
  (9 seconds, links to the Kindle edition on Amazon UK via https://link.amazon/B004tTODF, which carries the whowantstowin-21
  affiliate tag).
- Taxtopia by The Rebel Accountant (Sevco edition): `…/editions/Sevco/Adverts/taxtopia/output/`
  (9 seconds, links to the Kindle edition on Amazon UK via https://link.amazon/B0gsJGzZJ, which carries the whowantstowin-21
  affiliate tag).
- Factory Records: The Complete Graphic Album by Matthew Robertson (Factory edition):
  `…/editions/factory/Adverts/graphic-album/output/` (9 seconds, Thames & Hudson paperback, links to Amazon UK via
  https://link.amazon/B03DeBaoq, which carries the whowantstowin-21 affiliate tag).
- Ian Curtis Miniature Guitar Replica by Axman (Factory edition): `…/editions/factory/Adverts/ian-curtis-guitar/output/`
  (9 seconds, 1/4 scale handmade replica, links to Amazon UK via https://link.amazon/B08aZ9GAT, which carries the
  whowantstowin-21 affiliate tag).
- Without a Trace by Shirley Baker (Factory edition): `…/editions/factory/Adverts/without-a-trace/output/` (9 seconds,
  hardback book of 1960s Manchester and Salford street photographs, links to Amazon UK via https://link.amazon/B0fmaLkHM,
  which carries the whowantstowin-21 affiliate tag).
- Joy Division tribute poster by AllStarMedia (Factory edition): `…/editions/factory/Adverts/joy-division-poster/output/`
  (9 seconds, limited edition of 999, unofficial, links to Amazon UK via https://link.amazon/B0gdGhCpo, which carries the
  whowantstowin-21 affiliate tag).
- Shadowplayers by James Nice (Factory edition): `…/editions/factory/Adverts/shadowplayers/output/` (9 seconds, new
  edition paperback, links to Amazon UK via https://link.amazon/B04Kizina, which carries the whowantstowin-21 affiliate tag).
- The Oasis edition also shows two of the Britpop videos: `britpop-definitely-maybe-*` and
  `britpop-while-we-were-getting-high-*` (same files and links, no separate copies).
