export type Language = 'en' | 'ru';
export const languageKey = 'python-in-plain-sight-language';

export const ruChapters = ['Первые шаги', 'Python на каждый день', 'Решение задач', 'Работа с данными', 'Поддерживаемый код', 'Продвинутый Python', 'Анализ данных', 'Машинное обучение'];

export const ruInterface: Record<string, string> = {
  'Main navigation': 'Основная навигация', 'Learn': 'Обучение', 'Lessons': 'Уроки', 'Tutorials': 'Видео', 'Notes': 'Заметки', 'Projects': 'Проекты',
  'Search': 'Поиск', 'Language': 'Сменить язык', 'Study desk': 'Учебный стол', 'Curriculum': 'Программа курса',
  'Pick up where you left off': 'Продолжите с того же места', 'Getting started': 'Первые шаги',
  'Continue': 'Продолжить', 'Start lesson': 'Начать урок', 'Course progress': 'Прогресс в курсе',
  'Chapter outline': 'Главы курса', 'Bookmarked notes': 'Закладки',
  'Your bookmarked lessons and notes will appear here.': 'Здесь появятся уроки и заметки, которые вы добавите в закладки.',
  'Open notebook': 'Открыть тетрадь', 'Current project': 'Текущий проект',
  'Open a guided project when you’re ready to practice.': 'Выберите проект, когда захотите применить Python на практике.',
  'Open project': 'Открыть проект', 'Browse projects': 'К списку проектов',
  'Six chapters, from your first script to processing data efficiently.': 'Шесть глав: от первого скрипта до эффективной обработки данных.',
  'Full curriculum': 'Вся программа', 'Contents': 'Содержание', 'Back to current lesson': 'Вернуться к текущему уроку',
  'Lesson sections': 'Разделы урока', 'Tutorial': 'Видео', 'Example': 'Пример', 'Expected output': 'Ожидаемый вывод',
  'How it works': 'Как это работает', 'Explanation': 'Разбор', 'Common mistake.': 'Частая ошибка.',
  'Read the official documentation': 'Официальная документация', 'Practice': 'Практика', 'Program input': 'Входные данные',
  'Run this example in a local terminal.': 'Запустите этот пример в терминале на своём компьютере.',
  'Your turn': 'Теперь вы', 'Show hint': 'Показать подсказку', 'Show worked solution': 'Показать решение',
  'Load solution in editor': 'Открыть решение в редакторе', 'Personal note': 'Личная заметка',
  'Bookmarked': 'В закладках', 'Bookmark': 'В закладки', 'Your note': 'Ваша заметка',
  'Write a reminder for next time…': 'Запишите, что хотите запомнить…',
  'Saved in this browser as you type.': 'Запись автоматически сохраняется в этом браузере.',
  'Completed': 'Пройдено', 'Mark complete': 'Отметить пройденным', 'Next lesson': 'Следующий урок',
  'Find a video by topic or level. Each tutorial links to the lesson where you can practice.': 'Выберите тему или уровень. У каждого видео есть ссылка на урок с практикой.',
  'Topic': 'Тема', 'All topics': 'Все темы', 'Level': 'Уровень', 'All levels': 'Все уровни', 'Beginner': 'Начальный', 'Intermediate': 'Средний', 'Advanced': 'Продвинутый',
  'No tutorials match these filters.': 'По этим фильтрам видео не найдено.', 'Load video player': 'Загрузить проигрыватель',
  'Open original video': 'Открыть видео в оригинале', 'Use C in the player to toggle captions.': 'В проигрывателе нажмите C, чтобы включить или выключить субтитры.',
  'Use CS50 player': 'Открыть проигрыватель CS50', 'Use Harvard MP4 player': 'Смотреть файл Harvard MP4',
  'English captions file': 'Файл английских субтитров', 'Watch for.': 'Обратите внимание.', 'Try afterward.': 'После просмотра.',
  'Audio: English · Captions: English': 'Звук: английский · Субтитры: английские',
  'All notes': 'Все заметки', 'Read the lesson': 'Читать урок', 'Quick reference': 'Краткая памятка',
  'Look up a Python concept or a question you remember asking.': 'Ищите по термину Python или задайте вопрос своими словами.',
  'Search notebook': 'Поиск по тетради', 'combine list into text': 'объединить список в строку',
  'No notes match that search.': 'По этому запросу заметок нет.',
  'Build a small program with sample data and check your results at each step.': 'Напишите небольшую программу на готовых данных и проверяйте результат на каждом шаге.',
  'All projects': 'Все проекты', 'Before you start': 'Перед началом',
  'Files and setup': 'Файлы и запуск', 'Download the files into the same folder, then open that folder in your terminal.': 'Скачайте файлы в одну папку и откройте эту папку в терминале.',
  'Milestones': 'Шаги проекта', 'Expected result': 'Ожидаемый результат', 'Check.': 'Проверка.',
  'Reveal reference solution': 'Показать готовое решение', 'Download solution.py': 'Скачать solution.py', 'Download test_report.py': 'Скачать test_report.py',
  'Export study history': 'Экспорт истории', 'Import study history': 'Импорт истории',
  'Saved study data could not be read.': 'Не удалось прочитать сохранённую историю.',
  'Browser storage is unavailable. Export your study history before leaving.': 'Хранилище браузера недоступно. Перед уходом экспортируйте историю.',
  'Replace your current browser study history with this file?': 'Заменить историю занятий в этом браузере данными из файла?',
  'Study history imported.': 'История занятий импортирована.', 'This file is not a valid study history export.': 'В файле нет корректной истории занятий.',
  'Search lessons and notes': 'Поиск по урокам и заметкам', 'Close search': 'Закрыть поиск', 'No matches found.': 'Ничего не найдено.',
  'Revisit the spending report': 'Вернуться к отчёту о расходах',
  'Calculate a subtotal in cents before working with a collection.': 'Посчитайте сумму в центах, прежде чем переходить к коллекциям.',
  'Replace one calculation per expense with a running total.': 'Вместо отдельных вычислений накапливайте общую сумму в цикле.',
  'Read the expenses from a file so you can change the inputs independently.': 'Читайте расходы из файла и меняйте входные данные отдельно от программы.',
  'Check that repeat categories and empty input produce the right totals.': 'Проверьте повторяющиеся категории и пустые данные.',
  'Step through': 'По шагам',
  'Step through is off for programs that use NumPy, pandas or SQLite. Tracing them is too slow.': 'Режим «По шагам» отключён для программ с NumPy, pandas и SQLite: он работал бы слишком медленно.',
  'Reset': 'Сбросить', 'Stop': 'Остановить', 'Run': 'Запустить', 'Python code': 'Код Python', 'Output': 'Вывод',
  'Run the code to see its output.': 'Запустите код, чтобы увидеть результат.',
  'Running Python…': 'Python выполняет код…', 'Loading Python…': 'Загрузка Python…',
  'Python could not start. Check your connection and try again.': 'Не удалось запустить Python. Проверьте подключение и попробуйте снова.',
  'The run timed out. Check for a long loop or a slow connection.': 'Время выполнения истекло. Проверьте, завершается ли цикл и работает ли подключение.',
  'This browser could not start the Python worker.': 'Браузер не смог запустить фоновый процесс Python.',
  'Run stopped.': 'Выполнение остановлено.',
  'Stopped after 5 seconds. Check for a loop that never ends.': 'Остановлено через 5 секунд. Проверьте, завершается ли цикл.',
  'Python could not load. Check your connection and try again.': 'Не удалось загрузить Python. Проверьте подключение и попробуйте снова.',
  'Finished without printed output.': 'Код выполнен. Ничего не выведено.',
  'Go deeper': 'Копнуть глубже',
  'Write your first Python script': 'Напишите свой первый скрипт на Python',
  'Learning path': 'Путь обучения', 'Prerequisites': 'Что нужно знать заранее', 'Lessons in this stage': 'Уроки этапа',
  'Practice again': 'Повторить упражнения', 'Save for practice': 'Отложить для практики',
  'Saved for practice': 'Отложено для практики', 'Remove': 'Убрать', 'Remove from Practice again': 'Убрать из повторения',
  'Used in this project': 'Применение в проекте', 'Return to the lesson': 'Вернуться к уроку',
  'Traceback notebook': 'Тетрадь ошибок Python',
  'Last line of the traceback': 'Последняя строка сообщения об ошибке',
  'Repair the example': 'Исправьте пример',
  'Show a minimal fix': 'Показать минимальное исправление',
  'Try it in the editor': 'Попробовать в редакторе',
};

