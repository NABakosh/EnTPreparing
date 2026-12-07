import type { Locale } from "./site";

/**
 * Резюме преподавателей для главной и страниц /teachers/[slug].
 * Тексты присланы заказчиком (Бекбова и Омарова — на русском, третье резюме — на казахском);
 * переводы на остальные языки сделаны по ним. Фото — public/teachers/<slug>.jpg (3:4).
 */
export type TeacherBlock = { type: "p"; text: string } | { type: "list"; items: string[]; ordered?: boolean } | { type: "quote"; text: string };
export type TeacherSection = { title: string; blocks: TeacherBlock[] };
export type TeacherText = {
  /** ФИО (или должность, пока ФИО не прислали) */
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
const ol = (...items: string[]): TeacherBlock => ({ type: "list", items, ordered: true });
const quote = (text: string): TeacherBlock => ({ type: "quote", text });

export const TEACHERS: Teacher[] = [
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
            title: "Основные направления обучения",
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
            title: "Мой подход к обучению",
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
            title: "Оқытудың негізгі бағыттары",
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
            title: "Оқытудағы ұстанымым",
            blocks: [
              p("Сапалы оқыту пәнді түсінуден басталады деп есептеймін. Сондықтан сабақта ең күрделі тақырыптардың өзін түсінікті әрі жүйелі түсіндіруге тырысамын."),
              p("Әр тақырып практикалық тапсырмалармен, мысалдарды талдаумен және өзіндік жұмыспен бекітіледі. Материалды жаттап алу ғана емес, алған білімді іс жүзінде қолдана білу маңызды."),
            ],
          },
          {
            title: "Мақсатым",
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
            title: "Main areas of teaching",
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
            title: "My approach to teaching",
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
  {
    // ФИО в резюме не указано — заголовок по предмету, пока заказчик не пришлёт имя (KNOWN-ISSUES.md)
    slug: "informatics-math",
    photo: "/teachers/informatics-math.jpg",
    text: {
      kk: {
        title: "Информатика және математика мұғалімі",
        role: "ENT Preparing – ҰБТ-ға дайындық білім беру платформасы",
        intro: [],
        sections: [
          {
            title: "Өзім туралы",
            blocks: [
              p("Мен – білім беру саласында заманауи технологияларды тиімді қолдануға, оқушылардың білім сапасын арттыруға және олардың болашақ мамандығын дұрыс таңдауына бағыт-бағдар беруге ұмтылатын педагогпін."),
              p("Негізгі бағытым – оқушыларды информатика және математика пәндері бойынша Ұлттық бірыңғай тестілеуге сапалы дайындау, олардың логикалық ойлауын, ақпараттық сауаттылығын және өздігінен білім алу қабілеттерін дамыту."),
            ],
          },
          {
            title: "Кәсіби мақсатым",
            blocks: [p("ENT Preparing цифрлық білім беру платформасы арқылы оқушылардың ҰБТ-ға дайындық деңгейін арттыру, сапалы әрі қолжетімді білім беру, әр оқушының жеке мүмкіндіктерін ескере отырып, жоғары нәтижеге жетуіне ықпал ету.")],
          },
          {
            title: "Негізгі міндеттерім",
            blocks: [
              ol(
                "Оқушыларды ҰБТ форматына сәйкес жүйелі дайындау.",
                "Информатика және математика пәндері бойынша білімдерін тереңдету.",
                "Заманауи цифрлық технологиялар мен интерактивті әдістерді тиімді пайдалану.",
                "Оқушылардың логикалық, сыни және алгоритмдік ойлау қабілеттерін дамыту.",
                "Тест нәтижелерін талдау арқылы білімдегі олқылықтарды анықтау.",
                "Әр оқушының жеке білім деңгейіне сәйкес дайындық жұмыстарын ұйымдастыру.",
                "Оқушылардың өзіне деген сенімділігін арттырып, жоғары балл жинауға ынталандыру.",
              ),
            ],
          },
          {
            title: "Күтілетін нәтижелер",
            blocks: [
              ul(
                "Оқушылардың ҰБТ-ға дайындық сапасы артады.",
                "Информатика және математика пәндерінен білім көрсеткіштері жақсарады.",
                "Тест тапсырмаларын жылдам әрі дұрыс орындау дағдылары қалыптасады.",
                "Оқушылардың логикалық және аналитикалық ойлау қабілеттері дамиды.",
                "Өздігінен білім алу және уақытты тиімді басқару дағдылары жетіледі.",
                "Оқушылардың жоғары балл жинап, таңдаған жоғары оқу орнына түсу мүмкіндігі артады.",
              ),
            ],
          },
          {
            title: "Педагогикалық ұстанымым",
            blocks: [quote("Әр оқушының жетістігі – ұстаз еңбегінің нәтижесі. Менің міндетім – білім беріп қана қоймай, әр шәкірттің өз мүмкіндігіне сенуіне және биік мақсаттарға жетуіне жол ашу.")],
          },
          {
            title: "Кәсіби даму бағытым",
            blocks: [p("Білім беру саласындағы инновациялық технологияларды, жасанды интеллект мүмкіндіктерін және цифрлық білім беру ресурстарын меңгеру арқылы оқыту сапасын жетілдіру. ENT Preparing платформасының білім беру мүмкіндіктерін дамытуға үлес қосу.")],
          },
          {
            title: "Менің миссиям",
            blocks: [p("Әрбір оқушыға сапалы білім алуға мүмкіндік жасап, олардың ҰБТ-дан жоғары нәтиже көрсетуіне, өз армандарына жетуіне және болашақта бәсекеге қабілетті маман болып қалыптасуына ықпал ету.")],
          },
        ],
        motto: "Сапалы білім – жоғары нәтиженің, ал жоғары нәтиже – жарқын болашақтың кепілі!",
      },
      ru: {
        title: "Преподаватель информатики и математики",
        role: "ENT Preparing – образовательная платформа подготовки к ЕНТ",
        intro: [],
        sections: [
          {
            title: "О себе",
            blocks: [
              p("Я – педагог, который стремится эффективно использовать современные технологии в образовании, повышать качество знаний учащихся и помогать им правильно выбрать будущую профессию."),
              p("Моё основное направление – качественная подготовка учащихся к Единому национальному тестированию по информатике и математике, развитие их логического мышления, информационной грамотности и способности к самообразованию."),
            ],
          },
          {
            title: "Профессиональная цель",
            blocks: [p("Повышать уровень подготовки учащихся к ЕНТ с помощью цифровой образовательной платформы ENT Preparing, давать качественное и доступное образование и, учитывая индивидуальные возможности каждого ученика, помогать ему достичь высокого результата.")],
          },
          {
            title: "Основные задачи",
            blocks: [
              ol(
                "Систематически готовить учащихся в соответствии с форматом ЕНТ.",
                "Углублять знания по информатике и математике.",
                "Эффективно использовать современные цифровые технологии и интерактивные методы.",
                "Развивать логическое, критическое и алгоритмическое мышление учащихся.",
                "Выявлять пробелы в знаниях с помощью анализа результатов тестов.",
                "Организовывать подготовку в соответствии с уровнем знаний каждого ученика.",
                "Повышать уверенность учащихся в себе и мотивировать их на высокие баллы.",
              ),
            ],
          },
          {
            title: "Ожидаемые результаты",
            blocks: [
              ul(
                "Повышается качество подготовки учащихся к ЕНТ.",
                "Улучшаются показатели знаний по информатике и математике.",
                "Формируются навыки быстрого и правильного выполнения тестовых заданий.",
                "Развивается логическое и аналитическое мышление учащихся.",
                "Совершенствуются навыки самообразования и управления временем.",
                "Растут шансы учащихся набрать высокий балл и поступить в выбранный вуз.",
              ),
            ],
          },
          {
            title: "Педагогическое кредо",
            blocks: [quote("Успех каждого ученика – результат труда учителя. Моя задача – не только дать знания, но и помочь каждому ученику поверить в свои возможности и открыть путь к высоким целям.")],
          },
          {
            title: "Профессиональное развитие",
            blocks: [p("Совершенствовать качество обучения, осваивая инновационные технологии в образовании, возможности искусственного интеллекта и цифровые образовательные ресурсы. Вносить вклад в развитие образовательных возможностей платформы ENT Preparing.")],
          },
          {
            title: "Моя миссия",
            blocks: [p("Дать каждому ученику возможность получить качественное образование, помочь ему показать высокий результат на ЕНТ, осуществить свою мечту и в будущем стать конкурентоспособным специалистом.")],
          },
        ],
        motto: "Качественное образование – залог высокого результата, а высокий результат – залог светлого будущего!",
      },
      en: {
        title: "Computer Science and Mathematics teacher",
        role: "ENT Preparing – a UNT preparation learning platform",
        intro: [],
        sections: [
          {
            title: "About me",
            blocks: [
              p("I am an educator who strives to use modern technology effectively in teaching, to improve the quality of students' knowledge, and to guide them in choosing the right future profession."),
              p("My main focus is thorough preparation of students for the Unified National Testing in computer science and mathematics, and developing their logical thinking, information literacy, and ability to learn independently."),
            ],
          },
          {
            title: "Professional goal",
            blocks: [p("To raise students' level of UNT preparation through the ENT Preparing digital learning platform, to provide high-quality and accessible education, and to help each student achieve high results by taking their individual abilities into account.")],
          },
          {
            title: "Key tasks",
            blocks: [
              ol(
                "Prepare students systematically in line with the UNT format.",
                "Deepen their knowledge of computer science and mathematics.",
                "Make effective use of modern digital technologies and interactive methods.",
                "Develop students' logical, critical, and algorithmic thinking.",
                "Identify knowledge gaps by analyzing test results.",
                "Organize preparation according to each student's individual level.",
                "Build students' self-confidence and motivate them to score high.",
              ),
            ],
          },
          {
            title: "Expected results",
            blocks: [
              ul(
                "Students prepare for the UNT more effectively.",
                "Performance in computer science and mathematics improves.",
                "Students learn to complete test tasks quickly and correctly.",
                "Logical and analytical thinking develops.",
                "Self-study and time-management skills grow stronger.",
                "Students have a better chance of scoring high and entering the university of their choice.",
              ),
            ],
          },
          {
            title: "Teaching philosophy",
            blocks: [quote("Every student's success is the result of the teacher's work. My task is not only to give knowledge, but to help every student believe in their abilities and open the way to high goals.")],
          },
          {
            title: "Professional development",
            blocks: [p("Improving the quality of teaching by mastering innovative educational technologies, artificial intelligence tools, and digital learning resources, and contributing to the development of the ENT Preparing platform.")],
          },
          {
            title: "My mission",
            blocks: [p("To give every student the opportunity to receive a quality education, help them achieve high UNT results, reach their dreams, and grow into competitive professionals.")],
          },
        ],
        motto: "Quality education is the key to high results, and high results are the key to a bright future!",
      },
    },
  },
  {
    slug: "omarova",
    photo: "/teachers/omarova.jpg",
    text: {
      ru: {
        title: "Омарова Гауһар Асылбекқызы",
        role: "Ментор по информатике · Подготовка к ЕНТ",
        intro: [
          "Преподаватель информатики, помогающий ученикам уверенно освоить предмет, разобраться в сложных темах и эффективно подготовиться к ЕНТ.",
          "Моя цель — не просто научить решать тесты, а сформировать системное понимание информатики, развить логическое и алгоритмическое мышление и помочь каждому ученику раскрыть свой потенциал.",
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
              p("Я верю, что информатика становится понятной, когда сложное объясняется простым языком. Поэтому на занятиях мы не просто запоминаем формулы и правила, а разбираемся в принципах решения задач, учимся мыслить логически и самостоятельно находить правильные ответы."),
              p("Моя задача — помочь ученику не бояться сложных задач, поверить в свои силы и прийти к желаемому результату на ЕНТ."),
            ],
          },
        ],
        motto: "Понимание. Практика. Результат.",
      },
      kk: {
        title: "Омарова Гауһар Асылбекқызы",
        role: "Информатика бойынша тәлімгер · ҰБТ-ға дайындық",
        intro: [
          "Оқушыларға пәнді сенімді меңгеруге, күрделі тақырыптарды түсінуге және ҰБТ-ға тиімді дайындалуға көмектесетін информатика мұғалімі.",
          "Менің мақсатым — тек тест шешуге үйрету емес, информатиканы жүйелі түсінуді қалыптастыру, логикалық және алгоритмдік ойлауды дамыту және әр оқушыға өз әлеуетін ашуға көмектесу.",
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
              p("Күрделі нәрсе қарапайым тілмен түсіндірілгенде информатика түсінікті бола түседі деп сенемін. Сондықтан сабақта формулалар мен ережелерді жаттап қана қоймаймыз, есеп шығару қағидаларын түсінеміз, логикалық ойлауды және дұрыс жауапты өз бетімізше табуды үйренеміз."),
              p("Менің міндетім — оқушының күрделі есептерден қорықпауына, өз күшіне сенуіне және ҰБТ-да қалаған нәтижесіне жетуіне көмектесу."),
            ],
          },
        ],
        motto: "Түсіну. Жаттығу. Нәтиже.",
      },
      en: {
        title: "Omarova Gaukhar Asylbekkyzy",
        role: "Computer Science mentor · UNT preparation",
        intro: [
          "A computer science teacher who helps students master the subject with confidence, make sense of difficult topics, and prepare for the UNT effectively.",
          "My goal is not just to teach how to solve tests, but to build a systematic understanding of computer science, develop logical and algorithmic thinking, and help every student unlock their potential.",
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
              p("I believe computer science becomes clear when complex things are explained in simple language. So in class we don't just memorize formulas and rules — we understand the principles behind solving problems, learn to think logically, and find the right answers on our own."),
              p("My job is to help students stop fearing hard problems, believe in themselves, and reach the result they want on the UNT."),
            ],
          },
        ],
        motto: "Understanding. Practice. Results.",
      },
    },
  },
];

export function findTeacher(slug: string): Teacher | undefined {
  return TEACHERS.find((t) => t.slug === slug);
}
