import type { Text } from './walkthroughs/types.ts';

export type Exercise = {
  id: string; title: Text; prompt: Text; starter: string;
  tests: { call: string; expected: string }[]; hint: Text; solution: string;
};

const exercise = (id: string, title: [string, string], prompt: [string, string], starter: string, tests: [call: string, expected: string][], hint: [string, string], solution: string): Exercise => ({
  id, starter, solution, title: { en: title[0], ru: title[1] }, prompt: { en: prompt[0], ru: prompt[1] }, hint: { en: hint[0], ru: hint[1] },
  tests: tests.map(([call, expected]) => ({ call, expected })),
});

// Keyed by walkthrough ID. Each expected value is a Python expression that is compared with the call.
export const exercises: Record<string, Exercise[]> = {
  comprehension: [
    exercise('squares', ['Squares of even numbers', 'Квадраты чётных чисел'],
      ['Return a list with the square of every even number, in the same order.', 'Верните список квадратов всех чётных чисел в том же порядке.'],
      'def even_squares(nums):\n    pass', [['even_squares([3, 8, 1, 6, 4])', '[64, 36, 16]'], ['even_squares([1, 3])', '[]'], ['even_squares([0, -2])', '[0, 4]']],
      ['The expression is n * n and the condition is n % 2 == 0.', 'Выражение: n * n, условие: n % 2 == 0.'],
      'def even_squares(nums):\n    return [n * n for n in nums if n % 2 == 0]'),
    exercise('long-words', ['Long words', 'Длинные слова'],
      ['Return the words longer than limit, in capital letters.', 'Верните слова длиннее limit заглавными буквами.'],
      'def long_words(words, limit):\n    pass', [['long_words(["tea", "bread"], 3)', '["BREAD"]'], ['long_words([], 1)', '[]'], ['long_words(["a", "bb", "ccc"], 1)', '["BB", "CCC"]']],
      ['Use len(word) in the condition and word.upper() as the expression.', 'Проверяйте len(word) в условии, а выражением сделайте word.upper().'],
      'def long_words(words, limit):\n    return [word.upper() for word in words if len(word) > limit]'),
  ],
  slicing: [
    exercise('last-n', ['The last n items', 'Последние n элементов'],
      ['Return the last n items. When n is 0, return an empty list.', 'Верните последние n элементов. Если n равно 0, верните пустой список.'],
      'def last_n(items, n):\n    pass', [['last_n([10, 20, 30, 40], 2)', '[30, 40]'], ['last_n([1, 2], 5)', '[1, 2]'], ['last_n([1, 2, 3], 0)', '[]']],
      ['items[-0:] is the whole list, so treat 0 separately.', 'items[-0:] — это весь список, поэтому ноль обработайте отдельно.'],
      'def last_n(items, n):\n    if n == 0:\n        return []\n    return items[-n:]'),
    exercise('palindrome', ['Same both ways', 'Читается одинаково'],
      ['Return True when the text reads the same backwards.', 'Верните True, если текст одинаково читается в обе стороны.'],
      'def is_palindrome(text):\n    pass', [['is_palindrome("level")', 'True'], ['is_palindrome("python")', 'False'], ['is_palindrome("")', 'True']],
      ['text[::-1] is the text in reverse.', 'text[::-1] — это текст в обратном порядке.'],
      'def is_palindrome(text):\n    return text == text[::-1]'),
    exercise('middle', ['Drop the ends', 'Без краёв'],
      ['Return the list without its first and last item.', 'Верните список без первого и последнего элемента.'],
      'def middle(items):\n    pass', [['middle([1, 2, 3, 4])', '[2, 3]'], ['middle([1, 2])', '[]'], ['middle([])', '[]']],
      ['Start at 1 and stop at -1.', 'Начните с 1 и остановитесь на -1.'],
      'def middle(items):\n    return items[1:-1]'),
  ],
  pairs: [
    exercise('numbered', ['Numbered list', 'Нумерованный список'],
      ['Turn ["tea", "bread"] into ["1. tea", "2. bread"].', 'Превратите ["tea", "bread"] в ["1. tea", "2. bread"].'],
      'def numbered(items):\n    pass', [['numbered(["tea", "bread"])', '["1. tea", "2. bread"]'], ['numbered([])', '[]'], ['numbered(["x"])', '["1. x"]']],
      ['enumerate(items, start=1) counts from 1.', 'enumerate(items, start=1) считает с единицы.'],
      'def numbered(items):\n    return [f"{i}. {item}" for i, item in enumerate(items, start=1)]'),
    exercise('total-cost', ['Total cost', 'Общая стоимость'],
      ['prices and counts have the same length. Return the sum of price times count.', 'Списки prices и counts одной длины. Верните сумму произведений цены на количество.'],
      'def total_cost(prices, counts):\n    pass', [['total_cost([10, 5], [2, 3])', '35'], ['total_cost([], [])', '0'], ['total_cost([7], [0])', '0']],
      ['zip(prices, counts) gives one pair at a time.', 'zip(prices, counts) даёт по одной паре.'],
      'def total_cost(prices, counts):\n    return sum(price * count for price, count in zip(prices, counts))'),
  ],
  dicts: [
    exercise('tally', ['Count the letters', 'Посчитайте буквы'],
      ['Return a dictionary with how many times each letter appears.', 'Верните словарь: сколько раз встречается каждая буква.'],
      'def tally(text):\n    pass', [['tally("tea")', '{"t": 1, "e": 1, "a": 1}'], ['tally("anna")', '{"a": 2, "n": 2}'], ['tally("")', '{}']],
      ['counts.get(letter, 0) is 0 the first time you meet a letter.', 'counts.get(letter, 0) вернёт 0 при первой встрече с буквой.'],
      'def tally(text):\n    counts = {}\n    for letter in text:\n        counts[letter] = counts.get(letter, 0) + 1\n    return counts'),
    exercise('in-stock', ['What is in stock', 'Что есть в наличии'],
      ['Keep only the products whose count is above zero.', 'Оставьте только товары, которых больше нуля.'],
      'def in_stock(stock):\n    pass', [['in_stock({"tea": 4, "milk": 0})', '{"tea": 4}'], ['in_stock({})', '{}'], ['in_stock({"a": 0})', '{}']],
      ['Loop over stock.items() in a dictionary comprehension.', 'Переберите stock.items() в генераторе словаря.'],
      'def in_stock(stock):\n    return {name: n for name, n in stock.items() if n > 0}'),
  ],
  unpacking: [
    exercise('swap-ends', ['Swap the ends', 'Поменяйте края местами'],
      ['Return a new list with the first and last items swapped. The list has at least two items.', 'Верните новый список, где первый и последний элементы поменялись местами. В списке не меньше двух элементов.'],
      'def swap_ends(items):\n    pass', [['swap_ends([1, 2, 3, 4])', '[4, 2, 3, 1]'], ['swap_ends([1, 2])', '[2, 1]'], ['swap_ends(["a", "b", "c"])', '["c", "b", "a"]']],
      ['first, *rest, last = items splits the list into three parts.', 'first, *rest, last = items делит список на три части.'],
      'def swap_ends(items):\n    first, *rest, last = items\n    return [last, *rest, first]'),
    exercise('head-tail', ['Winner and the rest', 'Победитель и остальные'],
      ['Return a tuple: the first name and how many names follow it.', 'Верните кортеж: первое имя и количество имён после него.'],
      'def winner(names):\n    pass', [['winner(["ana", "ben", "cy"])', '("ana", 2)'], ['winner(["ana"])', '("ana", 0)'], ['winner(["x", "y"])', '("x", 1)']],
      ['The starred name is always a list, so len works on it.', 'Имя со звёздочкой всегда список, поэтому len к нему подходит.'],
      'def winner(names):\n    first, *rest = names\n    return first, len(rest)'),
  ],
  fstrings: [
    exercise('price-tag', ['Price tag', 'Ценник'],
      ['Return text such as "Tea: $4.50", with a capital letter and two decimals.', 'Верните текст вида "Tea: $4.50": с заглавной буквы и с двумя знаками после точки.'],
      'def price_tag(name, price):\n    pass', [['price_tag("tea", 4.5)', '"Tea: $4.50"'], ['price_tag("bread", 3)', '"Bread: $3.00"'], ['price_tag("milk", 1.239)', '"Milk: $1.24"']],
      ['Use {name.title()} and {price:.2f}.', 'Используйте {name.title()} и {price:.2f}.'],
      'def price_tag(name, price):\n    return f"{name.title()}: ${price:.2f}"'),
    exercise('clock', ['Digital clock', 'Электронные часы'],
      ['Return the time as HH:MM, so 7 and 5 become "07:05".', 'Верните время в виде ЧЧ:ММ: из 7 и 5 получится "07:05".'],
      'def clock(hours, minutes):\n    pass', [['clock(7, 5)', '"07:05"'], ['clock(23, 59)', '"23:59"'], ['clock(0, 0)', '"00:00"']],
      ['{n:02} pads a number with zeros to two digits.', '{n:02} дополняет число нулями до двух цифр.'],
      'def clock(hours, minutes):\n    return f"{hours:02}:{minutes:02}"'),
  ],
  sorting: [
    exercise('by-length', ['Shortest first', 'Сначала короткие'],
      ['Sort the words by length, shortest first.', 'Отсортируйте слова по длине, начиная с самого короткого.'],
      'def by_length(words):\n    pass', [['by_length(["pear", "fig", "banana"])', '["fig", "pear", "banana"]'], ['by_length([])', '[]'], ['by_length(["bb", "a", "cc"])', '["a", "bb", "cc"]']],
      ['Pass len as the key.', 'Передайте len в параметр key.'],
      'def by_length(words):\n    return sorted(words, key=len)'),
    exercise('oldest', ['Oldest first', 'Сначала старшие'],
      ['people is a list of (name, age) pairs. Return only the names, oldest first.', 'people — список пар (имя, возраст). Верните только имена, начиная со старшего.'],
      'def oldest_first(people):\n    pass', [['oldest_first([("ana", 31), ("ben", 25), ("cy", 42)])', '["cy", "ana", "ben"]'], ['oldest_first([])', '[]'], ['oldest_first([("x", 1)])', '["x"]']],
      ['Sort with key=lambda p: p[1] and reverse=True, then take the names.', 'Отсортируйте с key=lambda p: p[1] и reverse=True, затем возьмите имена.'],
      'def oldest_first(people):\n    ordered = sorted(people, key=lambda p: p[1], reverse=True)\n    return [name for name, age in ordered]'),
  ],
};
