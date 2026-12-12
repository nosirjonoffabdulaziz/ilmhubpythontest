// =====================================================================
//  ILMHUB PYTHON — SAVOLLAR BAZASI (6 bosqich, 135 savol, 3 tilda)
//
//  Q(bosqich, mavzu, soniya, savol, kod, [variantlar], qo'shimcha)
//  ❗ BIRINCHI variant — har doim TO'G'RI javob (saytda aralashtiriladi).
//  savol: "out" (= "Ekranga nima chiqadi?") yoki {uz, ru, en} yoki inp("5")
//  Har bir o'quvchiga bosqichdan tasodifiy `count` ta savol tushadi.
// =====================================================================

const Q = (level, topic, time, q, code, options, extra = {}) => ({ level, topic, time, q, code, options, ...extra });

// Tarjima qilinadigan variantlar
const ERR = { uz: "Xato (Error)", ru: "Ошибка (Error)", en: "Error", _err: "any" };
const IDXERR = { uz: "IndexError xatosi", ru: "Ошибка IndexError", en: "IndexError", _err: "IndexError" };
const NOTHING = { uz: "Hech narsa chiqmaydi", ru: "Ничего не выведет", en: "Nothing is printed" };
const inp = (v) => ({
  uz: `Foydalanuvchi ${v} ni kiritdi. Ekranga nima chiqadi?`,
  ru: `Пользователь ввёл ${v}. Что будет выведено?`,
  en: `The user typed ${v}. What will be printed?`,
});

const TOPICS = {
  input:   { uz: "input", ru: "input", en: "input" },
  types:   { uz: "int / float / str", ru: "int / float / str", en: "int / float / str" },
  ops:     { uz: "Operatorlar", ru: "Операторы", en: "Operators" },
  ifelse:  { uz: "if / else", ru: "if / else", en: "if / else" },
  elif:    { uz: "if / elif / else", ru: "if / elif / else", en: "if / elif / else" },
  compare: { uz: "Taqqoslash", ru: "Сравнение", en: "Comparison" },
  evenodd: { uz: "Juft / toq", ru: "Чётные / нечётные", en: "Even / odd" },
  logic:   { uz: "and / or / not", ru: "and / or / not", en: "and / or / not" },
  strings: { uz: "Satrlar", ru: "Строки", en: "Strings" },
  index:   { uz: "Index", ru: "Индексы", en: "Index" },
  list:    { uz: "Roʻyxat (list)", ru: "Список (list)", en: "List" },
  append:  { uz: "append", ru: "append", en: "append" },
  insert:  { uz: "insert", ru: "insert", en: "insert" },
  pop:     { uz: "pop", ru: "pop", en: "pop" },
  sort:    { uz: "sort", ru: "sort", en: "sort" },
};

const LEVELS = [
  { id: "L1", icon: "🔤", count: 15, sub: "input · int · float · str",       title: { uz: "Asoslar", ru: "Основы", en: "Basics" } },
  { id: "L2", icon: "➗", count: 15, sub: "+  -  *  /  //  %  **",             title: { uz: "Operatorlar", ru: "Операторы", en: "Operators" } },
  { id: "L3", icon: "🔀", count: 15, sub: "if · elif · else",                 title: { uz: "Shartlar", ru: "Условия", en: "Conditions" } },
  { id: "L4", icon: "⚖️", count: 15, sub: "%2 · and · or · not",              title: { uz: "Juft-toq va mantiq", ru: "Чётность и логика", en: "Even/odd & logic" } },
  { id: "L5", icon: "🔡", count: 15, sub: "s[0] · s[-1] · s[1:3] · len",      title: { uz: "Satrlar va index", ru: "Строки и индексы", en: "Strings & index" } },
  { id: "L6", icon: "📋", count: 15, sub: "append · insert · pop · sort",     title: { uz: "Roʻyxatlar", ru: "Списки", en: "Lists" } },
];

const PERIODIC = [
  { id: "daily",   icon: "☀️", count: 10, title: { uz: "Kunlik vazifa", ru: "Ежедневное задание", en: "Daily task" } },
  { id: "weekly",  icon: "📅", count: 20, title: { uz: "Haftalik imtihon", ru: "Недельный экзамен", en: "Weekly exam" } },
  { id: "monthly", icon: "🏆", count: 30, title: { uz: "Oylik imtihon", ru: "Месячный экзамен", en: "Monthly exam" } },
];

