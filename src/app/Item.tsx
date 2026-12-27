import {Layout} from './type.ts';
import {svg_file_url} from './helper.ts';
import {authorLabel, useTranslation} from './i18n/i18n.ts';
import './Item.css';

export function Item(props: { layout: Layout, onOpen: () => void, showCollection: boolean, showAuthor: boolean }) {
	const {layout, onOpen, showCollection, showAuthor} = props;
	const t = useTranslation();

	return (
		<div
			className="item" onClick={onOpen} tabIndex={0}
			onKeyDown={event => {
				if (event.key === 'Enter') {
					event.stopPropagation()
					event.preventDefault();
					onOpen();
				}
			}}
		>
			<div className={`head${showCollection ? '' : ' head-end'}`}>
				{showCollection && <span className="collection">{layout.collection}</span>}
				<span className="tiles">{layout.tiles}</span>
			</div>
			<div className="image"><img loading="lazy" src={svg_file_url(layout)} alt={layout.name}/></div>
			<h3 className="name">{layout.name}</h3>
			{showAuthor && (
				<p className="by">
					<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
						<path fill="currentColor" d="M12 12a5 5 0 1 0-5-5a5 5 0 0 0 5 5m0 2c-4 0-8 2-8 5v2h16v-2c0-3-4-5-8-5"/>
					</svg>
					{authorLabel(layout.by, t)}
				</p>
			)}
		</div>
	);
}
