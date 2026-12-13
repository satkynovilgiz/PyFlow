import { problem } from '../define.ts';

export default problem({
  id: 5, slug: 'is-palindrome', title: 'Is It a Palindrome?', difficulty: 'Easy', level: 1, topics: ['Basics', 'Strings'],
  description: `
A palindrome reads the same from left to right and from right to left.

Return \`True\` when \`word\` is a palindrome and \`False\` otherwise. Compare the characters exactly: \`"Anna"\` is not a palindrome here, because \`A\` and \`a\` differ.`,
  examples: ['level is the same both ways.', 'Backwards it reads nohtyp.', 'A capital A and a small a are different characters.'],
  constraints: ['0 <= len(word) <= 10,000'],
  signature: 'is_palindrome(word: str) -> bool',
  tests: [[['level'], true], [['python'], false], [['Anna'], false], [[''], true], [['x'], true], [['ab'], false], [['noon'], true], [['abca'], false], [['12321'], true]],
  hints: ['You already know how to reverse a string.', 'A comparison such as `a == b` is already True or False, so you can return it directly.'],
  solution: {
    code: `
def is_palindrome(word):
    return word == word[::-1]`,
    explanation: 'The word is a palindrome exactly when it equals its own reverse. An empty word equals its reverse as well.', time: 'O(n)', space: 'O(n)',
  },
  related: ['valid-palindrome', 'reverse-a-string'],
});
