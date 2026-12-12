import { card } from './types.ts';

export const lists = [
  card(['First and last', 'Первый и последний'], ['Index 0 is first, index -1 is last.', 'Индекс 0 — первый элемент, -1 — последний.'],
    'nums = [10, 20, 30, 40]\nprint(nums[0], nums[-1])\nprint(len(nums))', '10 40\n4'),
  card(['Slices', 'Срезы'], ['The stop index is not included.', 'Конечный индекс в срез не входит.'],
    'nums = [10, 20, 30, 40]\nprint(nums[1:3])\nprint(nums[:2])\nprint(nums[::-1])', '[20, 30]\n[10, 20]\n[40, 30, 20, 10]'),
  card(['Change an item', 'Заменить элемент'], ['Lists can change in place, strings cannot.', 'Списки можно менять на месте, строки нельзя.'],
    'bag = ["pen", "book"]\nbag[0] = "pencil"\nprint(bag)\nprint("book" in bag)', "['pencil', 'book']\nTrue"),
];

export const listMethods = [
  card(['append and extend', 'Добавить: append, extend'], ['append adds one item, extend adds every item of another list.', 'append добавляет один элемент, extend — все элементы другого списка.'],
    'a = [1, 2]\na.append(3)\na.extend([4, 5])\nprint(a)', '[1, 2, 3, 4, 5]'),
  card(['insert', 'Вставить: insert'], ['The first argument is the index, the second is the item.', 'Первый аргумент — индекс, второй — элемент.'],
    'line = ["ana", "cy"]\nline.insert(1, "ben")\nprint(line)', "['ana', 'ben', 'cy']"),
  card(['pop and remove', 'Удалить: pop, remove'], ['pop takes an index and returns the item. remove takes a value.', 'pop принимает индекс и возвращает элемент. remove принимает значение.'],
    'a = [5, 6, 7, 6]\nlast = a.pop()\na.remove(5)\nprint(last, a)', '6 [6, 7]'),
  card(['sort and sorted', 'Сортировка: sort и sorted'], ['sort changes the list and returns None. sorted makes a new one.', 'sort меняет список и возвращает None. sorted создаёт новый.'],
    'a = [3, 1, 2]\nprint(sorted(a), a)\na.sort(reverse=True)\nprint(a)', '[1, 2, 3] [3, 1, 2]\n[3, 2, 1]'),
  card(['index and count', 'Найти: index, count'], ['index raises ValueError when the value is missing.', 'index вызывает ValueError, если значения нет.'],
    'a = ["tea", "mate", "tea"]\nprint(a.index("mate"))\nprint(a.count("tea"))', '1\n2'),
];

export const collections = [
  card(['Dictionary', 'Словарь'], ['Look things up by key, not by position.', 'Ищем по ключу, а не по позиции.'],
    'ages = {"ana": 31, "ben": 25}\nages["cy"] = 42\nprint(ages["ana"], len(ages))', '31 3'),
  card(['get with a default', 'get со значением по умолчанию'], ['ages["zoe"] would raise KeyError.', 'Запись ages["zoe"] вызвала бы KeyError.'],
    'ages = {"ana": 31}\nprint(ages.get("zoe"))\nprint(ages.get("zoe", 0))', 'None\n0'),
  card(['Loop with items', 'Перебор через items'], ['items gives a key and a value on every turn.', 'items на каждом шаге даёт ключ и значение.'],
    'stock = {"tea": 4, "bread": 1}\nfor name, n in stock.items():\n    print(name, n)', 'tea 4\nbread 1'),
  card(['Set', 'Множество'], ['A set keeps each value once and has no order.', 'Множество хранит каждое значение один раз и не имеет порядка.'],
    'votes = ["a", "b", "a"]\nprint(len(set(votes)))\nprint({1, 2} & {2, 3})', '2\n{2}'),
  card(['Swap with a tuple', 'Обмен через кортеж'], ['The right side is built first, so nothing is lost.', 'Правая часть собирается первой, поэтому ничего не теряется.'],
    'a, b = 1, 2\na, b = b, a\nprint(a, b)', '2 1'),
];

export const comprehensions = [
  card(['Squares of a range', 'Квадраты чисел'], ['The expression comes first, then the loop.', 'Сначала выражение, потом цикл.'],
    'print([x * x for x in range(5)])', '[0, 1, 4, 9, 16]'),
  card(['Filter with if', 'Отбор через if'], ['An if at the end keeps only matching items.', 'if в конце оставляет только подходящие элементы.'],
    'nums = [3, 8, 1, 6, 4]\nprint([x for x in nums if x % 2 == 0])', '[8, 6, 4]'),
  card(['Choose with if else', 'Выбор через if else'], ['if else goes before for, because it is part of the expression.', 'if else стоит перед for, потому что это часть выражения.'],
    'nums = [1, 2, 3]\nprint(["even" if n % 2 == 0 else "odd" for n in nums])', "['odd', 'even', 'odd']"),
  card(['Build a dictionary', 'Собрать словарь'], ['Braces with key: value make a dictionary.', 'Фигурные скобки и пара ключ: значение дают словарь.'],
    'words = ["tea", "bread"]\nprint({w: len(w) for w in words})', "{'tea': 3, 'bread': 5}"),
];
