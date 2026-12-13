import { problem } from '../define.ts';

export default problem({
  id: 4, slug: 'reverse-a-string', title: 'Reverse a String', difficulty: 'Easy', level: 1, topics: ['Basics', 'Strings'],
  description: `
Return \`text\` written backwards. Spaces and punctuation move along with the letters.`,
  examples: ['The last letter comes first.', 'The space keeps its place in the middle.'],
  constraints: ['0 <= len(text) <= 10,000'],
  signature: 'reverse_string(text: str) -> str',
  tests: [[['python'], 'nohtyp'], [['ab cd'], 'dc ba'], [[''], ''], [['a'], 'a'], [['level'], 'level'], [['Hi!'], '!iH'], [['  x'], 'x  '], [['12345'], '54321']],
  hints: ['You can build a new string by putting each letter in front of the result.', 'A slice has a third part, the step. What does a step of -1 do?'],
  solution: {
    code: `
def reverse_string(text):
    return text[::-1]`,
    explanation: 'An empty start and stop select the whole string, and the step -1 walks through it from right to left.', time: 'O(n)', space: 'O(n)',
  },
  related: ['is-palindrome', 'rotate-list'],
});
