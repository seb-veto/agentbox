// Idle previews spent their first line on inactivity instead of the inbox action.
// Measure the visible summary and keep real questions and permissions intact.
import { describe, expect, it } from 'vitest';
import { agentRow, reachesInbox } from '../shared/agents.mts';
import { previewText } from '../renderer/src/format';

const now = 1_800_000_000_000;
const idle = { name: 'Review session', about: 'Review checkout', status: 'idle', lastActiveAt: now - 60_000 };

describe('an idle session in Needs you', () => {
  it('puts the action and its consequence in the visible opening', () => {
    const preview = previewText(agentRow(idle, now).body);
    expect(preview).toMatch(/^Close this inbox row; Review session keeps running\./);
    expect(preview).not.toContain('asking for nothing');
  });

  it('keeps idle visibility under the existing all and waiting settings', () => {
    expect(reachesInbox(idle, now, 'all')).toBe(true);
    expect(reachesInbox(idle, now, 'waiting')).toBe(false);
  });

  it('keeps an actual question addressed to the person', () => {
    const row = agentRow({ ...idle, status: 'waiting', waitingFor: 'input needed' }, now);
    expect(row.body).toMatch(/^\*\*Reply to Review session/);
    expect(row.body).not.toContain('Close this inbox row');
    expect(reachesInbox({ ...idle, status: 'waiting' }, now, 'waiting')).toBe(true);
  });

  it('keeps a permission prompt addressed to its own window', () => {
    const row = agentRow({ ...idle, status: 'waiting', waitingFor: 'permission prompt' }, now);
    expect(row.body).toMatch(/^\*\*Answer Review session in its own window/);
    expect(row.body).not.toContain('Close this inbox row');
  });
});
