import { problem } from '../define.ts';

export default problem({
  id: 3, slug: 'count-vowels', title: 'Count Vowels', difficulty: 'Easy', level: 1, topics: ['Basics', 'Strings'],
  description: `
Given a string \`text\`, return how many of its characters are vowels.

The vowels are \`a\`, \`e\`, \`i\`, \`o\` and \`u\`. Capital letters count too, and \`y\` does not.`,
  examples: ['The vowels are o and e.', 'A and E are vowels even though they are capitals.'],
  constraints: ['0 <= len(text) <= 10,000', 'text contains printable ASCII characters'],
  signature: 'count_vowels(text: str) -> int',
  tests: [[['code'], 2], [['APPLE'], 2], [[''], 0], [['rhythm'], 0], [['aeiou'], 5], [['AeIoU'], 5], [['Hello, World!'], 3], [['yyy 123 ?'], 0], [['queueing'], 5]],
  hints: ['Turn the text into lowercase first so you only check five letters.', '`letter in "aeiou"` is True when the letter is a vowel.'],
  solution: {
    code: `
def count_vowels(text):
    count = 0
    for letter in text.lower():
        if letter in "aeiou":
            count += 1
    return count`,
    explanation: '`lower()` removes the difference between `A` and `a`. The `in` operator then checks one character against the five vowels.', time: 'O(n)', space: 'O(n)',
  },
  related: ['reverse-a-string', 'first-unique-character'],
});
