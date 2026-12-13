/* Sevco edition only: the moving wall of EBT cards behind the front page, as in mockups/sevco-front (design 5).
   Each column is a shuffled run of cards, doubled so the slow scroll loops without a seam; neighbouring columns move
   in opposite directions. edition.css shows the wall only on the front page. The still pictures card-wall.jpg / card-wall-portrait.jpg stay underneath until the cards load. */
(function () {
  var CARDS = ['advocaat.jpg','amoruso.jpg','andreflo.jpg','andrews.jpg','arteta.jpg','bain.jpg','ball.jpg','bernard.jpg','bonnissel.jpg','boumsong.jpg','boyd.jpg','buffel.jpg','burke.jpg','caniggia.jpg','capucho.jpg','christiansen.jpg','colleau.jpg','cuellar.jpg','davis.jpg','deboer.jpg','dickson.jpg','dodds.jpg','eggen.jpg','ferguosnbarry.jpg','gavinrae.jpg','georgeadams.jpg','greig.jpg','hutton.jpg','ianmurray.jpg','kanchelskis.jpg','khizanishvili.jpg','klos.jpg','konterrman.jpg','kyrgiakos.jpg','leguen.jpg','lovenkrands.jpg','malcolm.jpg','mccann.jpg','mcleish.jpg','mclelland.jpg','mendes.jpg','mols.jpg','moore.jpg','murray.jpg','muscat.jpg','nerlinger.jpg','nieto.jpg','novo.jpg','numan.jpg','ogilvie.jpg','ostenstad.jpg','papac.jpg','penttila.jpg','prso.jpg','rae.jpg','ricksen.jpg','rodriguez.jpg','ross.jpg','sionko.jpg','souness.jpg','stevensmith.jpg','thompson.jpg','vanlingen.jpg','vanoli.jpg','vignal.jpg','waltersmith.jpg','waterreus.jpg','wouters.jpg'];
  // Only as many columns as the screen shows, so phones don't download cards nobody sees
  var w = window.innerWidth;
  var COLS = w <= 560 ? 3 : w <= 900 ? 5 : 8, PER = 8;
  var wall = document.querySelector('.card-wall .wall');
  if (!wall) return;
  wall.style.setProperty('--cols', COLS);
  var deck = CARDS.slice();
  for (var i = deck.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
  for (var c = 0; c < COLS; c++) {
    var col = document.createElement('div');
    col.className = 'col';
    col.style.setProperty('--t', (60 + Math.random() * 40).toFixed(0) + 's');
    var run = deck.slice(c * PER, c * PER + PER);
    if (run.length < PER) run = run.concat(deck.slice(0, PER - run.length));
    run.concat(run).forEach(function (name) {
      var img = new Image();
      img.src = 'assets/img/cards/' + name; img.alt = ''; img.decoding = 'async';
      col.appendChild(img);
    });
    wall.appendChild(col);
  }
}());
