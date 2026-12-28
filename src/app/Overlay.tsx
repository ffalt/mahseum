import type {Layout, LayoutFormat} from './type.ts';
import {copyToClipboard, data_file_url, play, svg_file_url} from './helper.ts';
import {COLLECTIONS} from './collections.ts';
import {authorLabel, useTranslation} from './i18n/i18n.ts';
import './Overlay.css';
import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';

const DOWNLOADS: Array<{ format: LayoutFormat, name: string }> = [
	{format: 'lay', name: 'Kyodai'},
	{format: 'layout', name: 'Kmahjongg'},
	{format: 'mah', name: 'Mah'},
	{format: 'svg', name: 'SVG'}
];

export function Overlay(props: { layout: Layout, requestClose: () => void, onPrev?: () => void, onNext?: () => void }) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const btnRef = useRef<HTMLButtonElement>(null);
	const {layout, requestClose, onPrev, onNext} = props;
	const t = useTranslation();
	const [copyResult, setCopyResult] = useState<{ layout: Layout, label: 'copied' | 'copyFailed' }>();
	const copyLabel = t[copyResult?.layout === layout ? copyResult.label : 'copy'];
	const collection = COLLECTIONS.get(layout.collection);
	const contributors = collection && (collection.authors.length > 3
		? t.contributors(collection.authors.length)
		: collection.authors.map(author => authorLabel(author, t)).join(', '));

	const copy = async () => {
		try {
			await copyToClipboard(layout);
			setCopyResult({layout, label: 'copied'});
		} catch {
			setCopyResult({layout, label: 'copyFailed'});
		}
	};

	const keyFunction = useCallback((event: { key: string; }) => {
		if (event.key === 'ArrowLeft' && onPrev) {
			onPrev();
		} else if (event.key === 'ArrowRight' && onNext) {
			onNext();
		}
	}, [onPrev, onNext]);

	useEffect(() => {
		document.addEventListener('keydown', keyFunction, false);

		return () => {
			document.removeEventListener('keydown', keyFunction, false);
		};
	}, [keyFunction]);

	useEffect(() => {
		const resetCopyResult = () => setCopyResult(undefined);
		window.addEventListener('focus', resetCopyResult);

		return () => {
			window.removeEventListener('focus', resetCopyResult);
		};
	}, []);

	useLayoutEffect(() => {
		const dialog = dialogRef.current;
		dialog?.showModal();
		btnRef.current?.focus();

		return () => {
			dialog?.close();
		};
	}, []);

	const closeDialog = () => dialogRef.current?.close();

	const onDialogClosed = () => {
		if (dialogRef.current?.open === false) {
			requestClose();
		}
	};

	return (
		<dialog ref={dialogRef} className="overlay-content-wrapper" aria-label={layout.name} onClick={closeDialog} onClose={onDialogClosed}>
			{onPrev && (
				<button
					className="overlay-arrow overlay-arrow-prev"
					onClick={e => {
						e.stopPropagation();
						onPrev();
					}}
					aria-label={t.previousLayout}
				>
					<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
						<path fill="currentColor" d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6z"/>
					</svg>
				</button>
			)}
			<div
				className="overlay-content"
				onMouseDown={e => e.stopPropagation()}
				onClick={e => e.stopPropagation()}>
				<button className="overlay-close" aria-label={t.close} onClick={closeDialog}>X</button>
				<img src={svg_file_url(layout)} loading="lazy" alt={layout.name}/>
				<div className="flex">
					<div className="flex-1">
						<small>{t.name}</small>{layout.name}<br/>
						<small>{t.by}</small>{authorLabel(layout.by, t)}<br/>
						<small>{t.tiles}</small>{layout.tiles}
						<small>{t.solvable}</small>{layout.solvable ? t.solvableYes : t.solvableNo}
					</div>
					<div className="flex-2">
						<button ref={btnRef} className="play" onClick={() => play(layout)}>
							{t.play}
						</button>
						<button className="copy" onClick={copy}>
							<span aria-live="polite">{copyLabel}</span>
						</button>
						<p className="hint">
							<b>{t.play}</b> {t.playHint}
						</p>
						<p className="hint">
							<b>{t.copy}</b> {t.copyHint}
						</p>
						<small>{t.downloadFormat}</small>
						{DOWNLOADS.map(({format, name}) => (
							<a className="save" key={format} href={data_file_url(layout, format)} download>
								{name}
							</a>
						))}
						<div className="source">
							<small>{t.collection}</small>
							<a href={layout.site} target="_blank" rel="noopener">{layout.collection}</a>
							{collection && contributors && (
								<p className="collection-blurb">
									{t.collectionSummary(collection.count, contributors)}
								</p>
							)}
							<small>{t.fileSource}</small>
							<code>{layout.source}</code>
						</div>
					</div>
				</div>
			</div>
			{onNext && (
				<button
					className="overlay-arrow overlay-arrow-next"
					onClick={e => {
						e.stopPropagation();
						onNext();
					}}
					aria-label={t.nextLayout}
				>
					<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
						<path fill="currentColor" d="M8.59 16.59L13.17 12L8.59 7.41L10 6l6 6-6 6z"/>
					</svg>
				</button>
			)}
		</dialog>
	);
}
