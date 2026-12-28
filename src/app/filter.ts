import type {Layout} from './type.ts';

export interface LayoutFilter {
	text: string;
	collection: string;
	author: string;
	tiles: string;
	dedupe: boolean;
}

export function filterLayouts(layouts: Array<Layout>, filter: LayoutFilter): Array<Layout> {
	const text = filter.text.toLowerCase();
	const seen = new Set<string>();
	return layouts.filter(layout => {
		if (
			!layout.name.toLowerCase().includes(text) ||
			(filter.collection && layout.collection !== filter.collection) ||
			(filter.tiles && layout.tiles.toString() !== filter.tiles) ||
			(filter.author && (layout.by || 'unknown') !== filter.author) ||
			(filter.dedupe && seen.has(layout.id))
		) {
			return false;
		}
		seen.add(layout.id);
		return true;
	});
}
