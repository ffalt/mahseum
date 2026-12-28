import {useCallback, useDeferredValue, useEffect, useMemo, useState} from 'react';
import {COLLECTIONS} from './collections.ts';
import {data} from './data.ts';
import {Layout} from './type.ts';
import {Overlay} from './Overlay.tsx';
import {Item} from './Item.tsx';
import {filterLayouts, type LayoutFilter} from './filter.ts';
import {buildQuery, layoutKey, parseQuery} from './query.ts';
import {authorLabel, initialLanguage, type Language, LANGUAGES, storeLanguage, TranslationContext, TRANSLATIONS} from './i18n/i18n.ts';
import './App.css';

const COLLECTION_NAMES = [...COLLECTIONS.keys()].sort();

const AUTHORS: Array<[string, number]> = data
	.map(l => l.by || 'unknown')
	.filter((item, i, ar) => ar.indexOf(item) === i)
	.sort()
	.map(author => [author, data.filter(it => it.by === author).length]);

const TILES_COUNT: Array<[string, number]> = data
	.map(l => l.tiles)
	.filter((item, i, ar) => ar.indexOf(item) === i)
	.sort((a, b) => a - b)
	.map(nr => [nr.toString(), data.filter(it => it.tiles === nr).length]);

const layouts: Array<Layout> = data;

function findLayout(key: string | undefined): Layout | undefined {
	return key ? layouts.find(layout => layoutKey(layout) === key) : undefined;
}

const initialQuery = parseQuery(window.location.search);

