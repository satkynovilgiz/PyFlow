import type { Expression, Lesson, Row, Step, Variable } from './types';

const code = `name = "Ana"
price = 4.5
qty = 3

print(f"Hi {name}!")
print(f"Total: {price * qty:.2f}")
print(f"{name:>6}|{qty:03}")`;

const vars: Variable[] = [{ name: 'name', value: "'Ana'" }, { name: 'price', value: '4.5' }, { name: 'qty', value: '3' }];
const lines = ['Hi Ana!', 'Total: 13.50', '   Ana|003'];

type Template = { id: string; line: number; parts: { text: string; value?: string }[] };

const hi: Template = { id: 'hi', line: 5, parts: [{ text: 'Hi ' }, { text: '{name}', value: 'Ana' }, { text: '!' }] };
const total: Template = { id: 'total', line: 6, parts: [{ text: 'Total: ' }, { text: '{price * qty:.2f}', value: '13.50' }] };
const wide: Template = { id: 'wide', line: 7, parts: [{ text: '{name:>6}', value: '   Ana' }, { text: '|' }, { text: '{qty:03}', value: '003' }] };

const view = ({ id, line, parts }: Template, active: number | null, filled: number): { line: number; rows: Row[] } => ({
  line,
  rows: [
    { name: 'code', boxes: parts.map((part, i) => ({ id: `${id}-${i}`, value: part.text, state: i === active ? 'active' : part.value ? 'default' : 'dim' })) },
    { name: 'text', boxes: parts.slice(0, filled).map((part, i) => ({ id: `${id}-text-${i}`, value: part.value ?? part.text, state: 'kept', from: `${id}-${i}` })) },
  ],
});

const work = (text: string, state: Expression['state'] = 'kept'): Expression[] => [{ text, state }];
const set = (count: number): Variable[] => vars.slice(0, count).map((v, i) => ({ ...v, highlight: i === count - 1 }));
const blank: Row[] = [{ name: 'code', boxes: [] }];

const steps: Step[] = [
  { line: 1, rows: blank, vars: set(1), caption: 'name holds a string' },
  { line: 2, rows: blank, vars: set(2), caption: 'price holds a decimal number' },
  { line: 3, rows: blank, vars: set(3), caption: 'qty holds a whole number' },
  { ...view(hi, null, 0), vars, caption: 'The f lets you put code between curly braces' },
  { ...view(hi, 0, 1), vars, caption: 'Text outside the braces is copied as it is' },
  { ...view(hi, 1, 2), vars, expressions: work('name -> Ana'), caption: '{name} is replaced by the value of name' },
  { ...view(hi, null, 3), vars, printed: lines.slice(0, 1), caption: 'The pieces join into one string, and print shows it' },
  { ...view(total, 0, 1), vars, printed: lines.slice(0, 1), caption: 'Plain text first' },
  { ...view(total, 1, 1), vars, expressions: work('4.5 * 3 = 13.5', 'active'), printed: lines.slice(0, 1), caption: 'Any expression can go in the braces. This one is worked out first.' },
  { ...view(total, 1, 2), vars, expressions: work('13.5 with .2f -> 13.50'), printed: lines.slice(0, 1), caption: 'After the colon comes the format: .2f means two decimal places' },
  { ...view(total, null, 2), vars, printed: lines.slice(0, 2), caption: 'Good for prices: 13.50 instead of 13.5' },
  { ...view(wide, 0, 1), vars, expressions: work('Ana with >6 -> 3 spaces + Ana'), printed: lines.slice(0, 2), caption: '>6 pushes the text to the right in a space 6 characters wide' },
  { ...view(wide, 1, 2), vars, printed: lines.slice(0, 2), caption: 'The bar is plain text' },
  { ...view(wide, 2, 3), vars, expressions: work('3 with 03 -> 003'), printed: lines.slice(0, 2), caption: '03 fills the number with zeros until it has 3 digits' },
  { ...view(wide, null, 3), vars, printed: lines, caption: 'Widths keep columns lined up' },
];

export const fStrings: Lesson = {
  id: 'f-strings',
  number: 6,
  title: 'f-strings',
  summary: 'Put values inside text and control how numbers look.',
  file: 'fstrings.py',
  concept: 'f"{value:format}"',
  code,
  steps,
  explanation:
    'Put an f in front of the quotes, then write any expression between curly braces. A colon starts the format: .2f for two decimal places, >6 to line text up on the right, 03 to pad with zeros, and a comma to separate thousands.',
  exercises: [
    {
      id: 'price-tag',
      title: 'Price tag',
      prompt: 'Write tag(item, price) so it returns text such as "tea: $2.50", always with two decimal places.',
      starter: 'def tag(item, price):\n    pass\n',
      tests: [
        { call: 'tag("tea", 2.5)', expected: '"tea: $2.50"' },
        { call: 'tag("cake", 4)', expected: '"cake: $4.00"' },
        { call: 'tag("gum", 0.333)', expected: '"gum: $0.33"' },
      ],
      hint: 'The dollar sign is plain text. Put :.2f after price, inside the braces.',
      solution: 'def tag(item, price):\n    return f"{item}: ${price:.2f}"\n',
    },
    {
      id: 'clock',
      title: 'Digital clock',
      prompt: 'Write clock(hours, minutes) so it returns a time such as "09:05", with two digits on each side.',
      starter: 'def clock(hours, minutes):\n    pass\n',
      tests: [
        { call: 'clock(9, 5)', expected: '"09:05"' },
        { call: 'clock(23, 59)', expected: '"23:59"' },
        { call: 'clock(0, 0)', expected: '"00:00"' },
      ],
      hint: 'The lesson used 03 for three digits. You need two.',
      solution: 'def clock(hours, minutes):\n    return f"{hours:02}:{minutes:02}"\n',
    },
    {
      id: 'receipt-line',
      title: 'A line on a receipt',
      prompt: 'Write receipt(item, price) so the item fills 10 characters from the left and the price fills 8 characters from the right, with two decimal places.',
      starter: 'def receipt(item, price):\n    # "tea           2.50"\n    pass\n',
      tests: [
        { call: 'receipt("tea", 2.5)', expected: '"tea           2.50"' },
        { call: 'receipt("cake", 12)', expected: '"cake         12.00"' },
        { call: 'len(receipt("jam", 100))', expected: '18' },
      ],
      hint: '<10 pushes text to the left. The width goes before the decimals: >8.2f',
      solution: 'def receipt(item, price):\n    return f"{item:<10}{price:>8.2f}"\n',
    },
  ],
};
