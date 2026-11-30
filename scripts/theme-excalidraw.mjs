// Reapplique la palette STABILO BOSS sur les exports SVG d'Excalidraw.
//
// Excalidraw ecrit ses couleurs en attributs de presentation (fill="#1e1e1e"),
// qui ont une specificite nulle : une regle CSS dans le SVG les bat. On injecte
// donc un bloc <style> plutot que de reecrire les centaines de valeurs inline.
// Les couleurs d'origine restent dans le fichier, et le script est idempotent.
//
// A relancer apres chaque re-export depuis Excalidraw :
//   node scripts/theme-excalidraw.mjs
//
// Les contrastes en commentaire sont ceux du texte (#E0E0E0) sur la boite.

import fs from "node:fs";
import path from "node:path";

const MEDIA_DIR = "src/content/project/_media";

const MAP = [
	['[fill="#ffffff"]', "fill:#151612", "fond du panneau"],
	['[fill="#1e1e1e"]', "fill:#E0E0E0", "texte"],
	['[stroke="#1e1e1e"]', "stroke:#E0E0E0", "traits"],
	['[fill="#868e96"]', "fill:#82837E", "silver-fence"],
	['[stroke="#868e96"]', "stroke:#82837E", "silver-fence"],
	['[fill="#5f3dc4"]', "fill:#BFFA37", "annotations -> stabilo-boss"],
	['[fill="#f1f3f5"]', "fill:#24271d", "boite neutre"],
	['[fill="#d0ebff"]', "fill:#2f3a22", "entree (9,1:1)"],
	['[fill="#ffec99"]', "fill:#4a5a1f", "etape (5,7:1)"],
	['[fill="#fff3bf"]', "fill:#4a5a1f", "etape (5,7:1)"],
	['[fill="#d3f9d8"]', "fill:#55682a", "sortie (4,6:1)"],
];

const MARKER = "palette-stabilo";
const block = `<style class="${MARKER}">
${MAP.map(([sel, decl, why]) => `${sel}{${decl}} /* ${why} */`).join("\n")}
</style>`;

const files = fs
	.readdirSync(MEDIA_DIR, { recursive: true })
	.filter((f) => f.endsWith(".svg"))
	.map((f) => path.join(MEDIA_DIR, f));

let done = 0;
for (const file of files) {
	const svg = fs.readFileSync(file, "utf8");
	if (svg.includes(MARKER)) {
		console.log(`= deja theme : ${file}`);
		continue;
	}
	if (!svg.includes("svg-source:excalidraw")) {
		console.log(`- pas un export Excalidraw, ignore : ${file}`);
		continue;
	}
	// Juste apres la balise ouvrante, pour rester valide quel que soit l'export.
	const at = svg.indexOf(">") + 1;
	fs.writeFileSync(file, svg.slice(0, at) + block + svg.slice(at));
	console.log(`✓ theme : ${file}`);
	done++;
}
console.log(`\n${done} fichier(s) traite(s) sur ${files.length} SVG trouve(s).`);
