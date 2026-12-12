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
};
