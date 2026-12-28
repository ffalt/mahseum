import {describe, expect, it} from 'vitest';
import {filterLayouts, type LayoutFilter} from '../src/app/filter.ts';
import {createLayout} from './fixtures.ts';

const layouts = [
	createLayout('Dragon'),
	createLayout('Red Dragon', {id: 'Dragon', collection: 'Two'}),
	createLayout('Castle', {by: undefined}),
	createLayout('Tiny', {tiles: 14})
];

function names(change: Partial<LayoutFilter>): Array<string> {
	return filterLayouts(layouts, {text: '', collection: '', author: '', tiles: '', dedupe: false, ...change}).map(l => l.name);
}

describe('filterLayouts', () => {
	it('returns everything for an empty filter', () => {
		expect(names({}).length).toBe(4);
	});

	it('ignores the case of the search text', () => {
		expect(names({text: 'dragon'})).toEqual(['Dragon', 'Red Dragon']);
		expect(names({text: 'DRAGON'})).toEqual(['Dragon', 'Red Dragon']);
	});

	it('filters by collection, author and tile count', () => {
		expect(names({collection: 'Two'})).toEqual(['Red Dragon']);
		expect(names({author: 'unknown'})).toEqual(['Castle']);
		expect(names({tiles: '14'})).toEqual(['Tiny']);
	});

	it('keeps the first of several duplicates', () => {
		expect(names({dedupe: true})).toEqual(['Dragon', 'Castle', 'Tiny']);
	});

	it('only dedupes among layouts matching the other filters', () => {
		expect(names({dedupe: true, collection: 'Two'})).toEqual(['Red Dragon']);
	});
});
