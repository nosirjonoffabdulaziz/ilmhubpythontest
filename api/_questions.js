// =====================================================================
//  SAVOLLAR BAZASI — 3 ta test × 30 ta savol = 90 ta (9–13 yosh, o'rta-oson)
//
//  Har bir savol:  S(mavzu, soniya, "savol matni", "kod", [variantlar])
//  ❗ BIRINCHI variant — har doim TO'G'RI javob. Saytda variantlar
//     har bir o'quvchiga aralashtirib ko'rsatiladi.
//  soniya — shu savolga beriladigan vaqt (20–40).
// =====================================================================

const S = (topic, time, q, code, options, extra = {}) => ({ topic, time, q, code, options, ...extra });
const ERR = "Xato (Error)";

const TESTS = [
  // ===================================================================
  {
    id: "t1",
    title: "1-test · Asoslar",
    subtitle: "input · int · float · str · operatorlar",
    questions: [
      S("input", 20, "Foydalanuvchi 7 ni kiritdi. x qaysi turda bo'ladi?", "x = input()", ["str", "int", "float", "bool"], { stdin: "7", check: "skip" }),
      S("input", 30, "Foydalanuvchi 12 ni kiritdi. Ekranga nima chiqadi?", "x = input()\nprint(x + x)", ["1212", "24", "12 12", ERR], { stdin: "12" }),
      S("input", 30, "Foydalanuvchi 12 ni kiritdi. Ekranga nima chiqadi?", "x = int(input())\nprint(x + x)", ["24", "1212", "12", ERR], { stdin: "12" }),
      S("input", 30, "Foydalanuvchi 3 ni kiritdi. Ekranga nima chiqadi?", "x = input()\nprint(x * 3)", ["333", "9", "3 3 3", ERR], { stdin: "3" }),
      S("input", 20, "\"15\" matnini butun songa aylantiradigan to'g'ri kod qaysi?", "", ['int("15")', 'str("15")', '"15" + 0', 'number("15")'], { check: "skip" }),
      S("int / float / str", 20, "Ekranga nima chiqadi?", 'print(int("25") + 5)', ["30", "255", "25 5", ERR]),
      S("int / float / str", 20, "Ekranga nima chiqadi?", 'print("25" + "5")', ["255", "30", "25 5", ERR]),
      S("int / float / str", 20, "Ekranga nima chiqadi?", "print(int(7.8))", ["7", "8", "7.8", ERR]),
      S("int / float / str", 20, "Ekranga nima chiqadi?", "print(float(4))", ["4.0", "4", "4.00", ERR]),
      S("int / float / str", 20, "Ekranga nima chiqadi?", "print(type(10))", ["<class 'int'>", "<class 'float'>", "<class 'str'>", "10"]),
      S("int / float / str", 20, "Ekranga nima chiqadi?", 'print(type("10"))', ["<class 'str'>", "<class 'int'>", "<class 'float'>", "10"]),
      S("int / float / str", 20, "Ekranga nima chiqadi?", "print(type(2.5))", ["<class 'float'>", "<class 'int'>", "<class 'str'>", "2.5"]),
      S("int / float / str", 20, "Ekranga nima chiqadi?", 'print("Ha" * 3)', ["HaHaHa", "Ha3", "Ha Ha Ha", ERR]),
      S("int / float / str", 20, "Ekranga nima chiqadi?", "print(str(5) + str(5))", ["55", "10", "5 5", ERR]),
      S("int / float / str", 20, "Ekranga nima chiqadi?", 'print(int("8") * 2)', ["16", "88", "82", ERR]),
      S("int / float / str", 20, "Ekranga nima chiqadi?", "print(3 + 2.0)", ["5.0", "5", "32.0", ERR]),
      S("int / float / str", 30, "Ekranga nima chiqadi?", 'print(int("3") + float("1.5"))', ["4.5", "4", "31.5", ERR]),
      S("operatorlar", 30, "Ekranga nima chiqadi?", "print(15 - 4 * 2)", ["7", "22", "30", "11"]),
      S("operatorlar", 20, "Ekranga nima chiqadi?", "print(20 // 6)", ["3", "3.33", "2", "4"]),
      S("operatorlar", 20, "Ekranga nima chiqadi?", "print(20 % 6)", ["2", "3", "0", "4"]),
      S("operatorlar", 20, "Ekranga nima chiqadi?", "print(3 ** 2)", ["9", "6", "5", "8"]),
      S("operatorlar", 20, "Ekranga nima chiqadi?", "print(2 ** 4)", ["16", "8", "6", "24"]),
      S("operatorlar", 20, "Ekranga nima chiqadi?", "print(9 / 2)", ["4.5", "4", "4.0", "5"]),
      S("operatorlar", 20, "Ekranga nima chiqadi?", "print(8 / 2)", ["4.0", "4", "4.00", "8/2"]),
      S("operatorlar", 20, "Ekranga nima chiqadi?", "print((2 + 3) * 4)", ["20", "14", "24", "9"]),
      S("operatorlar", 20, "Ekranga nima chiqadi?", "print(10 % 2)", ["0", "5", "2", "1"]),
      S("operatorlar", 20, "Ekranga nima chiqadi?", "x = 10\nx = x + 5\nprint(x)", ["15", "10", "5", "105"]),
      S("operatorlar", 20, "Ekranga nima chiqadi?", "x = 4\nx *= 3\nprint(x)", ["12", "7", "43", "4"]),
      S("operatorlar", 30, "Ekranga nima chiqadi?", "x = 7\nx -= 2\nx += 10\nprint(x)", ["15", "5", "19", "17"]),
      S("operatorlar", 30, "Ekranga nima chiqadi?", "a = 5\nb = 2\nprint(a // b, a % b)", ["2 1", "2.5 1", "2 0", "1 2"]),
    ],
  },

  // ===================================================================
  {
    id: "t2",
    title: "2-test · Shartlar",
    subtitle: "if · elif · else · juft-toq · taqqoslash",
    questions: [
      S("if / else", 20, "Ekranga nima chiqadi?", 'x = 8\nif x > 5:\n    print("Katta")\nelse:\n    print("Kichik")', ["Katta", "Kichik", "8", ERR]),
      S("if / else", 20, "Ekranga nima chiqadi?", 'x = 3\nif x > 5:\n    print("Katta")\nelse:\n    print("Kichik")', ["Kichik", "Katta", "3", ERR]),
      S("juft / toq", 30, "Ekranga nima chiqadi?", 'a = 6\nif a % 2 == 0:\n    print("Juft")\nelse:\n    print("Toq")', ["Juft", "Toq", "0", ERR]),
      S("juft / toq", 30, "Ekranga nima chiqadi?", 'a = 9\nif a % 2 == 0:\n    print("Juft")\nelse:\n    print("Toq")', ["Toq", "Juft", "1", ERR]),
      S("juft / toq", 20, "n soni JUFT ekanini qaysi shart tekshiradi?", "", ["n % 2 == 0", "n / 2 == 0", "n % 2 == 1", "n // 2 == 1"], { check: "skip" }),
      S("juft / toq", 30, "Ekranga nima chiqadi?", 'n = 14\nif n % 2 == 0 and n > 10:\n    print("Ha")\nelse:\n    print("Yo\'q")', ["Ha", "Yo'q", "14", ERR]),
      S("juft / toq", 40, "Ekranga nima chiqadi?", 'a = 7\nb = 4\nif a % 2 == 0 and b % 2 == 0:\n    print("Ikkalasi juft")\nelif a % 2 == 0 or b % 2 == 0:\n    print("Bittasi juft")\nelse:\n    print("Ikkalasi toq")', ["Bittasi juft", "Ikkalasi juft", "Ikkalasi toq", ERR]),
      S("juft / toq", 30, "Ekranga nima chiqadi?", 'n = 25\nif n % 5 == 0:\n    print("5 ga bo\'linadi")\nelse:\n    print("Bo\'linmaydi")', ["5 ga bo'linadi", "Bo'linmaydi", "5", ERR]),
      S("taqqoslash", 20, "Ekranga nima chiqadi?", "print(10 > 3)", ["True", "False", "10", ERR]),
      S("taqqoslash", 20, "Ekranga nima chiqadi?", "print(3 < 1)", ["False", "True", "3", ERR]),
      S("taqqoslash", 20, "Ekranga nima chiqadi?", "print(7 != 7)", ["False", "True", "7", ERR]),
      S("taqqoslash", 20, "Ekranga nima chiqadi?", "print(4 >= 4)", ["True", "False", "4", ERR]),
      S("taqqoslash", 20, "Ekranga nima chiqadi?", "print(not True)", ["False", "True", "not True", ERR]),
      S("taqqoslash", 20, "Ikki qiymat TENGLIGINI tekshiradigan belgi qaysi?", "", ["==", "=", "!=", "=>"], { check: "skip" }),
      S("if / elif / else", 30, "Ekranga nima chiqadi?", 'x = 15\nif x > 10:\n    print("A")\nelif x > 5:\n    print("B")\nelse:\n    print("C")', ["A", "B", "C", "A B"]),
      S("if / elif / else", 30, "Ekranga nima chiqadi?", 'x = 7\nif x > 10:\n    print("A")\nelif x > 5:\n    print("B")\nelse:\n    print("C")', ["B", "A", "C", "Hech narsa"]),
      S("if / elif / else", 30, "Ekranga nima chiqadi?", 'x = 2\nif x > 10:\n    print("A")\nelif x > 5:\n    print("B")\nelse:\n    print("C")', ["C", "A", "B", "Hech narsa"]),
      S("if / elif / else", 40, "Ekranga nima chiqadi?", "ball = 75\nif ball >= 86:\n    print(5)\nelif ball >= 71:\n    print(4)\nelif ball >= 56:\n    print(3)\nelse:\n    print(2)", ["4", "5", "3", "2"]),
      S("if / elif / else", 40, "Ekranga nima chiqadi?", "ball = 90\nif ball >= 86:\n    print(5)\nelif ball >= 71:\n    print(4)\nelif ball >= 56:\n    print(3)\nelse:\n    print(2)", ["5", "4", "3", "2"]),
      S("if / elif / else", 30, "Ekranga nima chiqadi?", 'son = 12\nif son > 0:\n    print("Musbat")\nelif son < 0:\n    print("Manfiy")\nelse:\n    print("Nol")', ["Musbat", "Manfiy", "Nol", "12"]),
      S("if / elif / else", 30, "Ekranga nima chiqadi?", 'son = 0\nif son > 0:\n    print("Musbat")\nelif son < 0:\n    print("Manfiy")\nelse:\n    print("Nol")', ["Nol", "Musbat", "Manfiy", "0"]),
      S("if / elif / else", 30, "Ekranga nima chiqadi?", 'son = -4\nif son > 0:\n    print("Musbat")\nelif son < 0:\n    print("Manfiy")\nelse:\n    print("Nol")', ["Manfiy", "Musbat", "Nol", "-4"]),
      S("if / elif / else", 30, "Ekranga nima chiqadi?", 'yosh = 12\nif yosh >= 18:\n    print("Katta")\nelif yosh >= 7:\n    print("O\'quvchi")\nelse:\n    print("Bog\'cha")', ["O'quvchi", "Katta", "Bog'cha", "12"]),
      S("and / or", 30, "Ekranga nima chiqadi?", 'a = 5\nb = 10\nif a > 3 and b > 5:\n    print("Ha")\nelse:\n    print("Yo\'q")', ["Ha", "Yo'q", "True", ERR]),
      S("and / or", 30, "Ekranga nima chiqadi?", 'a = 5\nb = 2\nif a > 3 and b > 5:\n    print("Ha")\nelse:\n    print("Yo\'q")', ["Yo'q", "Ha", "False", ERR]),
      S("and / or", 30, "Ekranga nima chiqadi?", 'a = 1\nb = 10\nif a > 3 or b > 5:\n    print("Ha")\nelse:\n    print("Yo\'q")', ["Ha", "Yo'q", "True", ERR]),
      S("if / else", 30, "Ekranga nima chiqadi?", 'x = 10\nif x > 5:\n    print("A")\nif x > 8:\n    print("B")', ["A va B (ikki qatorda)", "Faqat A", "Faqat B", "Hech narsa"], { check: "A\nB" }),
      S("if / else", 30, "Ekranga nima chiqadi?", 'x = 0\nif x:\n    print("Bor")\nelse:\n    print("Yo\'q")', ["Yo'q", "Bor", "0", ERR]),
      S("if / else", 20, "Qaysi qatorda XATO bor?", "", ["if x > 5", "if x > 5:", "elif x > 2:", "else:"], { check: "skip" }),
      S("if / else", 20, "\"Aks holda\" ma'nosini beradigan so'z qaysi?", "", ["else", "elif", "if", "then"], { check: "skip" }),
    ],
  },

  // ===================================================================
  {
    id: "t3",
    title: "3-test · Ro'yxatlar",
    subtitle: "index · list · append · insert · pop · sort",
    questions: [
      S("index", 20, "Ekranga nima chiqadi?", 's = "Python"\nprint(s[0])', ["P", "y", "n", "Python"]),
      S("index", 20, "Ekranga nima chiqadi?", 's = "Python"\nprint(s[-1])', ["n", "P", "o", ERR]),
      S("index", 20, "Ekranga nima chiqadi?", 's = "Salom"\nprint(s[2])', ["l", "a", "o", "S"]),
      S("index", 30, "Ekranga nima chiqadi?", 's = "Ilmhub"\nprint(s[-2])', ["u", "b", "h", "l"]),
      S("index", 30, "Ekranga nima chiqadi?", 's = "Dastur"\nprint(s[0:3])', ["Das", "Dast", "ast", "Da"]),
      S("index", 20, "Ekranga nima chiqadi?", 'print(len("Kitob"))', ["5", "4", "6", "Kitob"]),
      S("list", 20, "Ekranga nima chiqadi?", "a = [10, 20, 30, 40]\nprint(a[1])", ["20", "10", "30", "40"]),
      S("list", 20, "Ekranga nima chiqadi?", "a = [10, 20, 30, 40]\nprint(a[-1])", ["40", "10", "30", ERR]),
      S("list", 20, "Ekranga nima chiqadi?", 'mevalar = ["olma", "nok", "uzum"]\nprint(mevalar[2])', ["uzum", "nok", "olma", ERR]),
      S("list", 20, "Ekranga nima chiqadi?", "print(len([5, 10, 15, 20]))", ["4", "20", "50", "3"]),
      S("list", 30, "Ekranga nima chiqadi?", "a = [1, 2, 3]\nprint(a[3])", ["IndexError xatosi", "3", "None", "[1, 2, 3]"]),
      S("list", 30, "Ekranga nima chiqadi?", "a = [1, 2, 3]\na[0] = 10\nprint(a)", ["[10, 2, 3]", "[1, 2, 3, 10]", "[10, 1, 2, 3]", ERR]),
      S("list", 30, "Ekranga nima chiqadi?", "a = [3, 6, 9]\nprint(a[0] + a[2])", ["12", "9", "15", "39"]),
      S("list", 40, "Ekranga nima chiqadi?", "a = [1, 2, 3, 4, 5, 6]\nprint(a[1:4])", ["[2, 3, 4]", "[1, 2, 3, 4]", "[2, 3, 4, 5]", "[1, 2, 3]"]),
      S("list", 30, "Ekranga nima chiqadi?", 'a = [2, 5, 8, 11]\nif a[2] % 2 == 0:\n    print("Juft")\nelse:\n    print("Toq")', ["Juft", "Toq", "8", ERR]),
      S("append", 30, "Ekranga nima chiqadi?", "a = [3, 1, 2]\na.append(5)\nprint(a)", ["[3, 1, 2, 5]", "[5, 3, 1, 2]", "[1, 2, 3, 5]", "[3, 5, 1, 2]"]),
      S("append", 30, "Ekranga nima chiqadi?", 'a = []\na.append("olma")\na.append("nok")\nprint(len(a))', ["2", "0", "1", "7"]),
      S("append", 20, "Ro'yxat OXIRIGA element qo'shadigan metod qaysi?", "", ["append()", "pop()", "sort()", "len()"], { check: "skip" }),
      S("insert", 30, "Ekranga nima chiqadi?", "a = [1, 2, 3]\na.insert(0, 9)\nprint(a)", ["[9, 1, 2, 3]", "[1, 2, 3, 9]", "[1, 9, 2, 3]", "[9, 2, 3]"]),
      S("insert", 40, "Ekranga nima chiqadi?", 'a = ["a", "b", "c"]\na.insert(1, "x")\nprint(a)', ["['a', 'x', 'b', 'c']", "['x', 'a', 'b', 'c']", "['a', 'b', 'x', 'c']", "['a', 'x', 'c']"]),
      S("pop", 30, "Ekranga nima chiqadi?", "a = [4, 7, 9]\na.pop()\nprint(a)", ["[4, 7]", "[7, 9]", "[4, 9]", "[4, 7, 9]"]),
      S("pop", 30, "Ekranga nima chiqadi?", "a = [4, 7, 9]\nx = a.pop(0)\nprint(x)", ["4", "9", "7", "[7, 9]"]),
      S("pop", 30, "Ekranga nima chiqadi?", "a = [4, 7, 9]\na.pop(1)\nprint(a)", ["[4, 9]", "[4, 7]", "[7, 9]", "[4, 1, 9]"]),
      S("pop", 20, "Ro'yxatdagi OXIRGI elementni o'chiradigan metod qaysi?", "", ["pop()", "append()", "sort()", "insert()"], { check: "skip" }),
      S("pop", 40, "Ekranga nima chiqadi?", "a = [2, 4, 6]\na.append(8)\na.pop(0)\nprint(a)", ["[4, 6, 8]", "[2, 4, 6]", "[2, 4, 6, 8]", "[8, 4, 6]"]),
      S("pop", 40, "Ekranga nima chiqadi?", "a = [10, 20, 30]\na.pop()\na.append(5)\nprint(a)", ["[10, 20, 5]", "[10, 20, 30, 5]", "[5, 10, 20]", "[20, 30, 5]"]),
      S("sort", 30, "Ekranga nima chiqadi?", "a = [5, 2, 8, 1]\na.sort()\nprint(a)", ["[1, 2, 5, 8]", "[8, 5, 2, 1]", "[5, 2, 8, 1]", "[1, 5, 2, 8]"]),
      S("sort", 30, "Ekranga nima chiqadi?", "a = [5, 2, 8, 1]\na.sort(reverse=True)\nprint(a)", ["[8, 5, 2, 1]", "[1, 2, 5, 8]", "[1, 8, 2, 5]", "[5, 2, 8, 1]"]),
      S("sort", 30, "Ekranga nima chiqadi?", "sonlar = [7, 3, 9, 1]\nsonlar.sort()\nprint(sonlar[0])", ["1", "7", "9", "3"]),
      S("sort", 30, "Ekranga nima chiqadi?", "sonlar = [7, 3, 9, 1]\nsonlar.sort()\nprint(sonlar[-1])", ["9", "1", "7", "3"]),
    ],
  },
];

// To'g'ri javob = birinchi variant; har bir savolga id beriladi
for (const t of TESTS) {
  t.questions.forEach((q, i) => {
    q.id = `${t.id}-${String(i + 1).padStart(2, "0")}`;
    q.answer = q.options[0];
  });
}

module.exports = TESTS;
