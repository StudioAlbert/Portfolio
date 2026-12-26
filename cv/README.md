# CV téléchargeables

Les PDF derrière le bouton « Télécharger en PDF » sont **générés depuis les pages CV du site**.
Pour changer le CV, modifier la page : le PDF suit à la publication.

| Texte à modifier | PDF généré |
| --- | --- |
| `src/content/page/resume.md` | `public/CV_Sebastien_Albert.pdf` |
| `src/content/page/en/resume.md` | `public/CV_Sebastien_Albert_EN.pdf` |

Les coordonnées et les langues, absentes de la page web, sont dans `contact.json`.

## Quand le PDF est généré

- **À chaque build** (`pnpm build`), donc à chaque PR et à chaque publication du site.
- **Au lancement de `pnpm dev`** : relancer `pnpm cv` après une modification du texte.
- **À la main** : `pnpm cv`.

Il faut Chrome ou Edge. S'il n'est pas trouvé, indiquer son chemin dans `CHROME_PATH`.

Les PDF et les fichiers `cv.html` / `cv-en.html` générés ne sont pas dans Git.

## Règles

- Chaque CV tient sur **une page A4** : l'échelle baisse au besoin jusqu'à 80 %. Au-delà, le build
  s'arrête et demande de raccourcir le texte.
- Garder la structure de `resume.md` : sections Projets, Compétences, Expérience, Formation ; pour une
  expérience, un titre `###`, une ligne `**Employeur** · statut · dates · lieu`, puis des puces. Une
  section absente arrête le build.
- Le sous-titre reprend la première phrase de `description`, dans l'en-tête de la page.
- Mise en page et couleurs : `cv.css`.

## Variante industrie

`cv-industrie.html` → `public/CV_Sebastien_Albert_Industrie.pdf` reste éditée et exportée **à la main**.
Elle n'est pas derrière le bouton du site. Depuis la racine du repo, avec Edge :

```powershell
$edge = (Get-ChildItem "C:\Program Files (x86)\Microsoft\EdgeCore" -Directory |
  Sort-Object Name -Descending | Select-Object -First 1).FullName + "\msedge.exe"
& $edge `
  --headless=new --disable-gpu --no-pdf-header-footer `
  --print-to-pdf="$PWD\public\CV_Sebastien_Albert_Industrie.pdf" `
  "file:///$($PWD -replace '\\','/')/cv/cv-industrie.html"
```
