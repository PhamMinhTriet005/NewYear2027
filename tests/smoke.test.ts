import { describe, expect, it } from 'vitest';
import { PROJECT_TITLE } from '../src/main.ts';

describe('scaffold smoke check', () => {
  it('exports the global 2027 project title without emojis', () => {
    expect(PROJECT_TITLE).toBe('THE MERIDIAN OF 2027');
  });
});
