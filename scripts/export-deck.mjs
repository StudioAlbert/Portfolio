// Exports an Obsidian "Slides Extended" deck to a static reveal.js site under
// public/decks/<yyyy-mm>/. Generated output: never edit it by hand, re-run the script.
//
//   node scripts/export-deck.mjs "<deck .md, relative to the vault>" <yyyy-mm>
//
// What it does:
//   - reads the deck frontmatter (theme, width, height, margin, center, slideNumber,
//     transition, css) and writes an index.html that boots reveal.js with it;
//   - copies the deck body to slides.md, rewriting ![[image.png]] to ![](media/<web-safe>)
//     and <!-- element … --> to reveal's <!-- .element: … -->;
//   - copies the deck images, the reveal.js files it needs, the deck CSS and the fonts
//     and images that CSS references.

import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, posix, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const portfolio = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const vault = resolve(portfolio, "..");

const [deckArg, period] = process.argv.slice(2);
if (!deckArg || !/^\d{4}-\d{2}$/.test(period ?? "")) {
	console.error('usage: node scripts/export-deck.mjs "<deck .md, relative to the vault>" <yyyy-mm>');
	process.exit(1);
}

const deckPath = resolve(vault, deckArg);
if (!existsSync(deckPath)) {
	console.error(`deck not found: ${deckPath}`);
	process.exit(1);
}
const deckDir = dirname(deckPath);
const outDir = join(portfolio, "public", "decks", period);

/** "AIGC2026 - logo green.png" -> "aigc2026-logo-green.png" */
function webSafe(name) {
	const ext = extname(name).toLowerCase();
	const base = name
		.slice(0, name.length - extname(name).length)
		.normalize("NFD")
		.replace(/[̀-ͯ]/g, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
	return base + ext;
}

function parseFrontmatter(text) {
	const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
	if (!match) return { front: {}, body: text };
	const front = {};
	let listKey = null;
	for (const line of match[1].split(/\r?\n/)) {
		const item = /^\s*-\s+(.*)$/.exec(line);
		if (item && listKey) {
			front[listKey].push(item[1].trim());
			continue;
		}
		const pair = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
		if (!pair) continue;
		const [, key, raw] = pair;
		if (raw === "") {
			listKey = key;
			front[key] = [];
		} else {
			listKey = null;
			front[key] = raw.trim();
		}
	}
	return { front, body: text.slice(match[0].length) };
}

const { front, body } = parseFrontmatter(await readFile(deckPath, "utf8"));

// --- slides.md -------------------------------------------------------------
const media = new Map(); // source file name -> web-safe name
const slides = body
	.replace(/!\[\[([^\]]+)\]\]/g, (_, name) => {
		const safe = webSafe(name);
		media.set(name, safe);
		return `![](media/${safe})`;
	})
	.replace(/<!--\s*element\s+/g, "<!-- .element: ");

// --- reveal.js -------------------------------------------------------------
const reveal = join(portfolio, "node_modules", "reveal.js");
const theme = `${front.theme ?? "black"}.css`;
const revealFiles = [
	["dist/reset.css", "reveal/reset.css"],
	["dist/reveal.css", "reveal/reveal.css"],
	["dist/reveal.js", "reveal/reveal.js"],
	[`dist/theme/${theme}`, `reveal/theme/${theme}`],
	["plugin/markdown/markdown.js", "reveal/plugin/markdown/markdown.js"],
	["plugin/notes/notes.js", "reveal/plugin/notes/notes.js"],
];

// --- deck CSS, plus the files it points at ---------------------------------
/** Copies a CSS file into css/ and follows its @import and url() references. */
async function copyCss(src, seen) {
	if (seen.has(src)) return;
	seen.add(src);
	const text = await readFile(src, "utf8");
	await write(join(outDir, "css", basename(src)), text);
	for (const [, ref] of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
		if (/^(https?:|data:|\/)/.test(ref)) continue;
		const refSrc = resolve(dirname(src), ref);
		if (!existsSync(refSrc)) {
			console.warn(`  ! missing CSS reference: ${ref}`);
			continue;
		}
		if (ref.endsWith(".css")) await copyCss(refSrc, seen);
		else await copy(refSrc, join(outDir, "css", ref));
	}
}

async function write(dest, text) {
	await mkdir(dirname(dest), { recursive: true });
	await writeFile(dest, text);
}

async function copy(src, dest) {
	await mkdir(dirname(dest), { recursive: true });
	await copyFile(src, dest);
}

// --- write it out ----------------------------------------------------------
if (existsSync(outDir)) {
	console.log(`replacing ${relative(portfolio, outDir)} (${(await readdir(outDir)).length} entries)`);
	await rm(outDir, { recursive: true });
}

await write(join(outDir, "slides.md"), slides);

for (const [name, safe] of media) {
	await copy(join(deckDir, name), join(outDir, "media", safe));
}

for (const [from, to] of revealFiles) {
	await copy(join(reveal, from), join(outDir, to));
}

const cssList = Array.isArray(front.css) ? front.css : front.css ? [front.css] : [];
const seen = new Set();
for (const cssRef of cssList) {
	const src = resolve(vault, cssRef);
	if (!existsSync(src)) {
		console.warn(`  ! CSS not found, skipped: ${cssRef}`);
		continue;
	}
	await copyCss(src, seen);
}

const title = /^#\s+(.+)$/m.exec(body)?.[1]?.trim() ?? period;
const options = {
	width: Number(front.width ?? 1920),
	height: Number(front.height ?? 1080),
	margin: Number(front.margin ?? 0),
	center: front.center === "true",
	slideNumber: front.slideNumber === "true",
	transition: front.transition ?? "slide",
	hash: true,
};
const styles = [
	"reveal/reset.css",
	"reveal/reveal.css",
	`reveal/theme/${theme}`,
	...[...seen].map((src) => posix.join("css", basename(src))),
];

await write(
	join(outDir, "index.html"),
	`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
${styles.map((href) => `<link rel="stylesheet" href="${href}">`).join("\n")}
</head>
<body>
<div class="reveal"><div class="slides">
<section data-markdown="slides.md" data-separator="^\\r?\\n---\\r?\\n" data-separator-notes="^note:"></section>
</div></div>
<script src="reveal/reveal.js"></script>
<script src="reveal/plugin/markdown/markdown.js"></script>
<script src="reveal/plugin/notes/notes.js"></script>
<script>
Reveal.initialize(Object.assign(${JSON.stringify(options, null, 1)}, { plugins: [RevealMarkdown, RevealNotes] }));
</script>
</body>
</html>
`,
);

const slideCount = slides.split(/\r?\n---\r?\n/).length;
console.log(`exported ${slideCount} slides to ${relative(portfolio, outDir)}`);
console.log(`  images: ${[...media.values()].join(", ") || "none"}`);
console.log(`  css: ${[...seen].map((s) => basename(s)).join(", ") || "none"}`);
