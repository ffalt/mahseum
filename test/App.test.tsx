import {act, fireEvent, render, screen, waitFor} from '@testing-library/react';
import {beforeEach, describe, expect, it, vi} from 'vitest';

vi.mock('../src/app/data.ts', async () => ({data: (await import('./fixtures.ts')).data}));

async function openApp(search = '') {
	window.history.replaceState(null, '', `/${search}`);
	vi.resetModules();
	const {default: App} = await import('../src/app/App.tsx');
	return render(<App/>);
}

function cards(): Array<string | null | undefined> {
	return [...document.querySelectorAll('.item .name')].map(name => name.textContent);
}

function card(name: string): HTMLElement {
	return screen.getByRole('button', {name: new RegExp(`\\d${name}`)});
}

function choose(label: string, value: string) {
	fireEvent.change(screen.getByLabelText(label), {target: {value}});
}

function dialogName(): string | null | undefined {
	return document.querySelector('dialog')?.getAttribute('aria-label');
}

async function goBack() {
	await act(async () => new Promise<void>(resolve => {
		window.addEventListener('popstate', () => resolve(), {once: true});
		window.history.back();
	}));
}

beforeEach(() => {
	vi.stubGlobal('navigator', {languages: ['en']});
});

describe('filters', () => {
	it('hides duplicates by default', async () => {
		await openApp();
		expect(cards()).toEqual(['Dragon', 'Castle', 'Tiny', 'Many P1', 'Many P2', 'Many P3', 'Many P4']);
		screen.getByText('7 layouts');
		fireEvent.click(screen.getByLabelText('Hide duplicates'));
		expect(cards()).toContain('Red Dragon');
		expect(window.location.search).toBe('?dedupe=0');
	});

	it('applies each filter and mirrors it into the URL', async () => {
		await openApp();
		choose('Search', 'DRAGON');
		expect(cards()).toEqual(['Dragon']);
		expect(window.location.search).toBe('?q=DRAGON');
		choose('Search', '');
		choose('Collection', 'Two');
		expect(cards()).toEqual(['Red Dragon', 'Tiny']);
		choose('Tiles', '14');
		expect(cards()).toEqual(['Tiny']);
		choose('Author', 'Bob');
		expect(window.location.search).toBe('?collection=Two&author=Bob&tiles=14');
	});

	it('shows the collection and author on cards only when not filtered by them', async () => {
		await openApp();
		expect(card('Dragon').textContent).toBe('One144DragonAnn');
		choose('Collection', 'One');
		choose('Author', 'Ann');
		expect(card('Dragon').textContent).toBe('144Dragon');
	});

	it('restores the filters from the URL', async () => {
		await openApp('?q=Dragon&dedupe=0');
		expect(cards()).toEqual(['Dragon', 'Red Dragon']);
		expect(screen.getByLabelText<HTMLInputElement>('Search').value).toBe('Dragon');
	});
});

describe('opened layout', () => {
	it('opens a card, browses the filtered list and closes with Back', async () => {
		await openApp();
		const entries = window.history.length;
		card('Dragon').focus();
		fireEvent.click(card('Dragon'));
		expect(dialogName()).toBe('Dragon');
		expect(screen.queryByRole('button', {name: 'Previous layout'})).toBeNull();
		fireEvent.keyDown(document, {key: 'ArrowRight'});
		expect(dialogName()).toBe('Castle');
		expect(window.location.search).toBe('?layout=one%2Fcastle');
		fireEvent.keyDown(document, {key: 'ArrowLeft'});
		expect(dialogName()).toBe('Dragon');
		expect(window.history.length).toBe(entries + 1);

		await goBack();
		expect(dialogName()).toBeUndefined();
		expect(window.location.search).toBe('');
		expect(document.activeElement).toBe(card('Dragon'));
	});

	it('goes back in history when closed', async () => {
		await openApp();
		fireEvent.click(card('Tiny'));
		fireEvent.click(screen.getByRole('button', {name: 'Close'}));
		await waitFor(() => expect(dialogName()).toBeUndefined());
		expect(window.history.state).toBeNull();
	});

	it('closes a deep link without leaving the page', async () => {
		await openApp('?layout=many%2Fmany_p4');
		expect(dialogName()).toBe('Many P4');
		expect(screen.queryByRole('button', {name: 'Next layout'})).toBeNull();
		const back = vi.spyOn(window.history, 'back');
		fireEvent.click(screen.getByRole('button', {name: 'Close'}));
		await waitFor(() => expect(dialogName()).toBeUndefined());
		expect(back).not.toHaveBeenCalled();
		expect(window.location.search).toBe('');
	});

	it('has no neighbours when it is not in the filtered list', async () => {
		await openApp('?q=tiny&layout=one%2Fdragon');
		expect(dialogName()).toBe('Dragon');
		expect(screen.queryByRole('button', {name: /(Previous|Next) layout/})).toBeNull();
	});

	it('ignores an unknown layout in the URL', async () => {
		await openApp('?layout=nope');
		expect(dialogName()).toBeUndefined();
	});
});

it('switches and remembers the language', async () => {
	await openApp();
	choose('Language', 'de');
	screen.getByText('7 Layouts');
	expect(document.documentElement.lang).toBe('de');
	expect(localStorage.getItem('language')).toBe('de');
});

describe('GeoCities theme', () => {
	const title = () => screen.getByText('Mahjong Solitaire Layout Museum');

	it('shows on hover and stays after a click', async () => {
		await openApp();
		fireEvent.mouseEnter(title());
		screen.getByText(/VISITOR #13371/);
		fireEvent.mouseLeave(title());
		expect(document.querySelector('.geocities')).toBeNull();
		fireEvent.click(title());
		expect(document.querySelector('.geocities')).not.toBeNull();
		fireEvent.click(title());
		expect(document.querySelector('.geocities')).toBeNull();
	});

	it('counts visits', async () => {
		localStorage.setItem('geocitiesVisitor', '20000');
		await openApp();
		fireEvent.click(title());
		screen.getByText(/VISITOR #20001/);
	});

	it('works when storage is blocked', async () => {
		vi.stubGlobal('localStorage', undefined);
		await openApp();
		fireEvent.click(title());
		screen.getByText(/VISITOR #13371/);
	});
});

it('starts from the root element', async () => {
	document.body.innerHTML = '<div id="root"></div>';
	vi.resetModules();
	await act(async () => {
		await import('../src/main.tsx');
	});
	expect(cards()).toHaveLength(7);
});
