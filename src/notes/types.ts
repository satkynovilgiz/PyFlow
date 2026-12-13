export type NoteCardData = {
  title: string;
  /** The red line under the title. */
  note: string;
  code: string;
  /** Exactly what the code prints, without the last line break. */
  output: string;
  /** Shown above the output. "Output" when left out. */
  outputLabel?: string;
};

export type NoteTopic = {
  id: string;
  /** Short name for links. */
  name: string;
  /** The highlighted title on the page. */
  heading: string;
  cards: NoteCardData[];
};
