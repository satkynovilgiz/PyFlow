import type { NoteTopic } from './types';

export const formatting: NoteTopic = {
  id: 'formatting',
  name: 'Formatting',
  heading: '6. Formatting with f-strings',
  cards: [
    {
      title: '1. Decimal Places',
      note: 'Note: The text is rounded, but the number does not change.',
      code: 'x = 3.14159\nprint(f"{x:.2f}")\nprint(f"{x:.0f}")\nprint(x)',
      output: '3.14\n3\n3.14159',
    },
    {
      title: '2. Large Numbers',
      note: 'Note: A comma separates the thousands.',
      code: 'n = 1234567\nprint(f"{n:,}")\nprint(f"{n:,.2f}")\nprint(f"{n:.2e}")',
      output: '1,234,567\n1,234,567.00\n1.23e+06',
    },
    {
      title: '3. Percentages',
      note: 'Note: % multiplies by 100 for you.',
      code: 'right, total = 17, 20\nprint(f"{right / total:.0%}")\nprint(f"{1 / 3:.1%}")',
      output: '85%\n33.3%',
    },
    {
      title: '4. Lining Up Text',
      note: 'Note: < is left, > is right and ^ is the middle.',
      code: 'w = "cat"\nprint(f"[{w:<7}]")\nprint(f"[{w:>7}]")\nprint(f"[{w:^7}]")\nprint(f"[{w:*^7}]")',
      output: '[cat    ]\n[    cat]\n[  cat  ]\n[**cat**]',
    },
    {
      title: '5. Zeros, Binary, Hex',
      note: 'Note: 08b means 8 digits wide, filled with zeros, in binary.',
      code: 'n = 42\nprint(f"{n:05}")\nprint(f"{n:08b}")\nprint(f"{n:x}")',
      output: '00042\n00101010\n2a',
    },
    {
      title: '6. Quick Debugging',
      note: 'Note: An = sign prints the name together with the value.',
      code: 'price = 4\nqty = 3\nprint(f"{price=}")\nprint(f"{price * qty=}")',
      output: 'price=4\nprice * qty=12',
    },
  ],
};
