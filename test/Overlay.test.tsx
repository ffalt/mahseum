import {act, fireEvent, render, screen, waitFor} from '@testing-library/react';
import {StrictMode} from 'react';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {Overlay} from '../src/app/Overlay.tsx';
import {createLayout, data} from './fixtures.ts';

vi.mock('../src/app/data.ts', async () => ({data: (await import('./fixtures.ts')).data}));

const [dragon, redDragon] = data;
const requestClose = vi.fn();
const onPrev = vi.fn();
const onNext = vi.fn();

function button(name: string) {
	return screen.getByRole('button', {name});
}

beforeEach(() => {
	vi.clearAllMocks();
});

describe('details', () => {
	it('is a modal named after the layout, with focus on play', () => {
		render(<Overlay layout={dragon} requestClose={requestClose}/>);
		expect(screen.getByRole<HTMLDialogElement>('dialog', {name: 'Dragon'}).open).toBe(true);
		expect(document.activeElement).toBe(button('Play with Mah'));
	});

	it('links every download format', () => {
		render(<Overlay layout={dragon} requestClose={requestClose}/>);
		expect(['Kyodai', 'Kmahjongg', 'Mah', 'SVG'].map(name => screen.getByRole('link', {name}).getAttribute('href')))
			.toEqual(['lay', 'layout', 'mah', 'svg'].map(format => `./boards/one/dragon.${format}`));
	});

	it('names the authors of a small collection and counts those of a large one', () => {
		const {rerender} = render(<Overlay layout={dragon} requestClose={requestClose}/>);
		screen.getByText('2 layouts in this collection, by Ann, Unknown');
		rerender(<Overlay layout={data[data.length - 1]} requestClose={requestClose}/>);
		screen.getByText('4 layouts in this collection, by 4 contributors');
	});

	it('shows unsolvable layouts and leaves out the summary of an unknown collection', () => {
		render(<Overlay layout={createLayout('Odd', {solvable: false, collection: 'Nowhere'})} requestClose={requestClose}/>);
		screen.getByText(/impossible/);
		expect(screen.queryByText(/in this collection/)).toBeNull();
	});
});

describe('closing', () => {
	it('closes once with the button', async () => {
		render(<Overlay layout={dragon} requestClose={requestClose}/>);
		fireEvent.click(button('Close'));
		fireEvent.click(screen.getByText('X'));
		await waitFor(() => expect(requestClose).toHaveBeenCalled());
		expect(requestClose).toHaveBeenCalledTimes(1);
	});

	it('closes on a click on the backdrop but not on the content', async () => {
		render(<Overlay layout={dragon} requestClose={requestClose}/>);
		const dialog = screen.getByRole<HTMLDialogElement>('dialog');
		fireEvent.mouseDown(screen.getByText('Dragon.lay'));
		fireEvent.click(screen.getByText('Dragon.lay'));
		expect(dialog.open).toBe(true);
		fireEvent.click(dialog);
		await waitFor(() => expect(requestClose).toHaveBeenCalledTimes(1));
	});

	it('stays open when strict mode mounts it twice', async () => {
		render(<StrictMode><Overlay layout={dragon} requestClose={requestClose}/></StrictMode>);
		await act(async () => new Promise(resolve => setTimeout(resolve, 20)));
		expect(screen.getByRole<HTMLDialogElement>('dialog').open).toBe(true);
		expect(requestClose).not.toHaveBeenCalled();
	});
});

describe('browsing', () => {
	it('moves with the arrow buttons without closing', () => {
		render(<Overlay layout={dragon} requestClose={requestClose} onPrev={onPrev} onNext={onNext}/>);
		fireEvent.click(button('Previous layout'));
		expect([onPrev.mock.calls.length, onNext.mock.calls.length]).toEqual([1, 0]);
		fireEvent.click(button('Next layout'));
		expect([onPrev.mock.calls.length, onNext.mock.calls.length]).toEqual([1, 1]);
		expect(screen.getByRole<HTMLDialogElement>('dialog').open).toBe(true);
	});

	it('moves with the arrow keys only', () => {
		render(<Overlay layout={dragon} requestClose={requestClose} onPrev={onPrev} onNext={onNext}/>);
		fireEvent.keyDown(document, {key: 'ArrowLeft'});
		fireEvent.keyDown(document, {key: 'ArrowRight'});
		fireEvent.keyDown(document, {key: 'a'});
		expect([onPrev.mock.calls.length, onNext.mock.calls.length]).toEqual([1, 1]);
	});

	it('has no arrows and ignores the keys at the ends of the list', () => {
		render(<Overlay layout={dragon} requestClose={requestClose}/>);
		expect(screen.queryByRole('button', {name: /layout/})).toBeNull();
		fireEvent.keyDown(document, {key: 'ArrowLeft'});
		fireEvent.keyDown(document, {key: 'ArrowRight'});
	});
});

describe('actions', () => {
	it('opens the board in Mah', () => {
		const open = vi.spyOn(window, 'open').mockReturnValue(null);
		render(<Overlay layout={dragon} requestClose={requestClose}/>);
		fireEvent.click(button('Play with Mah'));
		expect(open).toHaveBeenCalledTimes(1);
	});

	it('confirms a copy until the window regains focus', async () => {
		vi.stubGlobal('navigator', {clipboard: {writeText: vi.fn().mockResolvedValue(undefined)}});
		render(<Overlay layout={dragon} requestClose={requestClose}/>);
		fireEvent.click(button('Copy to clipboard'));
		await screen.findByRole('button', {name: 'Copied!'});
		fireEvent.focus(window);
		button('Copy to clipboard');
	});

	it('reports a failed copy only for that layout', async () => {
		vi.stubGlobal('navigator', {clipboard: {writeText: vi.fn().mockRejectedValue(new Error('denied'))}});
		const {rerender} = render(<Overlay layout={dragon} requestClose={requestClose}/>);
		fireEvent.click(button('Copy to clipboard'));
		await screen.findByRole('button', {name: 'Copy failed'});
		rerender(<Overlay layout={redDragon} requestClose={requestClose}/>);
		button('Copy to clipboard');
	});
});
