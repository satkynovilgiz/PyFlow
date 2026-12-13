function visibleCharacter(character: string | undefined) {
  if (character === undefined) return '∅';
  return { ' ': '␠', '\t': '⇥', '\n': '↵' }[character] ?? character;
}

export function visibleOutput(text: string) {
  return Array.from(text, character => character === '\n' ? '↵\n' : visibleCharacter(character)).join('') || '∅';
}

export function compareOutput(prediction: string, actual: string) {
  // The textarea accepts an answer with or without the terminal's final newline.
  const expected = Array.from(prediction.replace(/\r\n/g, '\n').replace(/\n$/, ''));
  const printed = Array.from(actual.replace(/\r\n/g, '\n').replace(/\n$/, ''));
  let line = 1;
  let column = 1;
  for (let index = 0; index < Math.max(expected.length, printed.length); index++) {
    if (expected[index] !== printed[index]) {
      return { line, column, predicted: visibleCharacter(expected[index]), printed: visibleCharacter(printed[index]) };
    }
    if (printed[index] === '\n') {
      line++;
      column = 1;
    } else column++;
  }
  return null;
}
