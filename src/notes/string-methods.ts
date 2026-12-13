import type { NoteTopic } from './types';

export const stringMethods: NoteTopic = {
  id: 'string-methods',
  name: 'String Methods',
  heading: '2. String Methods',
  cards: [
    {
      title: '1. Changing Case',
      note: 'Note: Each method returns a new string. s itself stays the same.',
      code: 's = "hello World"\nprint(s.upper())\nprint(s.lower())\nprint(s.title())\nprint(s.capitalize())\nprint(s)',
      output: 'HELLO WORLD\nhello world\nHello World\nHello world\nhello World',
    },
    {
      title: '2. Trimming Spaces',
      note: 'Note: strip cleans both ends and never touches the middle.',
      code: 's = "  hi there  "\nprint(repr(s.strip()))\nprint(repr(s.lstrip()))\nprint(repr(s.rstrip()))',
      output: "'hi there'\n'hi there  '\n'  hi there'",
    },
    {
      title: '3. Split and Join',
      note: 'Note: split gives a list, and join turns a list back into one string.',
      code: 's = "red,green,blue"\nparts = s.split(",")\nprint(parts)\nprint(" + ".join(parts))',
      output: "['red', 'green', 'blue']\nred + green + blue",
    },
    {
      title: '4. Find, Count, Replace',
      note: 'Note: find returns -1 when the text is missing.',
      code: 's = "banana"\nprint(s.find("n"))\nprint(s.find("z"))\nprint(s.count("a"))\nprint(s.replace("a", "o"))',
      output: '2\n-1\n3\nbonono',
    },
    {
      title: '5. Start and End',
      note: 'Note: Handy for checking file names.',
      code: 'f = "notes.txt"\nprint(f.startswith("note"))\nprint(f.endswith(".py"))\nprint(f.removesuffix(".txt"))',
      output: 'True\nFalse\nnotes',
    },
    {
      title: '6. What Is Inside?',
      note: 'Note: These are True only if every character passes.',
      code: 'print("42".isdigit())\nprint("4.2".isdigit())\nprint("abc".isalpha())\nprint("abc1".isalnum())',
      output: 'True\nFalse\nTrue\nTrue',
    },
  ],
};
