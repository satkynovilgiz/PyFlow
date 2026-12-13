import type { BoxState, Row } from './types';

/** A row of boxes with ids like "nums-0". */
export const row = (name: string, id: string, values: (string | number)[], state: (index: number) => BoxState = () => 'default'): Row => ({
  name,
  boxes: values.map((value, i) => ({ id: `${id}-${i}`, value: String(value), state: state(i) })),
});

/** Marks one box active and the ones before it dim. */
export const visiting = (active: number) => (i: number): BoxState => (i === active ? 'active' : i < active ? 'dim' : 'default');

/** Marks one box active and leaves the rest alone. */
export const only = (active: number | null) => (i: number): BoxState => (i === active ? 'active' : 'default');

export const colors = { start: '#4a9eff', stop: '#f0a040', step: '#b48cff' };
