# Stein Ventures GmbH

Statische, zweisprachige Website (Deutsch/Englisch) ohne Build-Schritt. Der Inhalt dieses Ordners
ist der Inhalt des GitHub-Repos.

## Lokal ansehen

`index.html` per Doppelklick im Browser öffnen. Oder im Ordner einen kleinen Server starten:

    python3 -m http.server 8080

und http://localhost:8080 aufrufen.

## Aufbau

- `index.html` und die weiteren Seiten im Hauptordner
- `assets/site.css` Gestaltung, Farben stehen oben als Variablen
- `en/` englische Fassung aller Seiten
- `assets/site.js` Hintergrundanimation und Effekte
- `assets/fonts/` Schriften, lokal ausgeliefert (kein Google Fonts)
- `llms.txt`, `robots.txt`, `sitemap.xml`, `CNAME`

## Texte ändern

Jede Seite gibt es zweimal: deutsch im Hauptordner, englisch unter `en/`.
Bei Änderungen immer beide Fassungen anpassen und `llms.txt` nachziehen.

## Veröffentlichen mit GitHub Pages

1. Neues Repo anlegen und den Inhalt dieses Ordners hochladen.
2. Settings → Pages → Deploy from a branch → `main`, Ordner `/ (root)`.
3. Unter Custom domain die Domain eintragen (`www.stein-ventures.com`, steht bereits in `CNAME`).
4. Beim Domain-Anbieter: CNAME `www` auf `<github-name>.github.io`, dazu A-Records für die Hauptdomain
   auf 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153. MX-Records nicht anfassen.
5. Nach der DNS-Umstellung „Enforce HTTPS" aktivieren.
