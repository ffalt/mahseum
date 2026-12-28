import type {LayoutFilter} from './filter.ts';
import type {Layout} from './type.ts';

export interface Query {
	filter: LayoutFilter;
	layoutKey?: string;
}

export function layoutKey(layout: Layout): string {
	return `${layout.path}/${layout.filename}`;
}

export function parseQuery(search: string): Query {
	const params = new URLSearchParams(search);
	return {
		filter: {
			text: params.get('q') ?? '',
			collection: params.get('collection') ?? '',
			author: params.get('author') ?? '',
			tiles: params.get('tiles') ?? '',
			dedupe: params.get('dedupe') !== '0'
		},
		layoutKey: params.get('layout') ?? undefined
	};
}

export function buildQuery({filter, layoutKey}: Query): string {
	const params = new URLSearchParams();
	if (filter.text) params.set('q', filter.text);
	if (filter.collection) params.set('collection', filter.collection);
	if (filter.author) params.set('author', filter.author);
	if (filter.tiles) params.set('tiles', filter.tiles);
	if (!filter.dedupe) params.set('dedupe', '0');
	if (layoutKey) params.set('layout', layoutKey);
	const query = params.toString();
	return query ? `?${query}` : '';
}
