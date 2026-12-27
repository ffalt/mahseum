import {createContext, useContext} from 'react';
import {en, type Translation} from './en.ts';
import {de} from './de.ts';
import {es} from './es.ts';
import {fr} from './fr.ts';

export const TRANSLATIONS = {en, de, es, fr};

export type Language = keyof typeof TRANSLATIONS;

export const LANGUAGES: Array<[Language, string]> = [
	['en', 'English'],
	['de', 'Deutsch'],
	['es', 'Español'],
	['fr', 'Français']
];

const STORAGE_KEY = 'language';

function isLanguage(value: string | null): value is Language {
	return LANGUAGES.some(([code]) => code === value);
}

function storedLanguage(): string | null {
	try {
		return localStorage.getItem(STORAGE_KEY);
	} catch {
		return null;
	}
}

export function initialLanguage(): Language {
	const candidates = [storedLanguage(), ...navigator.languages.map(tag => tag.split('-')[0].toLowerCase())];
	return candidates.find(isLanguage) ?? 'en';
}

export function storeLanguage(language: Language): void {
	try {
		localStorage.setItem(STORAGE_KEY, language);
	} catch {
		return;
	}
}

export function authorLabel(author: string | undefined, t: Translation): string {
	return !author || author.toLowerCase() === 'unknown' ? t.unknownAuthor : author;
}

export const TranslationContext = createContext<Translation>(en);

export function useTranslation(): Translation {
	return useContext(TranslationContext);
}
