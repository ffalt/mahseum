import type {Layout} from '../src/app/type.ts';

export function createLayout(name: string, change: Partial<Layout> = {}): Layout {
	return {
		id: name, name, by: 'Ann', tiles: 144, data: '[[0,[[0,[0,2]]]]]', site: 'https://example.com/', solvable: true,
		source: `${name}.lay`, filename: name.toLowerCase().replace(' ', '_'), path: 'one', collection: 'One', ...change
	};
}

export const data: Array<Layout> = [
	createLayout('Dragon'),
	createLayout('Red Dragon', {id: 'Dragon', path: 'two', collection: 'Two'}),
	createLayout('Castle', {by: undefined}),
	createLayout('Tiny', {by: 'Bob', tiles: 14, path: 'two', collection: 'Two'}),
	...['P1', 'P2', 'P3', 'P4'].map(by => createLayout(`Many ${by}`, {by, tiles: 72, path: 'many', collection: 'Many'}))
];
