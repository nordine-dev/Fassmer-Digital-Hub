import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// The default of one second is too short on a busy computer.
configure({ asyncUtilTimeout: 5_000 });

// jsdom does not implement these.
HTMLDialogElement.prototype.showModal ??= function showModal() { this.open = true; };
HTMLDialogElement.prototype.close ??= function close() { this.open = false; };
window.scrollTo = () => {};

afterEach(() => {
  cleanup();
  localStorage.clear();
});
