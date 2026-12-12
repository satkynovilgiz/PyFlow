export type Text = { en: string; ru: string };
export type CellState = 'idle' | 'active' | 'keep' | 'skip' | 'dim';
// An id lets the panel follow one value from frame to frame and animate its move.
export type Cell = { id?: string; value: string; state?: CellState; top?: string; bottom?: string };
export type Marker = { before: number; color: 'start' | 'end'; label?: Text };

export type SceneItem =
  | { kind: 'title'; code: string; legend?: boolean }
  | { kind: 'row'; label?: string; cells: Cell[]; markers?: Marker[] }
  // Rows that are read column by column, such as enumerate() and zip().
  | { kind: 'pairs'; rows: { label?: string; small?: boolean; values: string[] }[]; active: number | null; done?: number }
  // result names the cell that this expression produces, so the value can pop out of the box.
  | { kind: 'box'; code: string; tone: 'neutral' | 'pass' | 'fail'; result?: string }
  | { kind: 'assign'; name: string; value: string; fresh?: boolean }
  | { kind: 'print'; items: { text: string; active?: boolean }[]; stacked?: boolean }
  | { kind: 'scope'; name: string };

export type Frame = { line: number | number[] | null; scene: SceneItem[]; caption: Text; ms?: number; error?: boolean };

export type Walkthrough = {
  id: string;
  lesson: string;
  file: string;
  title: Text;
  topic: Text;
  summary: Text;
  code: string;
  output: string;
  frames: Frame[];
};

// Printed lines so far, with the newest one highlighted.
export const printed = (lines: string[], fresh = true): SceneItem => ({
  kind: 'print', items: lines.map((text, index) => ({ text, active: fresh && index === lines.length - 1 })),
});

export const row = (label: string, values: (string | number)[], active: number | null = null, done = 0): SceneItem => ({
  kind: 'row', label,
  cells: values.map((value, index) => ({ value: String(value), state: index === active ? 'active' : index < done ? 'dim' : 'idle' })),
});
