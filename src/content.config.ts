import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

function removeDupsAndLowerCase(array: string[]) {
	if (!array.length) return array;
	const lowercaseItems = array.map((str) => str.toLowerCase());
	const distinctItems = new Set(lowercaseItems);
	return Array.from(distinctItems);
}

const post = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/post" }),
	schema: ({ image }) =>
		z.object({
			coverImage: z
				.object({
					alt: z.string(),
					src: image(),
				})
				.optional(),
			// Deck reveal.js exporte dans /public/decks/<yyyy-mm>/ ; affiche un iframe 16:9
			// sous le texte du post. Genere par scripts/export-deck.mjs.
			deck: z.string().optional(),
			description: z.string().min(10).max(160),
			draft: z.boolean().default(false),
			ogImage: z.string().optional(),
			publishDate: z
				.string()
				.or(z.date())
				.transform((val) => new Date(val)),
			tags: z.array(z.string()).default([]).transform(removeDupsAndLowerCase),
			title: z.string().max(120),
			updatedDate: z
				.string()
				.optional()
				.transform((str) => (str ? new Date(str) : undefined)),
		}),
});

const page = defineCollection({
	loader: glob({ pattern: "**/*.md", base: "./src/content/page" }),
	schema: z.object({
		title: z.string().max(120),
		description: z.string().max(160).optional(),
	}),
});

const project = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/project" }),
	schema: ({ image }) =>
		z.object({
			title: z.string().max(120),
			description: z.string().min(10).max(200),
			// Accroche affichee sous le titre, avant la description. Les retours a la ligne
			// sont conserves. Optionnelle : sans elle, le titre est suivi de la description.
			hook: z.string().max(300).optional(),
			// Carte social (Open Graph). Chemin vers une image dans /public
			// (ex. "/og/mon-projet.png" ou un screenshot du jeu). Sinon : fallback social-card.png.
			ogImage: z.string().optional(),
			publishDate: z
				.string()
				.or(z.date())
				.transform((val) => new Date(val)),
			updatedDate: z
				.string()
				.optional()
				.transform((str) => (str ? new Date(str) : undefined)),
			coverImage: z
				.object({
					alt: z.string(),
					src: image(),
				})
				.optional(),
			// Diaporama photo/vidéo affiché sur la page projet (ordre = ordre d'affichage).
			// Images : co-localisées et optimisées (chemin relatif ./_media/...).
			// Vidéos : fichier mp4 servi depuis /public, ou embed YouTube via son id.
			gallery: z
				.array(
					z.discriminatedUnion("type", [
						z.object({
							type: z.literal("image"),
							src: image(),
							alt: z.string(),
							caption: z.string().optional(),
						}),
						z.object({
							type: z.literal("video"),
							src: z.string(),
							poster: z.string().optional(),
							// true : lecture auto, muette, en boucle, sans contrôles (comme un GIF).
							loop: z.boolean().default(false),
							caption: z.string().optional(),
						}),
						z.object({
							type: z.literal("youtube"),
							id: z.string(),
							caption: z.string().optional(),
						}),
					]),
				)
				.default([]),
			stack: z.array(z.string()).default([]),
			tags: z.array(z.string()).default([]).transform(removeDupsAndLowerCase),
			// Unity WebGL build folder served from /public, or external URL (itch.io, etc.)
			demoUrl: z.string().optional(),
			// Hauteur fixe de l'iframe démo en px (sinon ratio 16:9). Utile pour les widgets verticaux.
			demoHeight: z.number().optional(),
			// false : la description n'est pas affichée dans l'en-tête de la page (meta et cartes inchangées).
			showDescription: z.boolean().default(true),
			// Lien de secours affiché sous la démo si l'embed est bloqué (ex. page itch.io derrière Cloudflare).
			// Par défaut on retombe sur demoUrl.
			demoFallbackUrl: z.string().optional(),
			repoUrl: z.string().url().optional(),
			// Lien documentation affiche en carte a cote du depot (ex. page "Technical overview").
			docsUrl: z.string().url().optional(),
			featured: z.boolean().default(false),
			draft: z.boolean().default(false),
			// true : page retirée partout, y compris sur le site de brouillon (contenu remplacé par une autre page).
			hidden: z.boolean().default(false),
		}),
});

export const collections = { post, page, project };
