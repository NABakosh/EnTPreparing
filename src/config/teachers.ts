import type { Locale } from "./site";

/**
 * Резюме преподавателей для главной и страниц /teachers/[slug].
 * Тексты присланы заказчиком (Омарова и Бекбова — на русском, Кокчакпаева — на казахском);
 * переводы на остальные языки сделаны по ним. Все три резюме приведены к одной структуре:
 * вступление (2 абзаца) → направления обучения → подход → цель → девиз из трёх слов,
 * чтобы карточки и страницы не отличались резко по объёму. Фото — public/teachers/<slug>.jpg (3:4).
 */
export type TeacherBlock = { type: "p"; text: string } | { type: "list"; items: string[]; ordered?: boolean } | { type: "quote"; text: string };
export type TeacherSection = { title: string; blocks: TeacherBlock[] };
export type TeacherText = {
  /** ФИО */
  title: string;
  role: string;
  intro: string[];
  sections: TeacherSection[];
  /** девиз — подпись от руки на карточке и в конце резюме */
  motto: string;
};
export type Teacher = { slug: string; photo: string; text: Record<Locale, TeacherText> };

const p = (text: string): TeacherBlock => ({ type: "p", text });
const ul = (...items: string[]): TeacherBlock => ({ type: "list", items });

export const TEACHERS: Teacher[] = [
  {
    slug: "omarova",
    photo: "/teachers/omarova.jpg",
    text: {
      ru: {
        title: "Омарова Гауһар Асылбекқызы",
        role: "Ментор по информатике · Подготовка к ЕНТ",
        intro: [
          "Преподаватель информатики, помогающий ученикам уверенно освоить предмет, разобраться в сложных темах и эффективно подготовиться к ЕНТ.",
          "Для меня важно не просто научить решать тесты, а сформировать системное понимание информатики, развить логическое и алгоритмическое мышление и помочь каждому ученику раскрыть свой потенциал.",
        ],
        sections: [
          {
            title: "Направления обучения",
            blocks: [
              ul(
                "Подготовка к ЕНТ по информатике",
                "Разбор сложных и нестандартных задач",
                "Системы счисления и логика",
                "Алгоритмы и программирование",
                "Информационные процессы и кодирование",
                "Компьютерные сети и IP-адресация",
                "Практика тестовых заданий и анализ ошибок",
              ),
            ],
          },
          {
            title: "Мой подход",
            blocks: [
              p("Я верю, что информатика становится понятной, когда сложное объясняется простым языком."),
              p("Поэтому на занятиях мы не просто запоминаем формулы и правила, а разбираемся в принципах решения задач, учимся мыслить логически и самостоятельно находить правильные ответы."),
            ],
          },
          {
            title: "Моя цель",
            blocks: [p("Помочь каждому ученику не бояться сложных задач, поверить в свои силы и прийти к желаемому результату на ЕНТ.")],
          },
        ],
        motto: "Понимание. Практика. Результат.",
      },
      kk: {
        title: "Омарова Гауһар Асылбекқызы",
        role: "Информатика бойынша тәлімгер · ҰБТ-ға дайындық",
        intro: [
          "Оқушыларға пәнді сенімді меңгеруге, күрделі тақырыптарды түсінуге және ҰБТ-ға тиімді дайындалуға көмектесетін информатика мұғалімі.",
          "Мен үшін тек тест шешуге үйрету емес, информатиканы жүйелі түсінуді қалыптастыру, логикалық және алгоритмдік ойлауды дамыту және әр оқушыға өз әлеуетін ашуға көмектесу маңызды.",
        ],
        sections: [
          {
            title: "Оқыту бағыттары",
            blocks: [
              ul(
                "Информатика пәнінен ҰБТ-ға дайындық",
                "Күрделі және стандартты емес есептерді талдау",
                "Санау жүйелері және логика",
                "Алгоритмдер және бағдарламалау",
                "Ақпараттық процестер және кодтау",
                "Компьютерлік желілер және IP-адрестеу",
                "Тест тапсырмаларымен жаттығу және қателерді талдау",
              ),
            ],
          },
          {
            title: "Менің тәсілім",
            blocks: [
              p("Күрделі нәрсе қарапайым тілмен түсіндірілгенде информатика түсінікті бола түседі деп сенемін."),
              p("Сондықтан сабақта формулалар мен ережелерді жаттап қана қоймаймыз, есеп шығару қағидаларын түсінеміз, логикалық ойлауды және дұрыс жауапты өз бетімізше табуды үйренеміз."),
            ],
          },
          {
            title: "Менің мақсатым",
            blocks: [p("Әр оқушыға күрделі есептерден қорықпауға, өз күшіне сенуге және ҰБТ-да қалаған нәтижесіне жетуге көмектесу.")],
          },
        ],
        motto: "Түсіну. Жаттығу. Нәтиже.",
      },
      en: {
        title: "Omarova Gaukhar Asylbekkyzy",
        role: "Computer Science mentor · UNT preparation",
        intro: [
          "A computer science teacher who helps students master the subject with confidence, make sense of difficult topics, and prepare for the UNT effectively.",
          "For me it matters not just to teach how to solve tests, but to build a systematic understanding of computer science, develop logical and algorithmic thinking, and help every student unlock their potential.",
        ],
        sections: [
          {
            title: "Areas of teaching",
            blocks: [
              ul(
                "UNT preparation in Computer Science",
                "Difficult and non-standard problems",
                "Number systems and logic",
                "Algorithms and programming",
                "Information processes and encoding",
                "Computer networks and IP addressing",
                "Practice tests and error analysis",
              ),
            ],
          },
          {
            title: "My approach",
            blocks: [
              p("I believe computer science becomes clear when complex things are explained in simple language."),
              p("So in class we don't just memorize formulas and rules: we understand the principles behind solving problems, learn to think logically, and find the right answers on our own."),
            ],
          },
          {
            title: "My goal",
            blocks: [p("To help every student stop fearing hard problems, believe in themselves, and reach the result they want on the UNT.")],
          },
        ],
        motto: "Understanding. Practice. Results.",
      },
    },
  },
  {
    slug: "kokchakpaeva",
    photo: "/teachers/kokchakpaeva.jpg",
    text: {
      kk: {
        title: "Кокчакпаева Нургуль Корганбековна",
        role: "Информатика және математика мұғалімі · ҰБТ-ға дайындық",
        intro: [
          "Оқушыларды ҰБТ-ға дайындайтын және оқытуда заманауи цифрлық технологияларды тиімді қолданатын информатика және математика мұғалімі.",
          "Жұмысымда оқушылардың логикалық ойлауын, ақпараттық сауаттылығын және өздігінен білім алу қабілеттерін дамытып, болашақ мамандығын дұрыс таңдауына бағыт-бағдар беремін.",
        ],
        sections: [
          {
            title: "Оқыту бағыттары",
            blocks: [
              ul(
                "Информатика және математика пәндерінен ҰБТ-ға дайындық",
                "Информатика мен математиканы тереңдетіп оқу",
                "Логикалық, сыни және алгоритмдік ойлауды дамыту",
                "Цифрлық технологиялар мен интерактивті әдістер",
                "Тест нәтижелерін талдау және білімдегі олқылықтарды анықтау",
                "Оқушының жеке деңгейіне сәйкес дайындық",
                "Тест тапсырмаларын жылдам әрі дұрыс орындау",
              ),
            ],
          },
          {
            title: "Менің тәсілім",
            blocks: [
              p("Әр оқушыны оның білім деңгейі мен жеке мүмкіндіктерін ескере отырып дайындаймын. Тест нәтижелерін үнемі талдап, олқылықтарды тауып, оларды жоямыз: осылайша дайындық жүйелі, ал білім берік болады."),
              p("Әр оқушының жетістігі – ұстаз еңбегінің нәтижесі. Сондықтан білім беріп қана қоймай, әр шәкірттің өз мүмкіндігіне сенуіне жол ашамын, ал сабақта ENT Preparing платформасын, интерактивті әдістер мен жасанды интеллект құралдарын қолданамын."),
            ],
          },
          {
            title: "Менің мақсатым",
            blocks: [p("Әр оқушыға ҰБТ-дан жоғары нәтиже көрсетуге, таңдаған жоғары оқу орнына түсуге және болашақта бәсекеге қабілетті маман болуға көмектесу.")],
          },
        ],
        motto: "Сапалы білім. Жоғары нәтиже. Жарқын болашақ.",
      },
      ru: {
        title: "Кокчакпаева Нургуль Корганбековна",
        role: "Преподаватель информатики и математики · Подготовка к ЕНТ",
        intro: [
          "Преподаватель информатики и математики, который готовит учащихся к ЕНТ и эффективно использует в обучении современные цифровые технологии.",
          "В своей работе я развиваю у учеников логическое мышление, информационную грамотность и умение учиться самостоятельно, а также помогаю им правильно выбрать будущую профессию.",
        ],
        sections: [
          {
            title: "Направления обучения",
            blocks: [
              ul(
                "Подготовка к ЕНТ по информатике и математике",
                "Углублённое изучение информатики и математики",
                "Развитие логического, критического и алгоритмического мышления",
                "Цифровые технологии и интерактивные методы",
                "Анализ результатов тестов и поиск пробелов в знаниях",
                "Подготовка с учётом уровня каждого ученика",
                "Быстрое и правильное выполнение тестовых заданий",
              ),
            ],
          },
          {
            title: "Мой подход",
            blocks: [
              p("Каждого ученика я готовлю с учётом его уровня знаний и индивидуальных возможностей. Мы регулярно анализируем результаты тестов, находим пробелы и закрываем их: так подготовка становится системной, а знания прочными."),
              p("Успех каждого ученика – результат труда учителя. Поэтому я не только даю знания, но и помогаю каждому поверить в свои возможности, а на занятиях использую платформу ENT Preparing, интерактивные методы и инструменты искусственного интеллекта."),
            ],
          },
          {
            title: "Моя цель",
            blocks: [p("Помочь каждому ученику показать высокий результат на ЕНТ, поступить в выбранный вуз и в будущем стать конкурентоспособным специалистом.")],
          },
        ],
        motto: "Качественные знания. Высокий результат. Светлое будущее.",
      },
      en: {
        title: "Kokchakpayeva Nurgul Korganbekovna",
        role: "Computer Science and Mathematics teacher · UNT preparation",
        intro: [
          "A computer science and mathematics teacher who prepares students for the UNT and makes effective use of modern digital technology in teaching.",
          "In my work I develop students' logical thinking, information literacy, and ability to learn independently, and help them choose the right future profession.",
        ],
        sections: [
          {
            title: "Areas of teaching",
            blocks: [
              ul(
                "UNT preparation in Computer Science and Mathematics",
                "In-depth study of computer science and mathematics",
                "Logical, critical, and algorithmic thinking",
                "Digital technologies and interactive methods",
                "Test result analysis and finding knowledge gaps",
                "Preparation matched to each student's level",
                "Solving test tasks quickly and correctly",
              ),
            ],
          },
          {
            title: "My approach",
            blocks: [
              p("I prepare every student according to their level of knowledge and individual abilities. We regularly analyze test results, find the gaps, and close them, so preparation becomes systematic and knowledge becomes solid."),
              p("Every student's success is the result of the teacher's work. So I don't just give knowledge: I help each student believe in their own abilities, and in class I use the ENT Preparing platform, interactive methods, and artificial intelligence tools."),
            ],
          },
          {
            title: "My goal",
            blocks: [p("To help every student achieve a high UNT score, get into the university of their choice, and grow into a competitive professional.")],
          },
        ],
        motto: "Quality knowledge. High results. A bright future.",
      },
    },
  },
  {
    slug: "bekbova",
    photo: "/teachers/bekbova.jpg",
    text: {
      ru: {
        title: "Бекбова Жулдыз Дуйсенбаевна",
        role: "Преподаватель информатики · Подготовка к ЕНТ",
        intro: [
          "Преподаватель информатики, который помогает учащимся не только освоить школьную программу, но и получить прочные знания для успешной сдачи ЕНТ.",
          "В своей работе я уделяю особое внимание развитию логического мышления, формированию практических навыков и умению самостоятельно находить решения даже в самых сложных задачах.",
        ],
        sections: [
          {
            title: "Направления обучения",
            blocks: [
              ul(
                "Подготовка к ЕНТ по информатике",
                "Изучение основных разделов информатики",
                "Решение логических и практических задач",
                "Системы счисления и двоичная арифметика",
                "Алгоритмизация и программирование на Python",
                "Кодирование и обработка информации",
                "Компьютерные сети и основы информационной безопасности",
                "Решение тестов в формате ЕНТ и работа над ошибками",
              ),
            ],
          },
          {
            title: "Мой подход",
            blocks: [
              p("Я считаю, что качественное обучение начинается с понимания предмета. Поэтому на занятиях стараюсь объяснять даже самые сложные темы доступно и последовательно."),
              p("Каждая тема закрепляется практическими заданиями, разбором примеров и самостоятельной работой. Важно не просто запомнить материал, а научиться применять полученные знания на практике."),
            ],
          },
          {
            title: "Моя цель",
            blocks: [p("Помочь каждому ученику обрести уверенность в своих знаниях, преодолеть трудности в изучении информатики и достичь высоких результатов на ЕНТ.")],
          },
        ],
        motto: "Знания. Уверенность. Высокий результат.",
      },
      kk: {
        title: "Бекбова Жулдыз Дуйсенбаевна",
        role: "Информатика пәнінің мұғалімі · ҰБТ-ға дайындық",
        intro: [
          "Оқушыларға мектеп бағдарламасын меңгеруге ғана емес, ҰБТ-ны сәтті тапсыру үшін берік білім алуға көмектесетін информатика мұғалімі.",
          "Жұмысымда логикалық ойлауды дамытуға, практикалық дағдыларды қалыптастыруға және ең күрделі есептердің өзінде шешімді өз бетінше таба білуге ерекше көңіл бөлемін.",
        ],
        sections: [
          {
            title: "Оқыту бағыттары",
            blocks: [
              ul(
                "Информатика пәнінен ҰБТ-ға дайындық",
                "Информатиканың негізгі бөлімдерін оқу",
                "Логикалық және практикалық есептер шығару",
                "Санау жүйелері және екілік арифметика",
                "Алгоритмдеу және Python тілінде бағдарламалау",
                "Ақпаратты кодтау және өңдеу",
                "Компьютерлік желілер және ақпараттық қауіпсіздік негіздері",
                "ҰБТ форматындағы тесттерді шешу және қатемен жұмыс",
              ),
            ],
          },
          {
            title: "Менің тәсілім",
            blocks: [
              p("Сапалы оқыту пәнді түсінуден басталады деп есептеймін. Сондықтан сабақта ең күрделі тақырыптардың өзін түсінікті әрі жүйелі түсіндіруге тырысамын."),
              p("Әр тақырып практикалық тапсырмалармен, мысалдарды талдаумен және өзіндік жұмыспен бекітіледі. Материалды жаттап алу ғана емес, алған білімді іс жүзінде қолдана білу маңызды."),
            ],
          },
          {
            title: "Менің мақсатым",
            blocks: [p("Әр оқушыға өз біліміне сенімділік ұялатып, информатиканы оқудағы қиындықтарды жеңуге және ҰБТ-да жоғары нәтижеге жетуге көмектесу.")],
          },
        ],
        motto: "Білім. Сенімділік. Жоғары нәтиже.",
      },
      en: {
        title: "Bekbova Zhuldyz Duisenbayevna",
        role: "Computer Science teacher · UNT preparation",
        intro: [
          "A computer science teacher who helps students not only master the school curriculum but also build solid knowledge to pass the UNT successfully.",
          "In my work I pay special attention to developing logical thinking, building practical skills, and the ability to find solutions independently, even in the most difficult problems.",
        ],
        sections: [
          {
            title: "Areas of teaching",
            blocks: [
              ul(
                "UNT preparation in Computer Science",
                "Core topics of computer science",
                "Solving logic and practical problems",
                "Number systems and binary arithmetic",
                "Algorithms and programming in Python",
                "Encoding and processing information",
                "Computer networks and information security basics",
                "UNT-format practice tests and error analysis",
              ),
            ],
          },
          {
            title: "My approach",
            blocks: [
              p("I believe that good teaching starts with understanding the subject. That is why I try to explain even the hardest topics clearly and step by step."),
              p("Every topic is reinforced with practical tasks, worked examples, and independent work. What matters is not just memorizing the material but learning to apply it in practice."),
            ],
          },
          {
            title: "My goal",
            blocks: [p("To help every student gain confidence in their knowledge, overcome difficulties in learning computer science, and achieve high results on the UNT.")],
          },
        ],
        motto: "Knowledge. Confidence. High results.",
      },
    },
  },
];

export function findTeacher(slug: string): Teacher | undefined {
  return TEACHERS.find((t) => t.slug === slug);
}