const QUESTIONS = [
  // ============================ L1 · ASOSLAR ============================
  Q("L1", "input", 20, { uz: "Foydalanuvchi 7 ni kiritdi. x qaysi turda boʻladi?", ru: "Пользователь ввёл 7. Какого типа x?", en: "The user typed 7. What type is x?" }, `x = input()`, ["str", "int", "float", "bool"], { check: "skip" }),
  Q("L1", "input", 30, inp("12"), `x = input()\nprint(x + x)`, ["1212", "24", "12 12", ERR], { stdin: "12" }),
  Q("L1", "input", 30, inp("12"), `x = int(input())\nprint(x + x)`, ["24", "1212", "12", ERR], { stdin: "12" }),
  Q("L1", "input", 30, inp("3"), `x = input()\nprint(x * 3)`, ["333", "9", "3 3 3", ERR], { stdin: "3" }),
  Q("L1", "input", 30, inp("2.5"), `x = float(input())\nprint(x * 2)`, ["5.0", "2.52.5", "5", ERR], { stdin: "2.5" }),
  Q("L1", "input", 30, inp("Ali"), `x = input()\nprint("Salom, " + x)`, ["Salom, Ali", "Salom, x", "SalomAli", ERR], { stdin: "Ali" }),
  Q("L1", "input", 20, { uz: "\"15\" matnini butun songa aylantiradigan kod qaysi?", ru: "Какой код превращает строку \"15\" в целое число?", en: "Which code turns the text \"15\" into an integer?" }, ``, ['int("15")', 'str("15")', '"15" + 0', 'number("15")'], { check: "skip" }),
  Q("L1", "types", 20, "out", `print(int("25") + 5)`, ["30", "255", "25 5", ERR]),
  Q("L1", "types", 20, "out", `print("25" + "5")`, ["255", "30", "25 5", ERR]),
  Q("L1", "types", 20, "out", `print(int(7.8))`, ["7", "8", "7.8", ERR]),
  Q("L1", "types", 20, "out", `print(float(4))`, ["4.0", "4", "4.00", ERR]),
  Q("L1", "types", 20, "out", `print(type(10))`, ["<class 'int'>", "<class 'float'>", "<class 'str'>", "10"]),
  Q("L1", "types", 20, "out", `print(type("10"))`, ["<class 'str'>", "<class 'int'>", "<class 'float'>", "10"]),
  Q("L1", "types", 20, "out", `print(type(2.5))`, ["<class 'float'>", "<class 'int'>", "<class 'str'>", "2.5"]),
  Q("L1", "types", 20, "out", `print("Ha" * 3)`, ["HaHaHa", "Ha3", "Ha Ha Ha", ERR]),
  Q("L1", "types", 20, "out", `print(str(5) + str(5))`, ["55", "10", "5 5", ERR]),
  Q("L1", "types", 20, "out", `print(int("8") * 2)`, ["16", "88", "82", ERR]),
  Q("L1", "types", 20, "out", `print(3 + 2.0)`, ["5.0", "5", "32.0", ERR]),
  Q("L1", "types", 30, "out", `print(int("3") + float("1.5"))`, ["4.5", "4", "31.5", ERR]),
  Q("L1", "types", 20, "out", `print(len("5" + "5"))`, ["2", "10", "55", "1"]),
  Q("L1", "types", 20, "out", `print(int("10") + int("20"))`, ["30", "1020", "10 20", ERR]),
  Q("L1", "types", 20, "out", `print(float("3") + 1)`, ["4.0", "4", "31", ERR]),
  Q("L1", "types", 20, "out", `print(str(2) * 3)`, ["222", "6", "2 2 2", ERR]),

  // ============================ L2 · OPERATORLAR ============================
  Q("L2", "ops", 30, "out", `print(15 - 4 * 2)`, ["7", "22", "30", "11"]),
  Q("L2", "ops", 20, "out", `print(20 // 6)`, ["3", "3.33", "2", "4"]),
  Q("L2", "ops", 20, "out", `print(20 % 6)`, ["2", "3", "0", "4"]),
  Q("L2", "ops", 20, "out", `print(3 ** 2)`, ["9", "6", "5", "8"]),
  Q("L2", "ops", 20, "out", `print(2 ** 4)`, ["16", "8", "6", "24"]),
  Q("L2", "ops", 20, "out", `print(9 / 2)`, ["4.5", "4", "4.0", "5"]),
  Q("L2", "ops", 20, "out", `print(8 / 2)`, ["4.0", "4", "4.00", "8/2"]),
  Q("L2", "ops", 20, "out", `print((2 + 3) * 4)`, ["20", "14", "24", "9"]),
  Q("L2", "ops", 20, "out", `print(10 % 2)`, ["0", "5", "2", "1"]),
  Q("L2", "ops", 20, "out", `x = 10\nx = x + 5\nprint(x)`, ["15", "10", "5", "105"]),
  Q("L2", "ops", 20, "out", `x = 4\nx *= 3\nprint(x)`, ["12", "7", "43", "4"]),
  Q("L2", "ops", 30, "out", `x = 7\nx -= 2\nx += 10\nprint(x)`, ["15", "5", "19", "17"]),
  Q("L2", "ops", 30, "out", `a = 5\nb = 2\nprint(a // b, a % b)`, ["2 1", "2.5 1", "2 0", "1 2"]),
  Q("L2", "ops", 20, "out", `print(7 // 2)`, ["3", "3.5", "4", "2"]),
  Q("L2", "ops", 20, "out", `print(7 % 3)`, ["1", "2", "0", "3"]),
  Q("L2", "ops", 20, "out", `print(5 ** 2)`, ["25", "10", "7", "52"]),
  Q("L2", "ops", 20, "out", `print(12 / 4)`, ["3.0", "3", "4", "48"]),
  Q("L2", "ops", 20, "out", `print(10 - 3 - 2)`, ["5", "9", "7", "1"]),
  Q("L2", "ops", 30, "out", `print(2 * 3 ** 2)`, ["18", "36", "12", "81"]),
  Q("L2", "ops", 30, "out", `x = 20\nx //= 3\nprint(x)`, ["6", "6.67", "7", "2"]),
  Q("L2", "ops", 30, "out", `x = 9\nx %= 4\nprint(x)`, ["1", "2", "0", "9"]),
  Q("L2", "ops", 30, "out", `print(100 // 10 % 3)`, ["1", "0", "3", "10"]),
  Q("L2", "ops", 30, "out", `print(1 + 2 * 3 - 4)`, ["3", "5", "1", "9"]),

  // ============================ L3 · SHARTLAR ============================
  Q("L3", "ifelse", 20, "out", `x = 8\nif x > 5:\n    print("Katta")\nelse:\n    print("Kichik")`, ["Katta", "Kichik", "8", ERR]),
  Q("L3", "ifelse", 20, "out", `x = 3\nif x > 5:\n    print("Katta")\nelse:\n    print("Kichik")`, ["Kichik", "Katta", "3", ERR]),
  Q("L3", "ifelse", 30, "out", `x = 10\nif x > 5:\n    print("A")\nif x > 8:\n    print("B")`,
    [{ uz: "A va B (ikki qatorda)", ru: "A и B (в двух строках)", en: "A and B (on two lines)" }, { uz: "Faqat A", ru: "Только A", en: "Only A" }, { uz: "Faqat B", ru: "Только B", en: "Only B" }, NOTHING], { check: "A\nB" }),
  Q("L3", "ifelse", 30, "out", `x = 0\nif x:\n    print("Bor")\nelse:\n    print("Yo'q")`, ["Yo'q", "Bor", "0", ERR]),
  Q("L3", "ifelse", 20, { uz: "Qaysi qatorda XATO bor?", ru: "В какой строке есть ОШИБКА?", en: "Which line has an ERROR?" }, ``, ["if x > 5", "if x > 5:", "elif x > 2:", "else:"], { check: "skip" }),
  Q("L3", "ifelse", 20, { uz: "«Aks holda» maʼnosini beradigan soʻz qaysi?", ru: "Какое слово означает «иначе»?", en: "Which word means \"otherwise\"?" }, ``, ["else", "elif", "if", "then"], { check: "skip" }),
  Q("L3", "ifelse", 20, "out", `x = 5\nif x == 5:\n    print("Teng")\nelse:\n    print("Teng emas")`, ["Teng", "Teng emas", "5", ERR]),
  Q("L3", "compare", 20, "out", `print(10 > 3)`, ["True", "False", "10", ERR]),
  Q("L3", "compare", 20, "out", `print(3 < 1)`, ["False", "True", "3", ERR]),
  Q("L3", "compare", 20, "out", `print(7 != 7)`, ["False", "True", "7", ERR]),
  Q("L3", "compare", 20, "out", `print(4 >= 4)`, ["True", "False", "4", ERR]),
  Q("L3", "compare", 20, "out", `print(not True)`, ["False", "True", "not True", ERR]),
  Q("L3", "compare", 20, { uz: "Ikki qiymat TENGLIGINI tekshiradigan belgi qaysi?", ru: "Какой знак проверяет РАВЕНСТВО двух значений?", en: "Which operator checks that two values are EQUAL?" }, ``, ["==", "=", "!=", "=>"], { check: "skip" }),
  Q("L3", "elif", 30, "out", `x = 15\nif x > 10:\n    print("A")\nelif x > 5:\n    print("B")\nelse:\n    print("C")`, ["A", "B", "C", "A B"]),
  Q("L3", "elif", 30, "out", `x = 7\nif x > 10:\n    print("A")\nelif x > 5:\n    print("B")\nelse:\n    print("C")`, ["B", "A", "C", NOTHING]),
  Q("L3", "elif", 30, "out", `x = 2\nif x > 10:\n    print("A")\nelif x > 5:\n    print("B")\nelse:\n    print("C")`, ["C", "A", "B", NOTHING]),
  Q("L3", "elif", 40, "out", `ball = 75\nif ball >= 86:\n    print(5)\nelif ball >= 71:\n    print(4)\nelif ball >= 56:\n    print(3)\nelse:\n    print(2)`, ["4", "5", "3", "2"]),
  Q("L3", "elif", 40, "out", `ball = 90\nif ball >= 86:\n    print(5)\nelif ball >= 71:\n    print(4)\nelif ball >= 56:\n    print(3)\nelse:\n    print(2)`, ["5", "4", "3", "2"]),
  Q("L3", "elif", 30, "out", `son = 12\nif son > 0:\n    print("Musbat")\nelif son < 0:\n    print("Manfiy")\nelse:\n    print("Nol")`, ["Musbat", "Manfiy", "Nol", "12"]),
  Q("L3", "elif", 30, "out", `son = 0\nif son > 0:\n    print("Musbat")\nelif son < 0:\n    print("Manfiy")\nelse:\n    print("Nol")`, ["Nol", "Musbat", "Manfiy", "0"]),
  Q("L3", "elif", 30, "out", `son = -4\nif son > 0:\n    print("Musbat")\nelif son < 0:\n    print("Manfiy")\nelse:\n    print("Nol")`, ["Manfiy", "Musbat", "Nol", "-4"]),
  Q("L3", "elif", 30, "out", `yosh = 12\nif yosh >= 18:\n    print("Katta")\nelif yosh >= 7:\n    print("O'quvchi")\nelse:\n    print("Bog'cha")`, ["O'quvchi", "Katta", "Bog'cha", "12"]),
  Q("L3", "elif", 30, "out", `harorat = 30\nif harorat > 25:\n    print("Issiq")\nelif harorat > 15:\n    print("Iliq")\nelse:\n    print("Sovuq")`, ["Issiq", "Iliq", "Sovuq", "30"]),

  // ============================ L4 · JUFT-TOQ VA MANTIQ ============================
  Q("L4", "evenodd", 30, "out", `a = 6\nif a % 2 == 0:\n    print("Juft")\nelse:\n    print("Toq")`, ["Juft", "Toq", "0", ERR]),
  Q("L4", "evenodd", 30, "out", `a = 9\nif a % 2 == 0:\n    print("Juft")\nelse:\n    print("Toq")`, ["Toq", "Juft", "1", ERR]),
  Q("L4", "evenodd", 20, { uz: "n soni JUFT ekanini qaysi shart tekshiradi?", ru: "Какое условие проверяет, что n ЧЁТНОЕ?", en: "Which condition checks that n is EVEN?" }, ``, ["n % 2 == 0", "n / 2 == 0", "n % 2 == 1", "n // 2 == 1"], { check: "skip" }),
  Q("L4", "evenodd", 30, "out", `n = 14\nif n % 2 == 0 and n > 10:\n    print("Ha")\nelse:\n    print("Yo'q")`, ["Ha", "Yo'q", "14", ERR]),
  Q("L4", "evenodd", 40, "out", `a = 7\nb = 4\nif a % 2 == 0 and b % 2 == 0:\n    print("Ikkalasi juft")\nelif a % 2 == 0 or b % 2 == 0:\n    print("Bittasi juft")\nelse:\n    print("Ikkalasi toq")`, ["Bittasi juft", "Ikkalasi juft", "Ikkalasi toq", ERR]),
  Q("L4", "evenodd", 30, "out", `n = 25\nif n % 5 == 0:\n    print("5 ga bo'linadi")\nelse:\n    print("Bo'linmaydi")`, ["5 ga bo'linadi", "Bo'linmaydi", "5", ERR]),
  Q("L4", "evenodd", 20, "out", `print(15 % 2 == 0)`, ["False", "True", "1", ERR]),
  Q("L4", "evenodd", 20, "out", `print(8 % 2 == 0)`, ["True", "False", "0", ERR]),
  Q("L4", "evenodd", 30, "out", `n = 7\nif n % 2 == 1:\n    print("Toq")\nelse:\n    print("Juft")`, ["Toq", "Juft", "1", ERR]),
  Q("L4", "evenodd", 20, { uz: "Qaysi son JUFT?", ru: "Какое число ЧЁТНОЕ?", en: "Which number is EVEN?" }, ``, ["14", "7", "9", "21"], { check: "skip" }),
  Q("L4", "evenodd", 30, "out", `n = 9\nif n % 3 == 0:\n    print("3 ga bo'linadi")\nelse:\n    print("Bo'linmaydi")`, ["3 ga bo'linadi", "Bo'linmaydi", "3", ERR]),
  Q("L4", "evenodd", 20, "out", `n = 6\nprint(n % 2)`, ["0", "1", "3", "2"]),
  Q("L4", "logic", 30, "out", `a = 5\nb = 10\nif a > 3 and b > 5:\n    print("Ha")\nelse:\n    print("Yo'q")`, ["Ha", "Yo'q", "True", ERR]),
  Q("L4", "logic", 30, "out", `a = 5\nb = 2\nif a > 3 and b > 5:\n    print("Ha")\nelse:\n    print("Yo'q")`, ["Yo'q", "Ha", "False", ERR]),
  Q("L4", "logic", 30, "out", `a = 1\nb = 10\nif a > 3 or b > 5:\n    print("Ha")\nelse:\n    print("Yo'q")`, ["Ha", "Yo'q", "True", ERR]),
  Q("L4", "logic", 20, "out", `print(True and False)`, ["False", "True", "TrueFalse", ERR]),
  Q("L4", "logic", 20, "out", `print(True or False)`, ["True", "False", "TrueFalse", ERR]),
  Q("L4", "logic", 20, "out", `print(not False)`, ["True", "False", "not False", ERR]),
  Q("L4", "logic", 30, "out", `a = 4\nprint(a > 2 and a < 10)`, ["True", "False", "4", ERR]),
  Q("L4", "logic", 30, "out", `a = 12\nprint(a > 2 and a < 10)`, ["False", "True", "12", ERR]),
  Q("L4", "logic", 30, "out", `a = 3\nprint(a == 3 or a == 5)`, ["True", "False", "3", ERR]),
  Q("L4", "logic", 30, "out", `n = 10\nif n % 2 == 0 and n % 5 == 0:\n    print("Ha")\nelse:\n    print("Yo'q")`, ["Ha", "Yo'q", "10", ERR]),

  // ============================ L5 · SATRLAR VA INDEX ============================
  Q("L5", "index", 20, "out", `s = "Python"\nprint(s[0])`, ["P", "y", "n", "Python"]),
  Q("L5", "index", 20, "out", `s = "Python"\nprint(s[-1])`, ["n", "P", "o", ERR]),
  Q("L5", "index", 20, "out", `s = "Salom"\nprint(s[2])`, ["l", "a", "o", "S"]),
  Q("L5", "index", 30, "out", `s = "Ilmhub"\nprint(s[-2])`, ["u", "b", "h", "l"]),
  Q("L5", "index", 30, "out", `s = "Dastur"\nprint(s[0:3])`, ["Das", "Dast", "ast", "Da"]),
  Q("L5", "index", 20, "out", `s = "Kompyuter"\nprint(s[1])`, ["o", "K", "m", "p"]),
  Q("L5", "index", 20, "out", `s = "Olma"\nprint(s[-1])`, ["a", "O", "m", "l"]),
  Q("L5", "index", 30, "out", `s = "Maktab"\nprint(s[2:])`, ["ktab", "Mak", "aktab", "tab"]),
  Q("L5", "index", 30, "out", `s = "Maktab"\nprint(s[:3])`, ["Mak", "Makt", "akt", "ktab"]),
  Q("L5", "index", 30, "out", `s = "abc"\nprint(s[3])`, [IDXERR, "c", "abc", NOTHING]),
  Q("L5", "index", 30, "out", `s = "Toshkent"\nprint(s[0] + s[-1])`, ["Tt", "To", "Te", "nt"]),
  Q("L5", "index", 30, "out", `s = "12345"\nprint(s[1:3])`, ["23", "234", "12", "123"]),
  Q("L5", "index", 30, "out", `s = "Python"\nprint(s[-3])`, ["h", "t", "o", "y"]),
  Q("L5", "index", 20, "out", `print("Salom"[1])`, ["a", "S", "l", "o"]),
  Q("L5", "index", 30, "out", `s = "Ilmhub"\nprint(s[1:4])`, ["lmh", "Ilm", "lmhu", "mhu"]),
  Q("L5", "strings", 20, "out", `print(len("Kitob"))`, ["5", "4", "6", "Kitob"]),
  Q("L5", "strings", 20, "out", `print(len("Python dasturi"))`, ["14", "13", "2", "15"]),
  Q("L5", "strings", 20, "out", `s = "Salom"\nprint(s + "!")`, ["Salom!", "Salom !", "!Salom", ERR]),
  Q("L5", "strings", 20, "out", `s = "ha"\nprint(s * 3)`, ["hahaha", "ha3", "ha ha ha", ERR]),
  Q("L5", "strings", 30, "out", `s = "olma"\nprint(len(s) * 2)`, ["8", "4", "olmaolma", "6"]),

  // ============================ L6 · RO'YXATLAR ============================
  Q("L6", "list", 20, "out", `a = [10, 20, 30, 40]\nprint(a[1])`, ["20", "10", "30", "40"]),
  Q("L6", "list", 20, "out", `a = [10, 20, 30, 40]\nprint(a[-1])`, ["40", "10", "30", ERR]),
  Q("L6", "list", 20, "out", `mevalar = ["olma", "nok", "uzum"]\nprint(mevalar[2])`, ["uzum", "nok", "olma", ERR]),
  Q("L6", "list", 20, "out", `print(len([5, 10, 15, 20]))`, ["4", "20", "50", "3"]),
  Q("L6", "list", 30, "out", `a = [1, 2, 3]\nprint(a[3])`, [IDXERR, "3", "None", "[1, 2, 3]"]),
  Q("L6", "list", 30, "out", `a = [1, 2, 3]\na[0] = 10\nprint(a)`, ["[10, 2, 3]", "[1, 2, 3, 10]", "[10, 1, 2, 3]", ERR]),
  Q("L6", "list", 30, "out", `a = [3, 6, 9]\nprint(a[0] + a[2])`, ["12", "9", "15", "39"]),
  Q("L6", "list", 40, "out", `a = [1, 2, 3, 4, 5, 6]\nprint(a[1:4])`, ["[2, 3, 4]", "[1, 2, 3, 4]", "[2, 3, 4, 5]", "[1, 2, 3]"]),
  Q("L6", "list", 30, "out", `a = [2, 5, 8, 11]\nif a[2] % 2 == 0:\n    print("Juft")\nelse:\n    print("Toq")`, ["Juft", "Toq", "8", ERR]),
  Q("L6", "append", 30, "out", `a = [3, 1, 2]\na.append(5)\nprint(a)`, ["[3, 1, 2, 5]", "[5, 3, 1, 2]", "[1, 2, 3, 5]", "[3, 5, 1, 2]"]),
  Q("L6", "append", 30, "out", `a = []\na.append("olma")\na.append("nok")\nprint(len(a))`, ["2", "0", "1", "7"]),
  Q("L6", "append", 20, { uz: "Roʻyxat OXIRIGA element qoʻshadigan metod qaysi?", ru: "Какой метод добавляет элемент в КОНЕЦ списка?", en: "Which method adds an item to the END of a list?" }, ``, ["append()", "pop()", "sort()", "len()"], { check: "skip" }),
  Q("L6", "insert", 30, "out", `a = [1, 2, 3]\na.insert(0, 9)\nprint(a)`, ["[9, 1, 2, 3]", "[1, 2, 3, 9]", "[1, 9, 2, 3]", "[9, 2, 3]"]),
  Q("L6", "insert", 40, "out", `a = ["a", "b", "c"]\na.insert(1, "x")\nprint(a)`, ["['a', 'x', 'b', 'c']", "['x', 'a', 'b', 'c']", "['a', 'b', 'x', 'c']", "['a', 'x', 'c']"]),
  Q("L6", "pop", 30, "out", `a = [4, 7, 9]\na.pop()\nprint(a)`, ["[4, 7]", "[7, 9]", "[4, 9]", "[4, 7, 9]"]),
  Q("L6", "pop", 30, "out", `a = [4, 7, 9]\nx = a.pop(0)\nprint(x)`, ["4", "9", "7", "[7, 9]"]),
  Q("L6", "pop", 30, "out", `a = [4, 7, 9]\na.pop(1)\nprint(a)`, ["[4, 9]", "[4, 7]", "[7, 9]", "[4, 1, 9]"]),
  Q("L6", "pop", 20, { uz: "Roʻyxatdagi OXIRGI elementni oʻchiradigan metod qaysi?", ru: "Какой метод удаляет ПОСЛЕДНИЙ элемент списка?", en: "Which method removes the LAST item of a list?" }, ``, ["pop()", "append()", "sort()", "insert()"], { check: "skip" }),
  Q("L6", "pop", 40, "out", `a = [2, 4, 6]\na.append(8)\na.pop(0)\nprint(a)`, ["[4, 6, 8]", "[2, 4, 6]", "[2, 4, 6, 8]", "[8, 4, 6]"]),
  Q("L6", "pop", 40, "out", `a = [10, 20, 30]\na.pop()\na.append(5)\nprint(a)`, ["[10, 20, 5]", "[10, 20, 30, 5]", "[5, 10, 20]", "[20, 30, 5]"]),
  Q("L6", "sort", 30, "out", `a = [5, 2, 8, 1]\na.sort()\nprint(a)`, ["[1, 2, 5, 8]", "[8, 5, 2, 1]", "[5, 2, 8, 1]", "[1, 5, 2, 8]"]),
  Q("L6", "sort", 30, "out", `a = [5, 2, 8, 1]\na.sort(reverse=True)\nprint(a)`, ["[8, 5, 2, 1]", "[1, 2, 5, 8]", "[1, 8, 2, 5]", "[5, 2, 8, 1]"]),
  Q("L6", "sort", 30, "out", `sonlar = [7, 3, 9, 1]\nsonlar.sort()\nprint(sonlar[0])`, ["1", "7", "9", "3"]),
  Q("L6", "sort", 30, "out", `sonlar = [7, 3, 9, 1]\nsonlar.sort()\nprint(sonlar[-1])`, ["9", "1", "7", "3"]),
];

// Har bir savolga barqaror id (masalan "L3-07")
const counters = {};
for (const q of QUESTIONS) {
  counters[q.level] = (counters[q.level] || 0) + 1;
  q.id = `${q.level}-${String(counters[q.level]).padStart(2, "0")}`;
}
const BY_ID = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));

module.exports = { QUESTIONS, BY_ID, LEVELS, PERIODIC, TOPICS };
