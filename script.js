(function () {
  'use strict';

  var WA_NUMBER = '51987168884'; // WhatsApp de Kikode (sin + ni espacios)

  /* Año del pie de página */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* Menú en celular */
  var toggle = document.querySelector('.nav__toggle');
  var menu = document.getElementById('menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* Código que se escribe solo, con el cursor rosa (el sello de Kikode) */
  var box = document.getElementById('typed');
  if (box) {
    var lines;
    try { lines = JSON.parse(box.getAttribute('data-lines')); } catch (e) { lines = null; }
    if (lines && lines.length) {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      box.textContent = '';
      var cursor = document.createElement('i');
      cursor.className = 'cursor';
      cursor.setAttribute('aria-hidden', 'true');

      // Cada línea se arma con etiquetas de color: <c> <v> <p> <s> <n> <d>
      var map = { c: 'c', v: 'v', p: 'p', s: 's', n: 'n', d: 'd' };
      var rows = lines.map(function () {
        var row = document.createElement('span');
        row.className = 'line';
        box.appendChild(row);
        return row;
      });

      // Convierte "<c>texto</c>" en piezas {clase, texto}
      function parse(str) {
        var out = [], re = /<([cvpsnd])>([\s\S]*?)<\/\1>|([^<]+)/g, m;
        while ((m = re.exec(str))) {
          if (m[1]) out.push({ cls: map[m[1]], text: m[2] });
          else out.push({ cls: '', text: m[3] });
        }
        return out;
      }
      function render(row, pieces, count) {
        row.textContent = '';
        var left = count;
        for (var i = 0; i < pieces.length && left > 0; i++) {
          var take = pieces[i].text.slice(0, left);
          left -= take.length;
          var span = document.createElement('span');
          if (pieces[i].cls) span.className = pieces[i].cls;
          span.textContent = take;
          row.appendChild(span);
        }
      }
      var parsed = lines.map(parse);
      var totals = parsed.map(function (p) {
        return p.reduce(function (a, b) { return a + b.text.length; }, 0);
      });

      if (reduce) {
        parsed.forEach(function (p, i) { render(rows[i], p, totals[i]); });
        rows[rows.length - 1].appendChild(cursor);
      } else {
        var li = 0, ci = 0;
        (function step() {
          if (li >= parsed.length) { return; }
          ci++;
          render(rows[li], parsed[li], ci);
          rows[li].appendChild(cursor);
          if (ci >= totals[li]) {
            li++; ci = 0;
            setTimeout(step, 160);
          } else {
            setTimeout(step, 24);
          }
        })();
      }
    }
  }

  /* Formulario: arma el mensaje y abre WhatsApp */
  var form = document.getElementById('form');
  if (form) {
    var errorBox = document.getElementById('error');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nombre = document.getElementById('nombre').value.trim();
      var tipo = document.getElementById('tipo').value;
      var mensaje = document.getElementById('mensaje').value.trim();
      if (!nombre) {
        errorBox.hidden = false;
        document.getElementById('nombre').focus();
        return;
      }
      errorBox.hidden = true;
      var texto = 'Hola Kikode, soy ' + nombre + '. Necesito una web para: ' + tipo.toLowerCase() + '.';
      if (mensaje) texto += ' ' + mensaje;
      var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(texto);
      window.open(url, '_blank', 'noopener');
    });
  }
})();