import {describe, expect, it} from 'vitest';
import {buildQuery, parseQuery} from '../src/app/query.ts';

describe('query', () => {
	it('hides duplicates and filters nothing by default', () => {
		expect(parseQuery('')).toEqual({
			filter: {text: '', collection: '', author: '', tiles: '', dedupe: true},
			layoutKey: undefined
		});
	});

	it('is empty for the default filter', () => {
		expect(buildQuery(parseQuery(''))).toBe('');
	});

	it('survives a round trip', () => {
		const query = {
			filter: {text: 'Red & Blue', collection: 'Solitile - Grant Fikes', author: 'José', tiles: '144', dedupe: false},
			layoutKey: 'mykyodai/@'
		};
		expect(parseQuery(buildQuery(query))).toEqual(query);
	});
});
