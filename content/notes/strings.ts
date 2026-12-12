import { card } from './types.ts';

export const strings = [
  card(['Join with +', 'Соединить через +'], ['Python adds no space for you.', 'Пробел Python сам не добавит.'],
    'first = "Ada"\nlast = "Lovelace"\nprint(first + " " + last)', 'Ada Lovelace'),
  card(['Pick characters', 'Выбрать символы'], ['Indices work like in lists: 0 is first, -1 is last.', 'Индексы работают как в списках: 0 — первый, -1 — последний.'],
    'word = "python"\nprint(word[0], word[-1], word[:2])', 'p n py'),
  card(['Strings never change', 'Строки не меняются'], ['Methods return new text. Save it if you need it.', 'Методы возвращают новый текст. Сохраните его, если он нужен.'],
    'word = "tea"\nword.upper()\nprint(word)\nword = word.upper()\nprint(word)', 'tea\nTEA'),
];

export const stringMethods = [
  card(['upper, lower, title', 'Регистр: upper, lower, title'], ['Lowercase both sides before comparing user input.', 'Перед сравнением ввода приводите обе строки к нижнему регистру.'],
    's = "hello World"\nprint(s.upper())\nprint(s.lower())\nprint(s.title())', 'HELLO WORLD\nhello world\nHello World'),
  card(['strip', 'Убрать пробелы: strip'], ['Removes spaces and line breaks from both ends only.', 'Убирает пробелы и переносы только по краям.'],
    'raw = "  green tea \\n"\nprint("[" + raw.strip() + "]")', '[green tea]'),
  card(['replace', 'Заменить: replace'], ['Replaces every match unless you pass a limit.', 'Заменяет все совпадения, если не указать предел.'],
    's = "a-b-c"\nprint(s.replace("-", " "))\nprint(s.replace("-", " ", 1))', 'a b c\na b-c'),
  card(['split and join', 'Разделить и соединить: split, join'], ['split makes a list, join turns it back into text.', 'split создаёт список, join снова собирает текст.'],
    'line = "ana,ben,cy"\nnames = line.split(",")\nprint(names)\nprint(" + ".join(names))', "['ana', 'ben', 'cy']\nana + ben + cy"),
  card(['find and count', 'Найти и посчитать: find, count'], ['find returns -1 when there is no match.', 'find возвращает -1, если совпадения нет.'],
    's = "banana"\nprint(s.find("n"), s.find("z"))\nprint(s.count("a"))', '2 -1\n3'),
  card(['startswith, endswith, isdigit', 'Проверки: startswith, endswith, isdigit'], ['These answer with True or False.', 'Эти методы отвечают True или False.'],
    'print("data.csv".endswith(".csv"))\nprint("data.csv".startswith("d"))\nprint("42".isdigit(), "4.2".isdigit())', 'True\nTrue\nTrue False'),
];

export const formatting = [
  card(['Values inside text', 'Значения внутри текста'], ['The f before the quote switches the braces on.', 'Буква f перед кавычкой включает фигурные скобки.'],
    'name = "Sam"\nage = 15\nprint(f"{name} is {age}")', 'Sam is 15'),
  card(['Two decimals', 'Два знака после точки'], ['.2f rounds only what is shown, not the variable.', '.2f округляет только вывод, а не саму переменную.'],
    'price = 2 / 3\nprint(f"{price:.2f}")\nprint(f"{price:.0%}")', '0.67\n67%'),
  card(['Line up columns', 'Выровнять столбцы'], ['< aligns left, > aligns right, the number is the width.', '< прижимает влево, > вправо, число задаёт ширину.'],
    'for item, n in [("tea", 5), ("bread", 12)]:\n    print(f"{item:<8}{n:>4}")', 'tea        5\nbread     12'),
  card(['Debug with =', 'Отладка со знаком ='], ['{x = } prints the name and the value.', '{x = } выводит и имя, и значение.'],
    'x = 41\nprint(f"{x = }")\nprint(f"{x + 1 = }")', 'x = 41\nx + 1 = 42'),
];

export const join = [
  card(['The separator does the joining', 'Соединяет разделитель'], ['Call join on the separator and pass the list.', 'Вызывайте join у разделителя и передавайте список.'],
    'days = ["Mon", "Wed", "Fri"]\nprint(" | ".join(days))', 'Mon | Wed | Fri'),
  card(['Numbers need str', 'Числа нужно превратить в str'], ['join accepts only strings.', 'join принимает только строки.'],
    'nums = [1, 2, 3]\nprint("-".join(str(n) for n in nums))', '1-2-3'),
  card(['One item per line', 'По элементу в строке'], ['"\\n" is the line break character.', '"\\n" — это символ переноса строки.'],
    'print("\\n".join(["tea", "bread", "milk"]))', 'tea\nbread\nmilk'),
];
