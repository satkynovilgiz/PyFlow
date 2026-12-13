export type BoxState = 'default' | 'active' | 'kept' | 'dim';

export type Box = {
  /** Keep the id stable between steps so the box stays put. A new id animates in. */
  id: string;
  value: string;
  /** Small text above the box, such as an index. */
  label?: string;
  /** Small text below the box, such as a negative index. */
  sublabel?: string;
  state?: BoxState;
  /** Id of another box. When this box first appears, it flies out of that one. */
  from?: string;
};

export type Row = { name?: string; boxes: Box[] };

/** "dim" is an expression that was false or has not run yet. */
export type Expression = { text: string; state: 'active' | 'kept' | 'dim' };

export type Variable = { name: string; value: string; highlight?: boolean };

/** A vertical line in front of box `index` of the first row. Use boxes.length for the far end. */
export type Marker = { index: number; label: string; color: string };

/** One piece of the large expression at the top. Pieces without a color use the text color. */
export type HeadingPart = { text: string; color?: string };

/** Draws the first `rows` rows as columns, with a yellow frame around the active column. */
export type Columns = { rows: number; active: number | null };

export type Step = {
  /** Code line to highlight, starting at 1. */
  line: number;
  rows: Row[];
  heading?: HeadingPart[];
  columns?: Columns;
  expressions?: Expression[];
  vars?: Variable[];
  /** Everything printed so far, one entry per line. */
  printed?: string[];
  markers?: Marker[];
  caption: string;
};

export type Exercise = {
  id: string;
  title: string;
  prompt: string;
  starter: string;
  /** Both sides are Python expressions and are compared with ==. */
  tests: { call: string; expected: string }[];
  hint: string;
  solution: string;
};

export type Lesson = {
  id: string;
  number: number;
  title: string;
  /** One line for the card on the home page. */
  summary: string;
  file: string;
  concept: string;
  code: string;
  steps: Step[];
  explanation: string;
  exercises: Exercise[];
};
