import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach } from 'vitest';
import { cleanup } from '@testing-library/react';

beforeEach(() => {
  localStorage.clear();
  // jsdom lacks scrollTo; stub it so App's scroll effect is harmless.
  window.scrollTo = () => {};
});

afterEach(() => {
  cleanup();
});
