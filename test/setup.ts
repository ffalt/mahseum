import {cleanup} from '@testing-library/react';
import {afterEach, beforeEach} from 'vitest';

const openers = new WeakMap<HTMLDialogElement, Element | null>();

// jsdom does not implement modal dialogs
HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
	openers.set(this, document.activeElement);
	this.open = true;
};
HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
	if (this.open) {
		this.open = false;
		(openers.get(this) as HTMLElement | null)?.focus();
		setTimeout(() => this.dispatchEvent(new Event('close')));
	}
};

beforeEach(() => {
	localStorage.clear();
	window.history.replaceState(null, '', '/');
});

afterEach(cleanup);