export function translate(language: Language, english: string) {
  return language === 'ru' ? ruInterface[english] ?? english : english;
}

export function errorHelp(language: Language, trace: string) {
  const tips: Record<string, [string, string]> = {
    NameError: ['Python could not find a name. Check the spelling and where you assigned it.', 'Python не нашёл имя. Проверьте написание и строку, где имя получает значение.'],
    SyntaxError: ['Check the marked line and the line above it for missing quotes, brackets, or a colon.', 'На отмеченной строке и строке выше проверьте кавычки, скобки и двоеточие.'],
    IndentationError: ['Check that each block is indented consistently.', 'Проверьте, что строки одного блока имеют одинаковый отступ.'],
    TypeError: ['Check the types of the values this operation receives.', 'Проверьте типы значений, с которыми работает эта операция.'],
    ValueError: ['The value could not be used in this operation. Check its format or range.', 'Значение не подошло для операции. Проверьте его формат или диапазон.'],
    IndexError: ['Check the list length and the index. The first element has index 0.', 'Проверьте длину списка и индекс. У первого элемента индекс 0.'],
    KeyError: ['The requested key was not found. Check the keys available in the dictionary.', 'Ключ не найден. Посмотрите, какие ключи есть в словаре.'],
    ZeroDivisionError: ['Check why the divisor became zero before dividing.', 'Проверьте, почему делитель оказался равен нулю.'],
  };
  const last = trace.trim().split('\n').findLast(line => /^\w+(?:Error|Exception)(?::|$)/.test(line));
  const kind = last?.split(':')[0];
  return (kind && tips[kind] || ['Start with the last line of the traceback, then find the indicated line in your code.', 'Начните с последней строки сообщения об ошибке (traceback), затем найдите указанную строку в своём коде.'])[language === 'ru' ? 1 : 0];
}
