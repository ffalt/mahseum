import {expect, it, vi} from 'vitest';
import {copyToClipboard, data_file_url, play, svg_file_url} from '../src/app/helper.ts';
import {createLayout} from './fixtures.ts';

const exported = {
	mah: '1.0',
	boards: [{id: 'Dragon', name: 'Dragon', by: 'Ann', cat: 'Mahseum', map: [[0, [[0, [0, 2]]]]]}]
};

it('builds board file URLs', () => {
	const layout = createLayout('Dragon');
	expect(svg_file_url(layout)).toBe('./boards/one/dragon.svg');
	expect(data_file_url(layout, 'lay')).toBe('./boards/one/dragon.lay');
});

it('hands the board to Mah as a base64 URL parameter', () => {
	const open = vi.spyOn(window, 'open').mockReturnValue(null);
	play(createLayout('Dragon'));

	const [url, target, features] = open.mock.calls[0];
	expect(JSON.parse(atob(new URL(String(url)).searchParams.get('mah') ?? ''))).toEqual(exported);
	expect([target, features]).toEqual(['_blank', 'noopener']);
});

it('copies the board, leaving out a missing author', async () => {
	const writeText = vi.fn();
	vi.stubGlobal('navigator', {clipboard: {writeText}});
	await copyToClipboard(createLayout('Dragon'));
	await copyToClipboard(createLayout('Dragon', {by: undefined}));

	expect(JSON.parse(writeText.mock.calls[0][0])).toEqual(exported);
	expect(JSON.parse(writeText.mock.calls[1][0]).boards[0]).not.toHaveProperty('by');
});
