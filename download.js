// PDF-Reader – Download-Knöpfe
// Dieses Skript findet die Download-Dateien von selbst:
//  1. Es liest aus der Adresse der Seite (z. B. name.github.io/pdf-reader) den GitHub-Namen und das Projekt.
//  2. Es fragt GitHub nach dem neuesten „Release“ und sucht dort die .exe (Windows) und die .dmg (Mac).
//  3. Die Knöpfe zeigen dann direkt auf diese Dateien.
// Du musst hier also nichts ändern, auch nicht bei einer neuen Version.
(function () {
  'use strict';

  var winKnopf = document.getElementById('dl-windows');
  var macKnopf = document.getElementById('dl-mac');

  // ---- Gerät erkennen und passenden Knopf hervorheben ----
  var ua = navigator.userAgent || '';
  var system = /Mac|iPhone|iPad/.test(ua) ? 'mac' : (/Windows/.test(ua) ? 'windows' : '');
  if (system) {
    var passend = system === 'mac' ? macKnopf : winKnopf;
    var anderer = system === 'mac' ? winKnopf : macKnopf;
    passend.classList.remove('nicht-passend');
    passend.classList.add('passend');
    anderer.classList.remove('passend');
    anderer.classList.add('nicht-passend');
    // passender Knopf zuerst
    passend.parentNode.insertBefore(passend, passend.parentNode.firstChild);
    var anleitung = document.getElementById(system === 'mac' ? 'schritte-mac' : 'schritte-windows');
    if (anleitung) anleitung.classList.add('passend');
  }

  // ---- GitHub-Projekt aus der Adresse lesen ----
  var host = location.hostname;                       // z. B. "name.github.io"
  if (!/\.github\.io$/i.test(host)) return;           // lokal geöffnet: Knöpfe springen zur Anleitung
  var nutzer = host.split('.')[0];
  var teil = location.pathname.split('/').filter(Boolean)[0];
  var projekt = teil && !/\.html?$/i.test(teil) ? teil : host; // Seite direkt unter name.github.io

  var releaseSeite = 'https://github.com/' + nutzer + '/' + projekt + '/releases/latest';
  // Falls GitHub nicht antwortet, führen die Knöpfe wenigstens zur Download-Seite
  winKnopf.href = releaseSeite;
  macKnopf.href = releaseSeite;

  fetch('https://api.github.com/repos/' + nutzer + '/' + projekt + '/releases/latest')
    .then(function (antwort) { return antwort.ok ? antwort.json() : null; })
    .then(function (release) {
      if (!release || !release.assets) return;
      release.assets.forEach(function (datei) {
        var name = datei.name.toLowerCase();
        if (name.endsWith('.exe')) setze(winKnopf, datei);
        if (name.endsWith('.dmg')) setze(macKnopf, datei);
      });
      var version = (release.tag_name || '').replace(/^v/i, '');
      if (version) document.getElementById('version').textContent = version;
    })
    .catch(function () { /* kein Problem: Knöpfe zeigen auf die Release-Seite */ });

  function setze(knopf, datei) {
    knopf.href = datei.browser_download_url;
    var mb = Math.round(datei.size / 1048576);
    var klein = knopf.querySelector('small');
    if (klein && mb) {
      klein.textContent = (knopf === winKnopf ? 'Windows 10 und 11' : 'Mac mit Apple-Chip (M1 oder neuer)') + ' · ' + mb + ' MB';
    }
  }
})();
