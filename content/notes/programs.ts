import { card } from './types.ts';

export const functions = [
  card(['return gives a value back', 'return возвращает значение'], ['Without return the call gives None.', 'Без return вызов даёт None.'],
    'def double(n):\n    return n * 2\n\nprint(double(4) + 1)', '9'),
  card(['Default argument', 'Аргумент по умолчанию'], ['Parameters with defaults go last.', 'Параметры со значением по умолчанию стоят в конце.'],
    'def greet(name, word="Hi"):\n    return f"{word}, {name}!"\n\nprint(greet("Ana"))\nprint(greet("Ben", "Hey"))', 'Hi, Ana!\nHey, Ben!'),
  card(['Return two values', 'Вернуть два значения'], ['Python packs them into a tuple and you unpack it.', 'Python упаковывает их в кортеж, а вы распаковываете.'],
    'def low_high(nums):\n    return min(nums), max(nums)\n\nlow, high = low_high([4, 9, 2])\nprint(low, high)', '2 9'),
  card(['lambda as a sort key', 'lambda как ключ сортировки'], ['A lambda is a small function without a name.', 'lambda — это маленькая функция без имени.'],
    'people = [("ana", 31), ("ben", 25)]\npeople.sort(key=lambda p: p[1])\nprint(people[0])', "('ben', 25)"),
];

export const validation = [
  card(['Catch one error', 'Поймать одну ошибку'], ['Name the exception you expect.', 'Указывайте именно ту ошибку, которую ждёте.'],
    'try:\n    n = int("oops")\nexcept ValueError:\n    print("not a number")', 'not a number'),
  card(['else runs when nothing failed', 'else выполняется без ошибок'], ['Keep the try block short and put the rest in else.', 'Оставляйте в try одну операцию, остальное пишите в else.'],
    'for raw in ["7", "x"]:\n    try:\n        n = int(raw)\n    except ValueError:\n        print("skip", raw)\n    else:\n        print("keep", n)', 'keep 7\nskip x'),
  card(['Raise your own error', 'Вызвать свою ошибку'], ['raise stops the function and explains why.', 'raise останавливает функцию и объясняет причину.'],
    'def set_age(n):\n    if n < 0:\n        raise ValueError("age below zero")\n    return n\n\ntry:\n    set_age(-1)\nexcept ValueError as error:\n    print(error)', 'age below zero'),
];

export const classes = [
  card(['Data in an object', 'Данные в объекте'], ['__init__ runs when you create the object.', '__init__ выполняется при создании объекта.'],
    'class Cup:\n    def __init__(self, drink):\n        self.drink = drink\n\ncup = Cup("tea")\nprint(cup.drink)', 'tea'),
  card(['A method changes its object', 'Метод меняет свой объект'], ['self is the object before the dot.', 'self — это объект, стоящий перед точкой.'],
    'class Counter:\n    def __init__(self):\n        self.n = 0\n    def add(self):\n        self.n += 1\n\na, b = Counter(), Counter()\na.add()\na.add()\nprint(a.n, b.n)', '2 0'),
  card(['dataclass writes __init__ for you', 'dataclass сам пишет __init__'], ['It also gives a readable repr and ==.', 'А ещё даёт понятный repr и сравнение ==.'],
    'from dataclasses import dataclass\n\n@dataclass\nclass Point:\n    x: int\n    y: int = 0\n\nprint(Point(3))\nprint(Point(3) == Point(3, 0))', 'Point(x=3, y=0)\nTrue'),
];

export const iterators = [
  card(['next asks for one item', 'next просит один элемент'], ['The second argument is returned when nothing is left.', 'Второй аргумент возвращается, когда элементы закончились.'],
    'it = iter([10, 20])\nprint(next(it))\nprint(next(it))\nprint(next(it, "done"))', '10\n20\ndone'),
  card(['yield pauses the function', 'yield ставит функцию на паузу'], ['The function continues from yield on the next request.', 'При следующем запросе функция продолжает работу после yield.'],
    'def evens():\n    n = 0\n    while True:\n        yield n\n        n += 2\n\ngen = evens()\nprint(next(gen), next(gen), next(gen))', '0 2 4'),
  card(['A generator runs once', 'Генератор работает один раз'], ['After the first pass it is empty. Use a list to read twice.', 'После первого прохода он пуст. Для повтора нужен список.'],
    'gen = (n * n for n in range(4))\nprint(sum(gen))\nprint(sum(gen))', '14\n0'),
];
