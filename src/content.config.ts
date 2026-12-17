import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
	// Load Markdown and MDX files in the `src/content/blog/` directory.
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			// Transform string to Date object
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			// Accept either a single category (string) or multiple categories (array)
			// Normalize to array for consistent handling
			category: z
				.union([z.string().min(1), z.array(z.string().min(1)).min(1)])
				.transform((val) => (Array.isArray(val) ? val : [val])),
			heroImage: image().optional(),
			heroImageMaxHeight: z.number().positive().optional(),
		}),
});

const tea = defineCollection({
	// Load Markdown and MDX files in the `src/content/tea/` directory.
	loader: glob({ base: './src/content/tea', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			// Transform string to Date object
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			// Accept either a single category (string) or multiple categories (array)
			// Normalize to array for consistent handling
			category: z
				.union([z.string().min(1), z.array(z.string().min(1)).min(1)])
				.transform((val) => (Array.isArray(val) ? val : [val])),
			heroImage: image().optional(),
			heroImageSrc: z.string().startsWith('/').optional(),
			heroImageMaxHeight: z.number().positive().optional(),
			showHero: z.boolean().optional(),
		tasting: z
			.object({
				vendor: z.string().min(1),
				type: z.string().min(1),
				region: z.string().min(1),
				harvest: z.string().min(1),
				rating: z.number().min(0).max(5).multipleOf(0.5),
				vendorNotes: z.string().min(1).optional(),
				vendorUrl: z.string().url().optional(),
			})
			.optional(),
		}),
});

const godIsDead = defineCollection({
	loader: glob({ base: './src/content/god-is-dead', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			category: z
				.union([z.string().min(1), z.array(z.string().min(1)).min(1)])
				.transform((val) => (Array.isArray(val) ? val : [val])),
			heroImage: image().optional(),
			heroImageMaxHeight: z.number().positive().optional(),
		}),
});

const ballet = defineCollection({
	loader: glob({ base: './src/content/ballet', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			category: z
				.union([z.string().min(1), z.array(z.string().min(1)).min(1)])
				.transform((val) => (Array.isArray(val) ? val : [val])),
			heroImage: image().optional(),
			heroImageMaxHeight: z.number().positive().optional(),
		}),
});

export const collections = {
	blog,
	tea,
	'god-is-dead': godIsDead,
	ballet,
};