function App() {
	const [language, setLanguage] = useState<Language>(initialLanguage);
	const t = TRANSLATIONS[language];
	const [opened, setOpened] = useState<Layout | undefined>(() => findLayout(initialQuery.layoutKey));
	const [filter, setFilter] = useState<LayoutFilter>(initialQuery.filter);
	const gridFilter = useDeferredValue(filter);
	const filtered = useMemo(() => filterLayouts(layouts, gridFilter), [gridFilter]);
	const [geocitiesOn, setGeocitiesOn] = useState<boolean>(false);
	const [geocitiesHover, setGeocitiesHover] = useState<boolean>(false);
	const [visitorNumber] = useState<number>(() => {
		try {
			const next = Number(localStorage.getItem('geocitiesVisitor') || '13370') + 1;
			localStorage.setItem('geocitiesVisitor', String(next));
			return next;
		} catch {
			return 13371;
		}
	});
	const geocities = geocitiesOn || geocitiesHover;
	const openedIndex = opened ? filtered.findIndex(layout => layoutKey(layout) === layoutKey(opened)) : -1;
	const onPrev = openedIndex > 0 ? () => setOpened(filtered[openedIndex - 1]) : undefined;
	const onNext = openedIndex >= 0 && openedIndex < filtered.length - 1 ? () => setOpened(filtered[openedIndex + 1]) : undefined;

	useEffect(() => {
		document.documentElement.lang = language;
	}, [language]);

	useEffect(() => {
		const query = buildQuery({filter, layoutKey: opened && layoutKey(opened)});
		window.history.replaceState(window.history.state, '', `${window.location.pathname}${query}`);
	}, [filter, opened]);

	useEffect(() => {
		const restoreFromUrl = () => {
			const query = parseQuery(window.location.search);
			setFilter(query.filter);
			setOpened(findLayout(query.layoutKey));
		};
		window.addEventListener('popstate', restoreFromUrl);

		return () => {
			window.removeEventListener('popstate', restoreFromUrl);
		};
	}, []);

	const updateFilter = (change: Partial<LayoutFilter>) => setFilter(current => ({...current, ...change}));

	const openLayout = useCallback((layout: Layout) => {
		window.history.pushState({overlay: true}, '');
		setOpened(layout);
	}, []);

	const closeLayout = () => {
		if (window.history.state?.overlay) {
			window.history.back();
		} else {
			setOpened(undefined);
		}
	};

	return (
		<TranslationContext value={t}>
			<div className={geocities ? 'geocities' : undefined}>
				<header>
					<div className="header-content">
						<div
							className="title"
							onClick={() => setGeocitiesOn(on => !on)}
							onMouseEnter={() => setGeocitiesHover(true)}
							onMouseLeave={() => setGeocitiesHover(false)}
						>
							<i className="waving"></i> <span>Mahjong Solitaire Layout Museum</span> <i className="waving"></i>
						</div>
						{geocities && (
							<div className="geocities-marquee">
								<span>🚧 UNDER CONSTRUCTION 🚧 BEST VIEWED IN NETSCAPE NAVIGATOR AT 800x600 🚧 YOU ARE VISITOR #{visitorNumber} 🚧 SIGN MY GUESTBOOK 🚧</span>
							</div>
						)}
						<div className="header-filters">
							<div className="filter-field filter-search">
								<svg className="filter-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
									<path fill="currentColor" d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19zm-6 0A4.5 4.5 0 1 1 14 9.5A4.5 4.5 0 0 1 9.5 14"/>
								</svg>
								<input type="text" aria-label={t.search} placeholder={t.searchPlaceholder} value={filter.text} onChange={e => updateFilter({text: e.target.value})}/>
							</div>
							<div className="filter-field">
								<select aria-label={t.collection} value={filter.collection} onChange={e => updateFilter({collection: e.target.value})}>
									<option value="">{t.allCollections}</option>
									{COLLECTION_NAMES.map(name => (
										<option key={name} value={name}>{name} ({COLLECTIONS.get(name)?.count})</option>
									))}
								</select>
							</div>
							<div className="filter-field">
								<select aria-label={t.author} value={filter.author} onChange={e => updateFilter({author: e.target.value})}>
									<option value="">{t.allAuthors}</option>
									{AUTHORS.map((entry => (
										<option key={entry[0]} value={entry[0]}>{authorLabel(entry[0], t)} ({entry[1]})</option>
									)))}
								</select>
							</div>
							<div className="filter-field">
								<select aria-label={t.tiles} value={filter.tiles} onChange={e => updateFilter({tiles: e.target.value})}>
									<option value="">{t.allTileCounts}</option>
									{TILES_COUNT.map(entry => (
										<option key={entry[0]} value={entry[0]}>{entry[0]} ({entry[1]})</option>
									))}
								</select>
							</div>
							<label className="filter-toggle">
								<input type="checkbox" checked={filter.dedupe} onChange={e => updateFilter({dedupe: e.target.checked})}/>
								<span className="filter-toggle-track"><span className="filter-toggle-thumb"></span></span>
								<span className="filter-toggle-label">{t.hideDuplicates}</span>
							</label>
							<div className="filter-count">
								{t.layoutCount(filtered.length)}
							</div>
							<div className="filter-field filter-language">
								<select
									aria-label={t.language}
									value={language}
									onChange={e => {
										const selected = e.target.value as Language;
										setLanguage(selected);
										storeLanguage(selected);
									}}
								>
									{LANGUAGES.map(([code, label]) => (
										<option key={code} value={code} lang={code}>{label}</option>
									))}
								</select>
							</div>
						</div>
						{geocities && (
							<div className="geocities-badges">
								<span className="badge">🖥️ BEST VIEWED IN NETSCAPE</span>
								<span className="badge">🐹 HAMSTER-POWERED SERVER</span>
								<span className="badge">🔥 100% ORGANIC HTML</span>
							</div>
						)}
					</div>
				</header>
				<div className="main">
					<div className="layouts">
						{filtered.map((layout: Layout) => (
							<Item
								key={layoutKey(layout)}
								layout={layout}
								onOpen={openLayout}
								showCollection={!gridFilter.collection}
								showAuthor={!gridFilter.author}
							></Item>
						))}
					</div>
				</div>
				{opened && <Overlay layout={opened} requestClose={closeLayout} onPrev={onPrev} onNext={onNext}/>}
			</div>
		</TranslationContext>
	);
}

export default App
