import type { ImageMetadata } from 'astro';
import teawareCollectionHero from './assets/tea/my-teaware-collection/hero.png';
import tastingNotesHero from './assets/tea/tasting-notes/hero.webp';

// Place any global data in this file.
// You can import this data from anywhere in your site by using the `import` keyword.

export const SITE_TITLE = "Iev's Blog";
export const SITE_DESCRIPTION =
	'Personal blog by Iev Strygul: software engineering, tea and Yixing teapots, and life in Copenhagen.';
export const SITE_AUTHOR = 'Iev Strygul';

export const PAGE_DESCRIPTIONS = {
	blogIndex:
		'Archive of blog posts: writing, tech, and longer-form notes from Iev Strygul.',
	teaIndex:
		'Tea tasting notes and articles on Chinese tea, Yixing clay, and factory-era teapots by a collector in Copenhagen.',
	godIsDeadIndex:
		'Essays on software engineering, artificial intelligence, and what changes when craft, judgment, and meaning meet automation.',
	categoriesIndex: 'Browse posts by category: tea, teapots, software, and other topics from Iev Strygul’s blog.',
	balletIndex: 'Notes on ballet performances, choreography, and the art of movement — from the stalls in Copenhagen.',
} as const;

/** Home (`/`): sentence-case link text. Article titles stay Title Case in frontmatter. */
export const PAGE_HOME_LINK_LABELS = {
	godIsDead: 'God is dead: notes on how software engineering and AI have killed him',
	ballet: 'Me and Ballet',
} as const;

/** Section index `<title>` stem and main hub `<h1>` (Title Case, like article titles). */
export const PAGE_INDEX_TITLES = {
	godIsDead: 'God Is Dead: Notes on How Software Engineering and AI Have Killed Him',
	ballet: 'Ballet',
} as const;

/** Section hub subtitle under `<h1>` — sentence case (not article `<title>`). */
export const PAGE_INDEX_SUBTITLES = {
	godIsDead: 'Notes on how software engineering and AI have killed him.',
	ballet: 'Notes from the stalls.',
} as const;

export interface TeaCategory {
	slug: string;
	title: string;
	tag: string;
	description: string;
	fixedHero?: ImageMetadata;
	blendHero?: boolean;
}

export const TEA_CATEGORIES: readonly TeaCategory[] = [
	{
		slug: 'yixing',
		title: 'Yixing',
		tag: 'Yixing',
		description: 'Articles on Yixing clay, teapots, makers, seals, and Factory 1 history.',
		fixedHero: undefined,
	},
	{
		slug: 'tetsubins',
		title: 'Tetsubins',
		tag: 'Tetsubin',
		description:
			'Articles on Japanese cast-iron kettles, their history, workshops, and regional traditions.',
		fixedHero: undefined,
	},
	{
		slug: 'other',
		title: 'Other',
		tag: 'Other',
		description: 'Tea notes beyond teaware, from water and brewing to useful resources.',
		fixedHero: undefined,
	},
	{
		slug: 'my-teaware-collection',
		title: 'My Teaware Collection',
		tag: 'My Teaware Collection',
		description: 'My personal collection of teaware',
		fixedHero: teawareCollectionHero,
	},
	{
		slug: 'tasting-notes',
		title: 'Tasting Notes',
		tag: 'Tasting Notes',
		description: 'What I taste and how it changes from one infusion to the next.',
		fixedHero: tastingNotesHero,
		blendHero: true,
	},
];
