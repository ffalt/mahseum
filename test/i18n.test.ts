import {describe, expect, it, vi} from 'vitest';
import {authorLabel, initialLanguage, LANGUAGES, storeLanguage, TRANSLATIONS} from '../src/app/i18n/i18n.ts';

function browserLanguages(...languages: Array<string>) {
	vi.stubGlobal('navigator', {languages});
}

function blockStorage() {
	const blocked = () => {
		throw new Error('blocked');
	};
	vi.stubGlobal('localStorage', {getItem: blocked, setItem: blocked});
}

describe('initialLanguage', () => {
	it('prefers the stored choice', () => {
		browserLanguages('de');
		storeLanguage('fr');
		expect(initialLanguage()).toBe('fr');
	});

	it('uses the first supported browser language, ignoring the region', () => {
		browserLanguages('ja', 'de-AT', 'es');
		expect(initialLanguage()).toBe('de');
	});

	it('falls back to English', () => {
		localStorage.setItem('language', 'xx');
		browserLanguages('ja');
		expect(initialLanguage()).toBe('en');
	});

	it('works when storage is blocked', () => {
		browserLanguages('es');
		blockStorage();
		expect(() => storeLanguage('fr')).not.toThrow();
		expect(initialLanguage()).toBe('es');
	});
});

describe('authorLabel', () => {
	it('translates only unknown authors', () => {
		expect(authorLabel('Unknown', TRANSLATIONS.de)).toBe('Unbekannt');
		expect(authorLabel(undefined, TRANSLATIONS.de)).toBe('Unbekannt');
		expect(authorLabel('Ann', TRANSLATIONS.de)).toBe('Ann');
	});
});

describe('counts', () => {
	it.each([
		['en', '0 layouts', '1 layout', '2 layouts'],
		['de', '0 Layouts', '1 Layout', '2 Layouts'],
		['es', '0 diseños', '1 diseño', '2 diseños'],
		['fr', '0 disposition', '1 disposition', '2 dispositions']
	] as const)('uses the plural rules of %s', (language, ...expected) => {
		const t = TRANSLATIONS[language];
		expect([0, 1, 2].map(t.layoutCount)).toEqual(expected);
		[0, 1, 2].forEach((count, i) => {
			expect(t.collectionSummary(count, 'Ann')).toMatch(new RegExp(`^${expected[i]} .*Ann$`));
		});
	});

	it.each(LANGUAGES)('names the number of contributors in %s', language => {
		expect(TRANSLATIONS[language].contributors(5)).toMatch(/^5 \S+/);
	});
});
