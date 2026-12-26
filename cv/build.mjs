/**
 * Génère les CV téléchargeables (HTML puis PDF, une page A4) depuis les pages CV du site.
 *
 *   src/content/page/resume.md     → cv/cv.html    → public/CV_Sebastien_Albert.pdf
 *   src/content/page/en/resume.md  → cv/cv-en.html → public/CV_Sebastien_Albert_EN.pdf
 *
 * Seules les coordonnées et les langues viennent d'ailleurs : cv/contact.json.
 * `--optional` (pnpm dev) : un échec avertit sans bloquer. Sinon il arrête le build.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.studio-albert.com";
const contact = JSON.parse(fs.readFileSync(path.join(ROOT, "cv/contact.json"), "utf8"));

const VARIANTS = [
	{
		lang: "fr",
		source: "src/content/page/resume.md",
		html: "cv/cv.html",
		pdf: "public/CV_Sebastien_Albert.pdf",
		sections: {
			projects: "Projets",
			skills: "Compétences",
			experience: "Expérience",
			education: "Formation",
		},
	},
	{
		lang: "en",
		source: "src/content/page/en/resume.md",
		html: "cv/cv-en.html",
		pdf: "public/CV_Sebastien_Albert_EN.pdf",
		sections: {
			projects: "Projects",
			skills: "Skills",
			experience: "Experience",
			education: "Education",
		},
	},
];

// --- Markdown → HTML : le sous-ensemble utilisé par resume.md ----------------

const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function inline(text) {
	return escapeHtml(text.trim())
		.replace(/`([^`]+)`/g, "<code>$1</code>")
		.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
			if (url.startsWith("#")) return label;
			// Lien vers une page du site entière (« section Projets ») : sur papier, l'adresse est plus utile.
			if (/^(\/en)?\/projects\/$/.test(url))
				return `<a href="${SITE}${url}">${SITE.slice(8)}${url.slice(0, -1)}</a>`;
			return `<a href="${url.startsWith("/") ? SITE + url : url}">${label}</a>`;
		})
		.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
		.replace(/(^|[\s(])_([^_]+)_(?=$|[\s).,;])/g, "$1<em>$2</em>");
}

function parse(file) {
	const text = fs.readFileSync(path.join(ROOT, file), "utf8").replace(/\r\n/g, "\n");
	const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
	if (!match) throw new Error(`${file} : frontmatter introuvable`);
	const description = match[1].match(/^description:\s*(.+)$/m)?.[1] ?? "";
	const [intro, ...blocks] = match[2].split(/^## /m);
	const sections = new Map();
	for (const block of blocks) {
		const [title, ...rest] = block.split("\n");
		sections.set(title.trim(), rest.join("\n").trim());
	}
	return { description, intro: intro.trim().split(/\n\s*\n/), sections };
}

const bullets = (text) => [...text.matchAll(/^- (.+)$/gm)].map((m) => m[1]);

// --- Blocs du CV ---------------------------------------------------------------

function job({ title, dates = "", employer = "", items = [] }) {
	return `<div class="job">
	<div class="job-head"><h3>${title}</h3><span class="dates">${dates}</span></div>
	${employer ? `<p class="employer">${employer}</p>` : ""}
	${items.length ? `<ul>${items.map((i) => `<li>${inline(i)}</li>`).join("")}</ul>` : ""}
</div>`;
}

/** « ### Titre », puis « **Employeur** · statut · dates · lieu », puis des puces. */
function experience(text) {
	return text
		.split(/^### /m)
		.filter((block) => block.trim())
		.map((block) => {
			const [title, ...rest] = block.split("\n");
			const meta = rest.find((l) => l.trim() && !l.startsWith("- ")) ?? "";
			const parts = meta.split(" · ");
			// Les dates commencent à la première partie, après l'employeur, qui contient une année.
			const at = parts.findIndex((p, i) => i > 0 && /\d{4}/.test(p));
			return job({
				title: inline(title),
				employer: inline((at < 0 ? parts : parts.slice(0, at)).join(" · ")).replace(
					/<\/?strong>/g,
					"",
				),
				dates: at < 0 ? "" : inline(parts.slice(at).join(" · ")),
				items: bullets(rest.join("\n")),
			});
		})
		.join("\n");
}

const projects = (text) =>
	`<ul class="plain">${bullets(text)
		.map((b) => `<li>${inline(b)}</li>`)
		.join("")}</ul>`;

/** « **Domaine** — a, b · c » devient un titre et des étiquettes ; sans domaine, des étiquettes seules. */
function skills(text) {
	return bullets(text)
		.map((line) => {
			const [, title, list] = line.match(/^\*\*(.+?)\*\*\s*(?:—\s*)?(.*)$/) ?? [null, "", line];
			// « **Certification** _(organisme, année)_ » : un encadré, pas des étiquettes.
			const cert = list.match(/^_\((.+)\)_$/);
			if (cert)
				return `<div class="cert-box"><strong>${inline(title)}</strong><br>${inline(cert[1])}</div>`;
			const tags = list
				.split(/\s*[,·]\s*(?![^(]*\))/)
				.filter(Boolean)
				.map((t) => `<li>${inline(t)}</li>`)
				.join("");
			return `${title ? `<h3>${inline(title)}</h3>` : ""}<ul class="tags">${tags}</ul>`;
		})
		.join("\n");
}

function page({ lang, source, sections: names }) {
	const { description, intro, sections } = parse(source);
	const get = (key) => {
		const text = sections.get(names[key]);
		if (!text) throw new Error(`${source} : section « ${names[key]} » absente ou vide`);
		return text;
	};
	// « Sébastien Albert — Programmeur…, fondateur…. Suite » : la première phrase, sans le nom.
	const subtitle = description.replace(/^.*? — /, "").split(". ")[0];
	const c = contact[lang];
	return `<!DOCTYPE html>
<!-- Généré par cv/build.mjs depuis ${source} : ne pas modifier. -->
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<title>CV — Sébastien Albert</title>
<link rel="stylesheet" href="cv.css">
</head>
<body>
<main class="page generated">
<aside class="sidebar">
	<div class="photo"><img src="photo.jpg" alt="Sébastien Albert"></div>
	<section><h2>${c.title}</h2>${c.lines.map((l) => `<p>${escapeHtml(l)}</p>`).join("")}</section>
	<section><h2>${names.skills}</h2>${skills(get("skills"))}</section>
	<section><h2>${names.education}</h2>${bullets(get("education"))
		.map((l) => `<p>${inline(l)}</p>`)
		.join("")}</section>
	<section><h2>${c.languagesTitle}</h2>${c.languages.map((l) => `<p>${inline(l)}</p>`).join("")}</section>
</aside>
<article class="main">
	<header>
		<h1>Sébastien Albert</h1>
		<p class="subtitle">${inline(subtitle)}</p>
		${intro.map((p) => `<p class="summary">${inline(p)}</p>`).join("\n\t\t")}
	</header>
	<section class="projects"><h2>${names.projects}</h2>${projects(get("projects"))}</section>
	<section><h2>${names.experience}</h2>${experience(get("experience"))}</section>
</article>
</main>
<script>
// Réduit l'échelle par pas de 1 %, jusqu'à 80 %, pour tenir sur une page A4.
const page = document.querySelector(".page");
const limit = (296.5 / 25.4) * 96;
for (let z = 100; z >= 80; z--) {
	page.style.setProperty("--z", z / 100);
	if (page.getBoundingClientRect().height <= limit) break;
}
</script>
</body>
</html>
`;
}

// --- PDF -------------------------------------------------------------------------

function findBrowser() {
	if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
	const candidates = [];
	if (process.platform === "win32") {
		for (const base of [process.env["ProgramFiles(x86)"], process.env.ProgramFiles]) {
			if (!base) continue;
			candidates.push(path.join(base, "Google/Chrome/Application/chrome.exe"));
			candidates.push(path.join(base, "Microsoft/Edge/Application/msedge.exe"));
			const core = path.join(base, "Microsoft/EdgeCore");
			if (fs.existsSync(core)) {
				const versions = fs.readdirSync(core).filter((v) => /^\d/.test(v));
				versions.sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
				candidates.push(...versions.map((v) => path.join(core, v, "msedge.exe")));
			}
		}
	} else if (process.platform === "darwin") {
		candidates.push("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
	} else {
		for (const name of ["google-chrome", "chromium", "chromium-browser", "microsoft-edge"])
			candidates.push(`/usr/bin/${name}`);
	}
	const found = candidates.find((p) => fs.existsSync(p));
	if (!found) throw new Error("Chrome ou Edge introuvable : indiquer son chemin dans CHROME_PATH");
	return found;
}

function build(variant, browser, profile) {
	const html = path.join(ROOT, variant.html);
	const pdf = path.join(ROOT, variant.pdf);
	fs.writeFileSync(html, page(variant));
	fs.rmSync(pdf, { force: true });
	execFileSync(
		browser,
		[
			"--headless=new",
			"--disable-gpu",
			"--no-first-run",
			...(process.platform === "linux" ? ["--no-sandbox"] : []),
			`--user-data-dir=${profile}`,
			"--no-pdf-header-footer",
			`--print-to-pdf=${pdf}`,
			pathToFileURL(html).href,
		],
		{ stdio: "pipe", timeout: 60_000 },
	);
	if (!fs.existsSync(pdf)) throw new Error(`${variant.pdf} : le navigateur n'a rien produit`);
	const pages = fs.readFileSync(pdf, "latin1").match(/\/Type\s*\/Page\b/g)?.length ?? 0;
	if (pages !== 1) {
		fs.rmSync(pdf);
		throw new Error(`${variant.pdf} : ${pages} pages au lieu d'une, raccourcir ${variant.source}`);
	}
	console.log(`${variant.source} → ${variant.pdf}`);
}

const profile = fs.mkdtempSync(path.join(os.tmpdir(), "cv-pdf-"));
try {
	const browser = findBrowser();
	for (const variant of VARIANTS) build(variant, browser, profile);
} catch (error) {
	if (!process.argv.includes("--optional")) throw error;
	console.warn(`CV PDF non générés : ${error.message}`);
} finally {
	fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
