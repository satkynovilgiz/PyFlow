import { card } from './types.ts';

export const variables = [
  card(['Assign and reuse', 'Присвоить и использовать'], ['The right side is calculated first, then the name is attached.', 'Сначала вычисляется правая часть, потом результат получает имя.'],
    'price = 8\ntotal = price * 3\nprint(total)', '24'),
  card(['Update a value', 'Обновить значение'], ['count += 1 is short for count = count + 1.', 'Запись count += 1 заменяет count = count + 1.'],
    'count = 10\ncount += 1\ncount *= 2\nprint(count)', '22'),
  card(['Three kinds of division', 'Три вида деления'], ['/ gives a float, // rounds down, % is the remainder.', '/ даёт дробное число, // округляет вниз, % возвращает остаток.'],
    'print(17 / 5)\nprint(17 // 5)\nprint(17 % 5)', '3.4\n3\n2'),
  card(['Ask for the type', 'Узнать тип'], ['25 is a number, "25" is text.', '25 — это число, а "25" — текст.'],
    'print(type(25).__name__)\nprint(type("25").__name__)\nprint(type(2.5).__name__)', 'int\nstr\nfloat'),
];

export const conditions = [
  card(['First match wins', 'Срабатывает первое совпадение'], ['Python stops at the first true branch.', 'Python останавливается на первой истинной ветке.'],
    'n = 95\nif n >= 60:\n    print("pass")\nelif n >= 90:\n    print("excellent")', 'pass'),
  card(['Between two numbers', 'Между двумя числами'], ['Comparisons can be chained like in maths.', 'Сравнения можно соединять, как в математике.'],
    'age = 15\nif 13 <= age < 20:\n    print("teenager")', 'teenager'),
  card(['and, or, not', 'Логика: and, or, not'], ['and needs both sides, or needs at least one.', 'Для and нужны обе части, для or достаточно одной.'],
    'sunny = True\nwarm = False\nprint(sunny and warm)\nprint(sunny or warm)\nprint(not warm)', 'False\nTrue\nTrue'),
  card(['Empty means false', 'Пустое считается ложью'], ['"", 0, [], {} and None all count as false.', '"", 0, [], {} и None считаются ложью.'],
    'cart = []\nif not cart:\n    print("Your cart is empty")', 'Your cart is empty'),
];

export const loops = [
  card(['Count with range', 'Счёт через range'], ['range(1, 6) stops before 6.', 'range(1, 6) останавливается перед 6.'],
    'for i in range(1, 6):\n    print(i, end=" ")\nprint()', '1 2 3 4 5 '),
  card(['Add things up', 'Накопить сумму'], ['Set total before the loop, not inside it.', 'Задайте total до цикла, а не внутри него.'],
    'total = 0\nfor price in [12, 8, 5]:\n    total += price\nprint(total)', '25'),
  card(['Index and item', 'Индекс и элемент'], ['start=1 makes the numbering friendlier for people.', 'start=1 делает нумерацию привычной для людей.'],
    'for i, name in enumerate(["ana", "ben"], start=1):\n    print(i, name)', '1 ana\n2 ben'),
  card(['while with a countdown', 'Обратный отсчёт с while'], ['Change n inside the loop or it never ends.', 'Меняйте n внутри цикла, иначе он не закончится.'],
    'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1\nprint("go")', '3\n2\n1\ngo'),
  card(['Stop early with break', 'Остановиться через break'], ['break leaves only the loop it is in.', 'break выходит только из своего цикла.'],
    'for n in [4, 7, 10, 3]:\n    if n > 5:\n        print("found", n)\n        break', 'found 7'),
];
