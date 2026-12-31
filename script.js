/* ============================================================================
   RUSUB — как добавить новый фильм

   Ничего в HTML/CSS трогать не нужно. Всё делается здесь, в двух местах:

   1) Файлы фильма кладутся в две папки рядом с index.html:

        rusub/
          index.html
          styles.css
          script.js
          posters/            ← сюда постер (.jpg/.png/.webp)
          subtitles/          ← сюда субтитры (.srt)

   2) В массив FILMS ниже добавляется ОДИН объект:

        {
          id:      "nazvanie-filma-2026",
          title:   "Название фильма",
          year:    2026,
          poster:  "posters/nazvanie-filma.jpg",
          srt:     "subtitles/nazvanie-filma.srt",
          authors: ["alice"]
        }

      - id — короткий уникальный идентификатор (лапслок, дефисы, обычно
        как имя файла без расширения). Нужен для автообновления рейтингов
        (см. README-ratings.md) — по нему сопоставляется фильм и его
        оценки. На вид карточки не влияет. Если фильм только один —
        можно сделать id как в poster; если несколько версий одного
        фильма (как два перевода "Scary Movie") — добавьте суффикс (-g/-r).
      - poster и srt — пути к файлам, которые вы положили в папки выше
        (можно называть файлы как угодно, главное чтобы путь совпадал).
      - authors — необязательное поле, список ключей из справочника
        PEOPLE ниже (кто перевёл/оформил, кинопоказ и т.д.). Можно
        указать несколько ключей, можно вообще не указывать.
      - year пока используется только для отображения на карточке,
        но уже готов для будущих фильтров по году.

      Цвет карточки и вариант рукописной стрелки подставляются
      автоматически — их не нужно прописывать вручную.

   НОВОЕ — необязательные поля:

     - type: "series" — если это сериал (по умолчанию считается фильмом).
       У сериала вместо srt указывается zip — но только на ОДИН сезон целиком
       (скачать сразу несколько сезонов одним архивом нельзя):
         { ...,
           type: "series",
           zip: "subtitles/nazvanie-serial-2s.zip",
           season: 2,
           episodesAvailable: 4,
           episodesTotal: 12 }
       season/episodesAvailable/episodesTotal — необязательные, показываются
       под годом как "2s · 4/12e" (сезон 2, добавлено 4 из 12 серий). Когда
       выложите все серии сезона — просто уравняйте episodesAvailable и
       episodesTotal (или уберите episodesAvailable), и подпись сама станет
       короче: "2s · 12e".
       У сериала карточка автоматически получает "стопку" из 2 слоёв сзади.

     - ratings: { imdb, letterboxd, rt, metacritic } — любые из четырёх,
       можно не указывать вообще или указать только часть:
         ratings: { imdb: 7.3, rt: 88 }
       Показываются в виде маленьких цветных меток под постером.

       АВТООБНОВЛЕНИЕ: imdb/rt/metacritic раз в сутки подтягиваются сами
       (см. README-ratings.md) прямо отсюда, из FILMS — отдельный список
       вести не нужно, id достаточно. То, что вы впишете здесь вручную,
       работает как запасной вариант, пока автообновление ещё не нашло
       оценку. letterboxd автоматика не трогает вообще — его вы всегда
       проставляете сюда сами.

     - ai: true — постер внизу, над кнопкой «скачать», появится метка
       «AI-assisted» (перевод делали с помощью ИИ). Работает и для
       фильмов, и для сериалов. Отдельное поле, не badge: badge
       остаётся для подписей вида «Director's cut» вверху карточки.

   3) Если появляется новый автор/кинопоказ, которого раньше не было —
      его нужно один раз завести в PEOPLE (см. ниже), а потом просто
      ссылаться на его ключ из authors у любого числа фильмов.
   ============================================================================ */

const PEOPLE = {
  alice: {
    label: "Dark Alice",
    href: "https://t.me/darkalicesubs"
  },

  chacun: {
    label: "Chacun son cinema",
    href: "https://t.me/chacun_son_cinema"
  },

  dark: {
    label: "DARK Subs",
    href: "https://t.me/NightCinemaClub"
  },

  genco: {
    label: "Genco",
    href: "https://t.me/genco_tm"
  },

  lebowski: {
    label: "Где тексты, Лебовски?",
    href: "https://t.me/lebowskiposts"
  },

  goodman: {
    label: "Goodman Subs",
    href: "https://t.me/g00dmansubs"
  },

  one: {
    label: "one inch tall",
    href: "https://t.me/oneinchtall2"
  },

  wastedTime: {
    label: "All the Wasted Time",
    href: "https://t.me/allthewastedtime"
  },

  ripley: {
    label: "Ripley_2092",
    href: "https://t.me/ripley2092subs"
  },

  chatAndalou: {
    label: "Un Chat Andalou",
    href: "https://t.me/chat_andalou"
  },

  focs: {
    label: "FOCS",
    href: "https://t.me/forFOCSsake"
  },

  coolStory: {
    label: "Cool Story Blog",
    href: "https://t.me/coolstorysub"
  },

  noBetter: {
    label: "no better",
    href: "https://t.me/anobetter"
  },

  summer: {
    label: "нелюбимое лето",
    href: "https://t.me/fsumm3r"
  },

  dungeons: {
    label: "Подземелья и болота",
    href: "https://t.me/dungeons_and_swamps"
  },

  naruhinka: {
    label: "naruhinka",
    href: "https://t.me/naruhinkaread"
  },

  notCloset: {
    label: "Субтитры не из шкафа",
    href: "https://t.me/notscandiscope"
  },

  homoSubiens: {
    label: "homo SUBiens",
    href: "https://t.me/homo_SUBiens"
  },

  serpentarium: {
    label: "serpentarium",
    href: "https://t.me/serpentarium_subs"
  },

  vital: {
    label: "Витальное кино",
    href: "https://t.me/vitalkino"
  },

  scandi: {
    label: "Сканди-шкаф",
    href: "https://t.me/scandiscope_true"
  },

  kleinzeit: {
    label: "Kleinzeit Rus Sub",
    href: "https://t.me/kleinzeitrussub"
  },

  subbedAf: {
    label: "Subbed AF",
    href: "https://t.me/SubbedAsFck"
  },

  no_74: {
    label: "@no_74",
    href: "https://t.me/no_74"
  },

  lazyCats: {
    label: "LazyCats"
  },

  deeffest: {
    label: "deeffest"
  },

  tuffetu: {
    label: "TuffeTu"
  },

  jwrlbex: {
    label: "jwrlbex",
    href: "https://t.me/jwrlbexxeblrwj"
  },

  blindSubs: {
    label: "BlindSubs",
    href: "https://t.me/blindsubtitles"
  },

  bazhenov: {
    label: "Роман Баженов"
  },

  tenshi: {
    label: "оптика и тирамису",
    href: "https://t.me/tenshiglasses"
  },

  AndreiStalker: {
    label: "Andrei Stalker"
  },

  kirgitara: {
    label: "kirgitara"
  },

  rainbow_world: {
    label: "Rainbow World"
  },

  serge_shepeleff: {
    label: "Serge Shepeleff"
  },

  novoid13: {
    label: "novoid13"
  },

  ded_sto_let: {
    label: "дед_сто_лет"
  },

  andrulek: {
    label: "Andrulek's World",
    href: "https://t.me/kenshirothethird"
  },

  olya22222: {
    label: "Olya22222"
  },

  eduzinho12: {
    label: "eduzinho12"
  },

  subcon5: {
    label: "SubCon5"
  },

  directorCard: {
    label: "Director's Card",
    href: "https://t.me/thedirectorscut"
  },

  physkids: {
    label: "PhysKids"
  },

  nteam: {
    label: "N-Team"
  },

  kornickolay: {
    label: "kornickolay"
  },

  playball: {
    label: "Playball"
  },

  darkSquall: {
    label: "DarkSquall"
  },

  rusubmaker: {
    label: "rusubmaker"
  },

  madnessmethod: {
    label: "There's method in my madness.",
    href: "https://t.me/madnessmethod"
  },

  Aldr22111: {
    label: "Aldr22111"
  },

  CoopGames: {
    label: "Coop Games",
    href: "https://t.me/coopgamez"
  },

  dulov: {
    label: "Дмитрий Дулов"
  },

  chuban: {
    label: "Николай Чубан"
  },

  honami: {
    label: "Honami"
  },

  oakislandtk: {
    label: "oakislandtk"
  },

  afterAll: {
    label: "Титры после всех",
    href: "https://t.me/Creditsafterall"
  },

  rebelProject: {
    label: "RebelProject"
  },

  stirlooo: {
    label: "stirlooo"
  },

  jaskier: {
    label: "Jaskier"
  },

  johnikmnemonic: {
    label: "johnikmnemonic"
  },

  fadeev: {
    label: "Владимир Фадеев"
  },

  den107miller: {
    label: "Дэн 107miller"
  },

  hdrezka: {
    label: "HDrezka"
  },

  lostfilm: {
    label: "LostFilm"
  },

  epoha: {
    label: "Эпоха без кино"
  },

  blayton: {
    label: "Blayton"
  },

  samRaven: {
    label: "Sam Raven",
    href: "https://t.me/SRrussub"
  },

  kozlov: {
    label: "Игорь Козлов"
  },

  coffeeTranslate: {
    label: "Coffee Translate"
  },

  mysteryWorld: {
    label: "Mystery World Team",
    href: "https://t.me/+AprekYQ8rBU1ODAy"
  },

  yatsuk: {
    label: "Катерина Яцук"
  },

  zhumasheva: {
    label: "Молдир Жумашева"
  },

  platonova: {
    label: "Анастасия Платонова"
  },

  simenyura: {
    label: "Эльвира Сименюра"
  },

  lidia: {
    label: "Лидия Д."
  },

  ivanitskaya: {
    label: "Анна Иваницкая"
  },

  kirill_ivanov: {
    label: "Kirill Ivanov"
  },

  notabenoid: {
    label: "Нотабеноид"
  },

  noyellow: {
    label: "noyellow"
  },

  wys_subs: {
    label: "SUBmergency",
    href: "https://t.me/wys_subs_9"
  },

  gordeychuk: {
    label: "Денис Гордейчук"
  },

  tsekhmeystruk: {
    label: "Елена Цехмейструк"
  },

  konovalov: {
    label: "Михаил Коновалов"
  },

  skarzhenovskaya: {
    label: "Татьяна Скарженовская"
  },

  ivankov: {
    label: "Вадим Иванков"
  },

  marina_rich: {
    label: "Марина Рич"
  },

  irina_parsons: {
    label: "Ирина Парсонс"
  },

  paravyan: {
    label: "Анна Паравян"
  },

  verma: {
    label: "Екатерина Верма"
  },

  evo: {
    label: "Юлия Эво"
  },

  chudnovskaya: {
    label: "Екатерина Чудновская"
  },

  smirnova: {
    label: "Яна Смирнова"
  },

  rusub: {
    label: "rusub",
    href: "https://t.me/russubs"
  },

  cherpnin: {
    label: "Михаил Черпнин"
  },

  rakitina: {
    label: "Марина Ракитина"
  },

  deletedmovies: {
    label: "deletedmovies"
  },

  hbo: {
    label: "HBO"
  },

  onetenthmm: {
    label: "Onetenthmm"
  },

  cjkmdtqu: {
    label: "cjkmdtqu"
  },

  muzoboz: {
    label: "Muzoboz"
  },

  expressionist: {
    label: "eXpressionist"
  },

  kovalenko: {
    label: "Юлия Коваленко"
  },

  sonnyb: {
    label: "SonnyB"
  },

  boris: {
    label: "BORIS"
  },

  inTheMoodForHehe: {
    label: "in the mood for hehe",
    href: "https://t.me/fornthg"
  },

};

const FILMS = [

  {
    id: "theater-camp-2023",
    title: "Theater Camp",
    titleRu: "Театральный лагерь",
    year: 2023,
    poster: "posters/theater-camp-2023.jpg",
    srt: "subtitles/theater-camp-2023.srt",
    authors: ["rusub"],
    ratings: { imdb: 6.9, metacritic: 70, letterboxd: 3.6 },
    description: ""
  },

  {
    id: "bait-2026",
    title: "Bait",
    titleRu: "Наживка",
    year: 2026,
    type: "series",
    poster: "posters/bait-2026.jpg",
    zip: "subtitles/bait-2026.zip",
    season: 1,
    episodesAvailable: 6,
    episodesTotal: 6,
    authors: ["onetenthmm"],
    ratings: { imdb: 7.3, metacritic: 85 },
    description: ""
  },

  {
    id: "mistaken-for-strangers-2013",
    title: "Mistaken for Strangers",
    titleRu: "Принятые за незнакомцев",
    year: 2013,
    poster: "posters/mistaken-for-strangers-2013.jpg",
    srt: "subtitles/mistaken-for-strangers-2013.srt",
    authors: ["inTheMoodForHehe"],
    ratings: { letterboxd: 3.8 },
    description: ""
  },

  {
    id: "the-unknown-2026",
    title: "The Unknown",
    titleRu: "Неизвестная",
    year: 2026,
    poster: "posters/the-unknown-2026.jpg",
    srt: "subtitles/the-unknown-2026.srt",
    authors: ["inTheMoodForHehe"],
    ratings: { letterboxd: 3.3 },
    description: ""
  },

  {
    id: "the-hunger-games-sunrise-on-the-reaping-2026",
    title: "The Hunger Games: Sunrise on the Reaping",
    titleRu: "Голодные игры: Рассвет жатвы",
    year: 2026,
    poster: "posters/the-hunger-games-sunrise-on-the-reaping-2026.jpg",
    srt: "subtitles/the-hunger-games-sunrise-on-the-reaping-2026.srt",
    authors: ["hdrezka"],
    ratings: { imdb: 7.3, metacritic: 55, letterboxd: 3.9 },
    description: ""
  },

  {
    id: "a-moment-of-innocence-1996",
    title: "A Moment of Innocence",
    titleRu: "Миг невинности",
    year: 1996,
    poster: "posters/a-moment-of-innocence-1996.jpg",
    srt: "subtitles/a-moment-of-innocence-1996.srt",
    authors: ["genco"],
    ratings: { letterboxd: 4.3 },
    description: ""
  },

  {
    id: "it-gets-worse-2026",
    title: "It Gets Worse",
    titleRu: "Дальше — хуже",
    year: 2026,
    type: "series",
    poster: "posters/it-gets-worse-2026.jpg",
    zip: "subtitles/it-gets-worse-2026.zip",
    season: 1,
    episodesAvailable: 6,
    episodesTotal: 6,
    authors: ["boris"],
    ratings: { imdb: 7.2 },
    description: ""
  },

  {
    id: "pompo-the-cinephile-2021",
    title: "Pompo: The Cinéphile",
    titleRu: "Киноманка Помпо",
    year: 2021,
    poster: "posters/pompo-the-cinephile-2021.jpg",
    srt: "subtitles/pompo-the-cinephile-2021.srt",
    ratings: { imdb: 7.2, metacritic: 61, letterboxd: 3.7 },
    description: ""
  },

  {
    id: "yellowjackets-2026",
    title: "Yellowjackets",
    titleRu: "Шершни",
    year: 2026,
    type: "series",
    poster: "posters/yellowjackets-2026.jpg",
    zip: "subtitles/yellowjackets-2026.zip",
    season: 4,
    episodesAvailable: 6,
    episodesTotal: 10,
    authors: ["focs"],
    ratings: { imdb: 7.4 },
    description: ""
  },

  {
    id: "digger-2026",
    title: "Digger",
    titleRu: "Диггер",
    year: 2026,
    poster: "posters/digger-2026.jpg",
    srt: "subtitles/digger-2026.srt",
    authors: ["hdrezka"],
    ratings: { imdb: 7.5, metacritic: 46, letterboxd: 3.9 },
    description: ""
  },

  {
    id: "christmas-again-2014",
    title: "Christmas, Again",
    titleRu: "Рождество, опять",
    year: 2014,
    poster: "posters/christmas-again-2014.jpg",
    srt: "subtitles/christmas-again-2014.srt",
    authors: ["sonnyb"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "the-boy-the-mole-the-fox-and-the-horse-2022",
    title: "The Boy, the Mole, the Fox and the Horse",
    titleRu: "Мальчик, Крот, Лис и Конь",
    year: 2022,
    poster: "posters/the-boy-the-mole-the-fox-and-the-horse-2022.jpg",
    srt: "subtitles/the-boy-the-mole-the-fox-and-the-horse-2022.srt",
    authors: ["kovalenko"],
    ratings: { imdb: 7.8, metacritic: 75, letterboxd: 3.8 },
    award: true,
    description: ""
  },

  {
    id: "paddington-the-musical-2025",
    title: "Paddington: The Musical",
    titleRu: "Паддингтон. Мюзикл",
    year: 2025,
    poster: "posters/paddington-the-musical-2025.jpg",
    srt: "subtitles/paddington-the-musical-2025.srt",
    authors: ["wastedTime"],
    description: ""
  },

  {
    id: "tender-loving-care-2026",
    title: "Tender Loving Care",
    titleRu: "Нежная забота",
    year: 2026,
    poster: "posters/tender-loving-care-2026.jpg",
    srt: "subtitles/tender-loving-care-2026.srt",
    authors: ["genco"],
    ratings: { letterboxd: 3.9 },
    award: true,
    description: ""
  },

  {
    id: "chronovisor-2026",
    title: "Chronovisor",
    titleRu: "Хроновизор",
    year: 2026,
    poster: "posters/chronovisor-2026.jpg",
    srt: "subtitles/chronovisor-2026.srt",
    authors: ["deletedmovies"],
    ratings: { letterboxd: 3.9 },
    description: ""
  },

  {
    id: "matapanki-2025",
    title: "Matapanki",
    titleRu: "Матапанки",
    year: 2025,
    poster: "posters/matapanki-2025.jpg",
    srt: "subtitles/matapanki-2025.srt",
    authors: ["kleinzeit"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "the-holdovers-2023",
    title: "The Holdovers",
    titleRu: "Оставленные",
    year: 2023,
    poster: "posters/the-holdovers-2023.jpg",
    srt: "subtitles/the-holdovers-2023.srt",
    authors: ["directorCard"],
    ratings: { imdb: 7.9, metacritic: 82, letterboxd: 4.3 },
    description: ""
  },

  {
    id: "once-upon-a-time-in-the-middle-east-2026",
    title: "Once Upon a Time in the Middle East",
    titleRu: "Однажды на Ближнем Востоке",
    year: 2026,
    poster: "posters/once-upon-a-time-in-the-middle-east-2026.jpg",
    srt: "subtitles/once-upon-a-time-in-the-middle-east-2026.srt",
    authors: ["muzoboz", "expressionist"],
    ratings: { imdb: 8.3, letterboxd: 4.0 },
    description: ""
  },

  {
    id: "once-upon-a-time-in-harlem-2026",
    title: "Once Upon a Time in Harlem",
    titleRu: "Однажды в Гарлеме",
    year: 2026,
    poster: "posters/once-upon-a-time-in-harlem-2026.jpg",
    srt: "subtitles/once-upon-a-time-in-harlem-2026.srt",
    authors: ["deletedmovies"],
    ratings: { letterboxd: 4.0 },
    description: ""
  },

  {
    id: "the-only-living-pickpocket-in-new-york-2026-afterall",
    title: "The Only Living Pickpocket in New York",
    titleRu: "Единственный карманник в Нью-Йорке",
    year: 2026,
    poster: "posters/the-only-living-pickpocket-in-new-york-2026.jpg",
    srt: "subtitles/the-only-living-pickpocket-in-new-york-2026-afterall.srt",
    authors: ["afterAll"],
    ratings: { imdb: 7.0, metacritic: 82, letterboxd: 3.5 },
    description: ""
  },

  {
    id: "the-only-living-pickpocket-in-new-york-2026-cjkmdtqu",
    title: "The Only Living Pickpocket in New York",
    titleRu: "Единственный карманник в Нью-Йорке",
    year: 2026,
    poster: "posters/the-only-living-pickpocket-in-new-york-2026.jpg",
    srt: "subtitles/the-only-living-pickpocket-in-new-york-2026-cjkmdtqu.srt",
    authors: ["cjkmdtqu"],
    ratings: { imdb: 7.0, metacritic: 82, letterboxd: 3.5 },
    description: ""
  },

  {
    id: "harry-potter-2026-c",
    title: "Harry Potter",
    titleRu: "Гарри Поттер",
    year: 2026,
    type: "series",
    poster: "posters/harry-potter-2026.jpg",
    zip: "subtitles/harry-potter-2026-c.zip",
    season: 1,
    episodesAvailable: 2,
    episodesTotal: 8,
    authors: ["coolStory"],
    ratings: { imdb: 8.5 },
    description: ""
  },

  {
    id: "harry-potter-2026-hbo",
    title: "Harry Potter",
    titleRu: "Гарри Поттер",
    year: 2026,
    type: "series",
    poster: "posters/harry-potter-2026.jpg",
    zip: "subtitles/harry-potter-2026-hbo.zip",
    season: 1,
    episodesAvailable: 2,
    episodesTotal: 8,
    authors: ["hbo"],
    ratings: { imdb: 8.5 },
    description: ""
  },

  {
    id: "holy-family-2022",
    title: "Holy Family",
    titleRu: "Святое семейство",
    year: 2022,
    type: "series",
    poster: "posters/holy-family-2022.jpg",
    zip: "subtitles/holy-family-2022.zip",
    season: 1,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["verma"],
    ratings: { imdb: 7.1 },
    description: ""
  },

  {
    id: "holy-family-2023",
    title: "Holy Family",
    titleRu: "Святое семейство",
    year: 2023,
    type: "series",
    poster: "posters/holy-family-2023.jpg",
    zip: "subtitles/holy-family-2023.zip",
    season: 2,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["evo"],
    ratings: { imdb: 7.2 },
    description: ""
  },

  {
    id: "ebenezer-2026",
    title: "Ebenezer",
    titleRu: "Скрудж",
    year: 2026,
    poster: "posters/ebenezer-2026.jpg",
    srt: "subtitles/ebenezer-2026.srt",
    authors: ["hdrezka"],
    ratings: { imdb: 7.2, metacritic: 46, letterboxd: 3.2 },
    description: ""
  },

  {
    id: "once-upon-a-time-in-hollywood-2019",
    title: "Once Upon a Time... in Hollywood",
    titleRu: "Однажды в… Голливуде",
    year: 2019,
    poster: "posters/once-upon-a-time-in-hollywood-2019.jpg",
    srt: "subtitles/once-upon-a-time-in-hollywood-2019.srt",
    authors: ["cherpnin"],
    ratings: { imdb: 7.6, metacritic: 84, letterboxd: 3.8 },
    award: true,
    description: ""
  },

  {
    id: "the-further-mis-adventures-of-cliff-booth-2026",
    title: "The Further Mis-Adventures of Cliff Booth",
    titleRu: "Новые похождения Клиффа Бута",
    year: 2026,
    poster: "posters/the-further-mis-adventures-of-cliff-booth-2026.jpg",
    srt: "subtitles/the-further-mis-adventures-of-cliff-booth-2026.srt",
    authors: ["rakitina"],
    ratings: { imdb: 7.8, metacritic: 68, letterboxd: 3.6 },
    description: ""
  },

  {
    id: "club-kid-2026-dark",
    title: "Club Kid",
    titleRu: "Тусовщик",
    year: 2026,
    shift: 8,
    poster: "posters/club-kid-2026.jpg",
    srt: "subtitles/club-kid-2026-dark.srt",
    authors: ["dark", "summer", "chatAndalou"],
    ratings: { imdb: 8.4, metacritic: 81, letterboxd: 4.4 },
    description: ""
  },

  {
    id: "club-kid-2026-deletedmovies",
    title: "Club Kid",
    titleRu: "Тусовщик",
    year: 2026,
    shift: 8,
    poster: "posters/club-kid-2026.jpg",
    srt: "subtitles/club-kid-2026-deletedmovies.srt",
    authors: ["deletedmovies"],
    ratings: { imdb: 8.4, metacritic: 81, letterboxd: 4.4 },
    description: ""
  },

  {
    id: "harry-potter-and-the-sorcerers-stone-2001",
    title: "Harry Potter and the Sorcerer's Stone",
    titleRu: "Гарри Поттер и философский камень",
    year: 2001,
    badge: "Director's cut",
    poster: "posters/harry-potter-and-the-sorcerers-stone-2001.jpg",
    srt: "subtitles/harry-potter-and-the-sorcerers-stone-2001.srt",
    ratings: { imdb: 7.7, metacritic: 65, letterboxd: 3.8 },
    description: ""
  },

  {
    id: "harry-potter-and-the-chamber-of-secrets-2002",
    title: "Harry Potter and the Chamber of Secrets",
    titleRu: "Гарри Поттер и Тайная комната",
    year: 2002,
    badge: "Director's cut",
    poster: "posters/harry-potter-and-the-chamber-of-secrets-2002.jpg",
    srt: "subtitles/harry-potter-and-the-chamber-of-secrets-2002.srt",
    ratings: { imdb: 7.5, metacritic: 63, letterboxd: 3.66 },
    description: ""
  },

  {
    id: "harry-potter-and-the-prisoner-of-azkaban-2004",
    title: "Harry Potter and the Prisoner of Azkaban",
    titleRu: "Гарри Поттер и узник Азкабана",
    year: 2004,
    poster: "posters/harry-potter-and-the-prisoner-of-azkaban-2004.jpg",
    srt: "subtitles/harry-potter-and-the-prisoner-of-azkaban-2004.srt",
    ratings: { imdb: 7.9, metacritic: 82, letterboxd: 4.16 },
    description: ""
  },

  {
    id: "harry-potter-and-the-goblet-of-fire-2005",
    title: "Harry Potter and the Goblet of Fire",
    titleRu: "Гарри Поттер и Кубок огня",
    year: 2005,
    poster: "posters/harry-potter-and-the-goblet-of-fire-2005.jpg",
    srt: "subtitles/harry-potter-and-the-goblet-of-fire-2005.srt",
    ratings: { imdb: 7.7, metacritic: 81, letterboxd: 3.91 },
    description: ""
  },

  {
    id: "harry-potter-and-the-order-of-the-phoenix-2007",
    title: "Harry Potter and the Order of the Phoenix",
    titleRu: "Гарри Поттер и Орден Феникса",
    year: 2007,
    poster: "posters/harry-potter-and-the-order-of-the-phoenix-2007.jpg",
    srt: "subtitles/harry-potter-and-the-order-of-the-phoenix-2007.srt",
    ratings: { imdb: 7.5, metacritic: 71, letterboxd: 3.72 },
    description: ""
  },

  {
    id: "harry-potter-and-the-half-blood-prince-2009",
    title: "Harry Potter and the Half-Blood Prince",
    titleRu: "Гарри Поттер и Принц-полукровка",
    year: 2009,
    poster: "posters/harry-potter-and-the-half-blood-prince-2009.jpg",
    srt: "subtitles/harry-potter-and-the-half-blood-prince-2009.srt",
    ratings: { imdb: 7.6, metacritic: 78, letterboxd: 3.76 },
    description: ""
  },

  {
    id: "harry-potter-and-the-deathly-hallows-part-1-2010",
    title: "Harry Potter and the Deathly Hallows: Part 1",
    titleRu: "Гарри Поттер и Дары Смерти: Часть I",
    year: 2010,
    poster: "posters/harry-potter-and-the-deathly-hallows-part-1-2010.jpg",
    srt: "subtitles/harry-potter-and-the-deathly-hallows-part-1-2010.srt",
    ratings: { imdb: 7.7, metacritic: 65, letterboxd: 3.75 },
    description: ""
  },

  {
    id: "harry-potter-and-the-deathly-hallows-part-2-2011",
    title: "Harry Potter and the Deathly Hallows: Part 2",
    titleRu: "Гарри Поттер и Дары Смерти: Часть II",
    year: 2011,
    poster: "posters/harry-potter-and-the-deathly-hallows-part-2-2011.jpg",
    srt: "subtitles/harry-potter-and-the-deathly-hallows-part-2-2011.srt",
    ratings: { imdb: 8.1, metacritic: 85, letterboxd: 4.04 },
    description: ""
  },

  {
    id: "mouse-2026",
    title: "Mouse",
    titleRu: "Мышь",
    year: 2026,
    poster: "posters/mouse-2026.jpg",
    srt: "subtitles/mouse-2026.srt",
    authors: ["one"],
    ratings: { imdb: 8.0, letterboxd: 4.02 },
    description: ""
  },

  {
    id: "proxies-2026",
    title: "Proxies",
    titleRu: "От чужого имени",
    year: 2026,
    poster: "posters/proxies-2026.jpg",
    srt: "subtitles/proxies-2026.srt",
    authors: ["platonova"],
    ratings: { imdb: 7.5, letterboxd: 3.67 },
    description: ""
  },

  {
    id: "hunting-season-2012",
    title: "Hunting Season",
    titleRu: "Сезон охоты",
    year: 2012,
    type: "series",
    poster: "posters/hunting-season-2012.jpg",
    zip: "subtitles/hunting-season-2012.zip",
    season: 1,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["rusub"],
    ratings: { imdb: 7.0 },
    description: ""
  },

  {
    id: "hunting-season-2015",
    title: "Hunting Season",
    titleRu: "Сезон охоты",
    year: 2015,
    type: "series",
    poster: "posters/hunting-season-2015.jpg",
    zip: "subtitles/hunting-season-2015.zip",
    season: 2,
    episodesAvailable: 4,
    episodesTotal: 4,
    authors: ["rusub"],
    ratings: { imdb: 7.5 },
    description: ""
  },

  {
    id: "a-matter-of-life-and-death-1946",
    title: "A Matter of Life and Death",
    titleRu: "Лестница в небо",
    year: 1946,
    poster: "posters/a-matter-of-life-and-death-1946.jpg",
    srt: "subtitles/a-matter-of-life-and-death-1946.srt",
    authors: ["genco"],
    ratings: { imdb: 8.0, letterboxd: 4.3 },
    description: ""
  },

  {
    id: "widows-bay-2026",
    title: "Widow's Bay",
    titleRu: "Бухта вдов",
    year: 2026,
    type: "series",
    poster: "posters/widows-bay-2026.jpg",
    zip: "subtitles/widows-bay-2026.zip",
    season: 1,
    episodesAvailable: 10,
    episodesTotal: 10,
    authors: ["smirnova"],
    ratings: { imdb: 8.1, metacritic: 78 },
    award: true,
    description: ""
  },

  {
    id: "our-son-2023",
    title: "Our Son",
    titleRu: "Наш сын",
    year: 2023,
    poster: "posters/our-son-2023.jpg",
    srt: "subtitles/our-son-2023.srt",
    authors: ["paravyan"],
    ratings: { letterboxd: 3.2 },
    description: ""
  },

  {
    id: "the-pitt-2025",
    title: "The Pitt",
    titleRu: "Больница Питт",
    year: 2025,
    type: "series",
    poster: "posters/the-pitt-2025.jpg",
    zip: "subtitles/the-pitt-2025.zip",
    season: 1,
    episodesAvailable: 15,
    episodesTotal: 15,
    authors: ["hdrezka"],
    ratings: { imdb: 8.8, metacritic: 78 },
    award: true,
    description: ""
  },

  {
    id: "the-pitt-2026",
    title: "The Pitt",
    titleRu: "Больница Питт",
    year: 2026,
    type: "series",
    poster: "posters/the-pitt-2026.jpg",
    zip: "subtitles/the-pitt-2026.zip",
    season: 2,
    episodesAvailable: 15,
    episodesTotal: 15,
    authors: ["hdrezka"],
    ratings: { imdb: 8.5, metacritic: 92 },
    award: true,
    description: ""
  },

  {
    id: "the-thursday-murder-club-2025",
    title: "The Thursday Murder Club",
    titleRu: "Клуб убийств по четвергам",
    year: 2025,
    poster: "posters/the-thursday-murder-club-2025.jpg",
    srt: "subtitles/the-thursday-murder-club-2025.srt",
    authors: ["verma"],
    ratings: { imdb: 6.5, metacritic: 60, letterboxd: 3.0 },
    description: ""
  },

  {
    id: "beef-2023",
    title: "Beef",
    titleRu: "Грызня",
    year: 2023,
    type: "series",
    poster: "posters/beef-2023.jpg",
    zip: "subtitles/beef-2023.zip",
    season: 1,
    episodesAvailable: 10,
    episodesTotal: 10,
    authors: ["paravyan"],
    ratings: { imdb: 8.0, metacritic: 86 },
    award: true,
    description: ""
  },

  {
    id: "beef-2026",
    title: "Beef",
    titleRu: "Грызня",
    year: 2026,
    type: "series",
    poster: "posters/beef-2026.jpg",
    zip: "subtitles/beef-2026.zip",
    season: 2,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["chudnovskaya"],
    ratings: { imdb: 7.4, metacritic: 77 },
    description: ""
  },

  {
    id: "the-murder-of-jonbenet-ramsey-2026",
    title: "The Murder of JonBenét Ramsey",
    titleRu: "Убийство Джонбенет Рэмси",
    year: 2026,
    type: "series",
    poster: "posters/the-murder-of-jonbenet-ramsey-2026.jpg",
    zip: "subtitles/the-murder-of-jonbenet-ramsey-2026.zip",
    season: 1,
    episodesAvailable: 6,
    episodesTotal: 6,
    authors: ["marina_rich", "irina_parsons"],
    ratings: { letterboxd: 3.3 },
    description: ""
  },

  {
    id: "climax-2018",
    title: "Climax",
    titleRu: "Климакс",
    year: 2018,
    poster: "posters/climax-2018.jpg",
    srt: "subtitles/climax-2018.srt",
    authors: ["alice"],
    ratings: { letterboxd: 3.8 },
    description: ""
  },

  {
    id: "victorian-psycho-2026",
    title: "Victorian Psycho",
    titleRu: "Психопатка",
    year: 2026,
    poster: "posters/victorian-psycho-2026.jpg",
    srt: "subtitles/victorian-psycho-2026.srt",
    authors: ["hdrezka"],
    ratings: { imdb: 6.1, letterboxd: 2.9 },
    description: ""
  },

  {
    id: "le-lac-2025",
    title: "Le lac",
    titleRu: "Озеро",
    year: 2025,
    poster: "posters/le-lac-2025.jpg",
    srt: "subtitles/le-lac-2025.srt",
    authors: ["kleinzeit"],
    ratings: { letterboxd: 3.2 },
    description: ""
  },

  {
    id: "ray-gunn-2026",
    title: "Ray Gunn",
    titleRu: "Рэй Ганн",
    year: 2026,
    poster: "posters/ray-gunn-2026.jpg",
    srt: "subtitles/ray-gunn-2026.srt",
    authors: ["ivankov"],
    ratings: { imdb: 7.6, metacritic: 73, letterboxd: 3.7 },
    description: ""
  },

  {
    id: "rohmer-in-paris-2013",
    title: "Rohmer in Paris",
    titleRu: "Ромер в Париже",
    year: 2013,
    poster: "posters/rohmer-in-paris-2013.jpg",
    srt: "subtitles/rohmer-in-paris-2013.srt",
    authors: ["chacun"],
    ratings: { letterboxd: 3.5 },
    description: ""
  },

  {
    id: "paper-tiger-2026",
    title: "Paper Tiger",
    titleRu: "Бумажный тигр",
    year: 2026,
    poster: "posters/paper-tiger-2026.jpg",
    srt: "subtitles/paper-tiger-2026.srt",
    authors: ["genco"],
    ratings: { imdb: 7.0, metacritic: 81, letterboxd: 3.4 },
    description: ""
  },

  {
    id: "the-devils-1971",
    title: "The Devils",
    titleRu: "Дьяволы",
    year: 1971,
    badge: "Director's cut",
    poster: "posters/the-devils-1971.jpg",
    srt: "subtitles/the-devils-1971.srt",
    authors: ["afterAll"],
    ratings: { imdb: 8.0, metacritic: 69, letterboxd: 4.3 },
    description: ""
  },

  {
    id: "klara-and-the-sun-2026",
    title: "Klara and the Sun",
    titleRu: "Клара и Солнце",
    year: 2026,
    poster: "posters/klara-and-the-sun-2026.jpg",
    srt: "subtitles/klara-and-the-sun-2026.srt",
    authors: ["focs"],
    ratings: { imdb: 6.2, metacritic: 31, letterboxd: 3.1 },
    description: ""
  },

  {
    id: "teen-wolf-s01",
    title: "Teen Wolf",
    titleRu: "Волчонок",
    year: 2011,
    type: "series",
    poster: "posters/teen-wolf-s01.jpg",
    zip: "subtitles/teen-wolf-s01.zip",
    season: 1,
    episodesAvailable: 12,
    episodesTotal: 12,
    authors: ["notabenoid"],
    ratings: { imdb: 8.1, metacritic: 61 },
    award: true,
    description: ""
  },

  {
    id: "teen-wolf-s02",
    title: "Teen Wolf",
    titleRu: "Волчонок",
    year: 2012,
    type: "series",
    poster: "posters/teen-wolf-s02.jpg",
    zip: "subtitles/teen-wolf-s02.zip",
    season: 2,
    episodesAvailable: 12,
    episodesTotal: 12,
    authors: ["notabenoid"],
    ratings: { imdb: 8.5 },
    award: true,
    description: ""
  },

  {
    id: "teen-wolf-s03",
    title: "Teen Wolf",
    titleRu: "Волчонок",
    year: 2013,
    type: "series",
    poster: "posters/teen-wolf-s03.jpg",
    zip: "subtitles/teen-wolf-s03.zip",
    season: 3,
    episodesAvailable: 24,
    episodesTotal: 24,
    authors: ["notabenoid"],
    ratings: { imdb: 8.8 },
    award: true,
    description: ""
  },

  {
    id: "teen-wolf-s04",
    title: "Teen Wolf",
    titleRu: "Волчонок",
    year: 2014,
    type: "series",
    poster: "posters/teen-wolf-s04.jpg",
    zip: "subtitles/teen-wolf-s04.zip",
    season: 4,
    episodesAvailable: 12,
    episodesTotal: 12,
    authors: ["notabenoid"],
    ratings: { imdb: 8.4 },
    description: ""
  },

  {
    id: "teen-wolf-s05",
    title: "Teen Wolf",
    titleRu: "Волчонок",
    year: 2015,
    type: "series",
    poster: "posters/teen-wolf-s05.jpg",
    zip: "subtitles/teen-wolf-s05.zip",
    season: 5,
    episodesAvailable: 20,
    episodesTotal: 20,
    authors: ["coffeeTranslate", "notabenoid"],
    ratings: { imdb: 8.4 },
    description: ""
  },

  {
    id: "teen-wolf-s06",
    title: "Teen Wolf",
    titleRu: "Волчонок",
    year: 2016,
    type: "series",
    poster: "posters/teen-wolf-s06.jpg",
    zip: "subtitles/teen-wolf-s06.zip",
    season: 6,
    episodesAvailable: 20,
    episodesTotal: 20,
    authors: ["coffeeTranslate", "notabenoid"],
    ratings: { imdb: 8.5 },
    description: ""
  },

  {
    id: "teen-wolf-the-movie-2023",
    title: "Teen Wolf: The Movie",
    titleRu: "Волчонок: Фильм",
    year: 2023,
    poster: "posters/teen-wolf-the-movie-2023.jpg",
    srt: "subtitles/teen-wolf-the-movie-2023.srt",
    authors: ["homoSubiens"],
    ratings: { imdb: 5.6, letterboxd: 2.1 },
    description: ""
  },

  {
    id: "the-body-2026",
    title: "The Body",
    titleRu: "Тело",
    year: 2026,
    type: "series",
    poster: "posters/the-body-2026.jpg",
    zip: "subtitles/the-body-2026.zip",
    season: 1,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["skarzhenovskaya"],
    ratings: { imdb: 7.3 },
    description: ""
  },

  {
    id: "honey-2026",
    title: "Honey",
    titleRu: "Медовая ловушка",
    year: 2026,
    type: "series",
    poster: "posters/honey-2026.jpg",
    zip: "subtitles/honey-2026.zip",
    season: 1,
    episodesAvailable: 6,
    episodesTotal: 6,
    authors: ["konovalov"],
    ratings: { imdb: 6.7 },
    description: ""
  },

  {
    id: "silent-friend-2025",
    title: "Silent Friend",
    titleRu: "Молчаливый друг",
    year: 2025,
    poster: "posters/silent-friend-2025.jpg",
    srt: "subtitles/silent-friend-2025.srt",
    authors: ["chacun"],
    ratings: { letterboxd: 3.8 },
    description: ""
  },

  {
    id: "the-oa-2016",
    title: "The OA",
    titleRu: "ОА",
    year: 2016,
    type: "series",
    poster: "posters/the-oa-2016.jpg",
    zip: "subtitles/the-oa-2016.zip",
    season: 1,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["gordeychuk"],
    ratings: { imdb: 8.1, metacritic: 61 },
    description: ""
  },

  {
    id: "the-oa-2016-n",
    title: "The OA",
    titleRu: "ОА",
    year: 2016,
    type: "series",
    poster: "posters/the-oa-2016.jpg",
    zip: "subtitles/the-oa-2016-n.zip",
    season: 1,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["notabenoid"],
    ratings: { imdb: 8.1, metacritic: 61 },
    description: ""
  },

  {
    id: "the-oa-2019",
    title: "The OA",
    titleRu: "ОА",
    year: 2019,
    type: "series",
    poster: "posters/the-oa-2019.jpg",
    zip: "subtitles/the-oa-2019.zip",
    season: 2,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["tsekhmeystruk"],
    ratings: { imdb: 8.6, metacritic: 67 },
    description: ""
  },

  {
    id: "the-oa-2019-l",
    title: "The OA",
    titleRu: "ОА",
    year: 2019,
    type: "series",
    poster: "posters/the-oa-2019.jpg",
    zip: "subtitles/the-oa-2019-l.zip",
    season: 2,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["lostfilm"],
    ratings: { imdb: 8.6, metacritic: 67 },
    description: ""
  },

  {
    id: "i-play-rocky-2026",
    title: "I Play Rocky",
    titleRu: "Рокки — это я",
    year: 2026,
    poster: "posters/i-play-rocky-2026.jpg",
    srt: "subtitles/i-play-rocky-2026.srt",
    authors: ["noBetter"],
    ratings: { imdb: 8.2, metacritic: 68, letterboxd: 3.85 },
    description: ""
  },

  {
    id: "the-leftovers-2014",
    title: "The Leftovers",
    titleRu: "Оставленные",
    year: 2014,
    type: "series",
    poster: "posters/the-leftovers-2014.jpg",
    zip: "subtitles/the-leftovers-2014.zip",
    season: 1,
    episodesAvailable: 10,
    episodesTotal: 10,
    authors: ["notabenoid", "noyellow"],
    ratings: { imdb: 8.4, metacritic: 65 },
    description: ""
  },

  {
    id: "the-leftovers-2015",
    title: "The Leftovers",
    titleRu: "Оставленные",
    year: 2015,
    type: "series",
    poster: "posters/the-leftovers-2015.jpg",
    zip: "subtitles/the-leftovers-2015.zip",
    season: 2,
    episodesAvailable: 10,
    episodesTotal: 10,
    authors: ["notabenoid", "noyellow"],
    ratings: { imdb: 9.0, metacritic: 80 },
    description: ""
  },

  {
    id: "the-leftovers-2017",
    title: "The Leftovers",
    titleRu: "Оставленные",
    year: 2017,
    type: "series",
    poster: "posters/the-leftovers-2017.jpg",
    zip: "subtitles/the-leftovers-2017.zip",
    season: 3,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["notabenoid", "noyellow"],
    ratings: { imdb: 9.0, metacritic: 98 },
    description: ""
  },

  {
    id: "rise-of-the-guardians-2012",
    title: "Rise of the Guardians",
    titleRu: "Хранители снов",
    year: 2012,
    poster: "posters/rise-of-the-guardians-2012.jpg",
    srt: "subtitles/rise-of-the-guardians-2012.srt",
    ratings: { letterboxd: 3.7 },
    description: ""
  },

  {
    id: "klaus-2019",
    title: "Klaus",
    titleRu: "Клаус",
    year: 2019,
    poster: "posters/klaus-2019.jpg",
    srt: "subtitles/klaus-2019.srt",
    authors: ["focs"],
    award: true,
    ratings: { letterboxd: 4.2 },
    description: ""
  },

  {
    id: "incendies-2010",
    title: "Incendies",
    titleRu: "Пожары",
    year: 2010,
    poster: "posters/incendies-2010.jpg",
    srt: "subtitles/incendies-2010.srt",
    award: true,
    ratings: { letterboxd: 4.5 },
    description: ""
  },

  {
    id: "9-1-1-s01",
    title: "9-1-1",
    titleRu: "9-1-1",
    year: 2018,
    type: "series",
    poster: "posters/9-1-1-s01.jpg",
    zip: "subtitles/9-1-1-s01.zip",
    season: 1,
    episodesAvailable: 10,
    episodesTotal: 10,
    authors: ["physkids"],
    ratings: { imdb: 8.0, metacritic: 60 },
    description: ""
  },

  {
    id: "9-1-1-s02",
    title: "9-1-1",
    titleRu: "9-1-1",
    year: 2018,
    type: "series",
    poster: "posters/9-1-1-s02.jpg",
    zip: "subtitles/9-1-1-s02.zip",
    season: 2,
    episodesAvailable: 18,
    episodesTotal: 18,
    authors: ["physkids"],
    ratings: { imdb: 8.3 },
    description: ""
  },

  {
    id: "9-1-1-s03",
    title: "9-1-1",
    titleRu: "9-1-1",
    year: 2019,
    type: "series",
    poster: "posters/9-1-1-s03.jpg",
    zip: "subtitles/9-1-1-s03.zip",
    season: 3,
    episodesAvailable: 18,
    episodesTotal: 18,
    authors: ["physkids"],
    ratings: { imdb: 8.3 },
    description: ""
  },

  {
    id: "9-1-1-s04",
    title: "9-1-1",
    titleRu: "9-1-1",
    year: 2021,
    type: "series",
    poster: "posters/9-1-1-s04.jpg",
    zip: "subtitles/9-1-1-s04.zip",
    season: 4,
    episodesAvailable: 14,
    episodesTotal: 14,
    authors: ["physkids"],
    ratings: { imdb: 8.0 },
    description: ""
  },

  {
    id: "9-1-1-s05",
    title: "9-1-1",
    titleRu: "9-1-1",
    year: 2021,
    type: "series",
    poster: "posters/9-1-1-s05.jpg",
    zip: "subtitles/9-1-1-s05.zip",
    season: 5,
    episodesAvailable: 18,
    episodesTotal: 18,
    authors: ["physkids", "hdrezka"],
    ratings: { imdb: 7.7 },
    description: ""
  },

  {
    id: "9-1-1-s06",
    title: "9-1-1",
    titleRu: "9-1-1",
    year: 2022,
    type: "series",
    poster: "posters/9-1-1-s06.jpg",
    zip: "subtitles/9-1-1-s06.zip",
    season: 6,
    episodesAvailable: 18,
    episodesTotal: 18,
    ratings: { imdb: 7.8 },
    description: ""
  },

  {
    id: "9-1-1-s07",
    title: "9-1-1",
    titleRu: "9-1-1",
    year: 2024,
    type: "series",
    poster: "posters/9-1-1-s07.jpg",
    zip: "subtitles/9-1-1-s07.zip",
    season: 7,
    episodesAvailable: 10,
    episodesTotal: 10,
    ratings: { imdb: 7.6 },
    description: ""
  },

  {
    id: "9-1-1-s08",
    title: "9-1-1",
    titleRu: "9-1-1",
    year: 2024,
    type: "series",
    poster: "posters/9-1-1-s08.jpg",
    zip: "subtitles/9-1-1-s08.zip",
    season: 8,
    episodesAvailable: 18,
    episodesTotal: 18,
    authors: ["wys_subs"],
    ratings: { imdb: 6.5 },
    description: ""
  },

  {
    id: "9-1-1-s09",
    title: "9-1-1",
    titleRu: "9-1-1",
    year: 2025,
    type: "series",
    poster: "posters/9-1-1-s09.jpg",
    zip: "subtitles/9-1-1-s09.zip",
    season: 9,
    episodesAvailable: 18,
    episodesTotal: 18,
    authors: ["wys_subs"],
    ratings: { imdb: 7.1 },
    description: ""
  },

  {
    id: "9-1-1-s10",
    title: "9-1-1",
    titleRu: "9-1-1",
    year: 2026,
    type: "series",
    poster: "posters/9-1-1-s10.jpg",
    zip: "subtitles/9-1-1-s10.zip",
    season: 10,
    episodesAvailable: 6,
    episodesTotal: "TBA",
    authors: ["wys_subs"],
    description: ""
  },

  {
    id: "no-rest-for-the-wicked-2026",
    title: "No Rest for the Wicked",
    titleRu: "Нет покоя нечестивым",
    year: 2026,
    poster: "posters/no-rest-for-the-wicked-2026.jpg",
    srt: "subtitles/no-rest-for-the-wicked-2026.srt",
    authors: ["alice", "focs"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "yellowjackets-2021",
    title: "Yellowjackets",
    titleRu: "Шершни",
    year: 2021,
    type: "series",
    poster: "posters/yellowjackets-2021.jpg",
    zip: "subtitles/yellowjackets-2021.zip",
    season: 1,
    episodesAvailable: 10,
    episodesTotal: 10,
    authors: ["lostfilm"],
    ratings: { imdb: 7.8, metacritic: 78 },
    description: ""
  },

  {
    id: "yellowjackets-2023",
    title: "Yellowjackets",
    titleRu: "Шершни",
    year: 2023,
    type: "series",
    poster: "posters/yellowjackets-2023.jpg",
    zip: "subtitles/yellowjackets-2023.zip",
    season: 2,
    episodesAvailable: 9,
    episodesTotal: 9,
    authors: ["hdrezka"],
    ratings: { imdb: 7.6, metacritic: 77 },
    description: ""
  },

  {
    id: "yellowjackets-2025",
    title: "Yellowjackets",
    titleRu: "Шершни",
    year: 2025,
    type: "series",
    poster: "posters/yellowjackets-2025.jpg",
    zip: "subtitles/yellowjackets-2025.zip",
    season: 3,
    episodesAvailable: 10,
    episodesTotal: 10,
    authors: ["focs"],
    ratings: { imdb: 7.4, metacritic: 64 },
    description: ""
  },

  {
    id: "the-invisible-man-2020",
    title: "The Invisible Man",
    titleRu: "Человек-невидимка",
    year: 2020,
    award: true,
    poster: "posters/the-invisible-man-2020.jpg",
    srt: "subtitles/the-invisible-man-2020.srt",
    authors: ["subbedAf"],
    ratings: { letterboxd: 3.4 },
    description: ""
  },

  {
    id: "lilies-not-for-me-2024",
    title: "Lilies Not for Me",
    titleRu: "Лилии не для меня",
    year: 2024,
    poster: "posters/lilies-not-for-me-2024.jpg",
    srt: "subtitles/lilies-not-for-me-2024.srt",
    authors: ["kirill_ivanov"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "tethered-wings-2024",
    title: "Tethered Wings",
    titleRu: "Склеенные крылья",
    year: 2024,
    poster: "posters/tethered-wings-2024.jpg",
    srt: "subtitles/tethered-wings-2024.srt",
    authors: ["kirill_ivanov"],
    ratings: { letterboxd: 3.2 },
    description: ""
  },

  {
    id: "remake-2025",
    title: "Remake",
    titleRu: "Ремейк",
    year: 2025,
    shift: 3,
    poster: "posters/remake-2025.jpg",
    srt: "subtitles/remake-2025.ass",
    authors: ["chacun", "chatAndalou"],
    ratings: { letterboxd: 4.0 },
    description: ""
  },

  {
    id: "batman-knightfall-part-1-knightfall-2026",
    title: "Batman: Knightfall – Part 1: Knightfall",
    titleRu: "Бэтмен: Падение рыцаря",
    year: 2026,
    poster: "posters/batman-knightfall-part-1-knightfall-2026.jpg",
    srt: "subtitles/batman-knightfall-part-1-knightfall-2026.srt",
    authors: ["goodman"],
    ratings: { imdb: 8.1 },
    description: ""
  },

  {
    id: "batman-knightfall-part-2-knightquest-2026",
    title: "Batman: Knightfall – Part 2: Knightquest",
    titleRu: "Бэтмен: Падение рыцаря. Часть 2",
    year: 2026,
    poster: "posters/batman-knightfall-part-2-knightquest-2026.jpg",
    srt: "subtitles/batman-knightfall-part-2-knightquest-2026.srt",
    authors: ["goodman"],
    description: ""
  },

  {
    id: "in-waves-2026",
    title: "In Waves",
    titleRu: "В волнах",
    year: 2026,
    poster: "posters/in-waves-2026.jpg",
    srt: "subtitles/in-waves-2026.srt",
    authors: ["yatsuk"],
    ratings: { letterboxd: 3.8 },
    description: ""
  },

  {
    id: "society-of-the-snow-2023",
    title: "Society of the Snow",
    titleRu: "Общество снега",
    year: 2023,
    award: true,
    shift: 13,
    poster: "posters/society-of-the-snow-2023.jpg",
    srt: "subtitles/society-of-the-snow-2023.srt",
    authors: ["yatsuk"],
    ratings: { letterboxd: 4.2 },
    description: ""
  },

  {
    id: "a-prayer-for-the-dying-2026",
    title: "A Prayer for the Dying",
    titleRu: "Отходная молитва",
    year: 2026,
    poster: "posters/a-prayer-for-the-dying-2026.jpg",
    srt: "subtitles/a-prayer-for-the-dying-2026.srt",
    authors: ["alice", "focs"],
    ratings: { letterboxd: 3.1 },
    description: ""
  },

  {
    id: "beauty-and-the-beast-1946",
    title: "Beauty and the Beast",
    titleRu: "Красавица и чудовище",
    year: 1946,
    poster: "posters/beauty-and-the-beast-1946.jpg",
    srt: "subtitles/beauty-and-the-beast-1946.srt",
    authors: ["genco"],
    ratings: { letterboxd: 4.1 },
    description: ""
  },

  {
    id: "wildwood-2026",
    title: "Wildwood",
    titleRu: "Ведьмин лес",
    year: 2026,
    poster: "posters/wildwood-2026.jpg",
    srt: "subtitles/wildwood-2026.srt",
    authors: ["one"],
    ratings: { imdb: 8.5, letterboxd: 4.4 },
    description: ""
  },

  {
    id: "how-to-rob-a-bank-2026",
    title: "How to Rob a Bank",
    titleRu: "Как ограбить банк",
    year: 2026,
    poster: "posters/how-to-rob-a-bank-2026.jpg",
    srt: "subtitles/how-to-rob-a-bank-2026.srt",
    authors: ["naruhinka", "summer"],
    ratings: { imdb: 6.3, letterboxd: 3.0 },
    description: ""
  },

  {
    id: "bad-day-2026",
    title: "Bad Day",
    titleRu: "День наперекосяк",
    year: 2026,
    poster: "posters/bad-day-2026.jpg",
    srt: "subtitles/bad-day-2026.srt",
    authors: ["ivanitskaya"],
    description: "",
    ratings: { imdb: 5.8 },
  },

  {
    id: "lastman-2016",
    title: "Lastman",
    titleRu: "Последний человек",
    year: 2016,
    type: "series",
    poster: "posters/lastman-2016.jpg",
    zip: "subtitles/lastman-2016.zip",
    season: 1,
    episodesAvailable: 26,
    episodesTotal: 26,
    authors: ["mysteryWorld"],
    ratings: { imdb: 8.1 },
    description: ""
  },

  {
    id: "lastman-2022",
    title: "Lastman",
    titleRu: "Последний человек",
    year: 2022,
    type: "series",
    poster: "posters/lastman-2022.jpg",
    zip: "subtitles/lastman-2022.zip",
    season: 2,
    episodesAvailable: 6,
    episodesTotal: 6,
    authors: ["mysteryWorld"],
    ratings: { imdb: 8.4 },
    description: ""
  },

  {
    id: "annihilation-2018-p",
    title: "Annihilation",
    titleRu: "Аннигиляция",
    year: 2018,
    poster: "posters/annihilation-2018-p.jpg",
    srt: "subtitles/annihilation-2018-p.srt",
    authors: ["physkids"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "annihilation-2018-f",
    title: "Annihilation",
    titleRu: "Аннигиляция",
    year: 2018,
    poster: "posters/annihilation-2018-f.jpg",
    srt: "subtitles/annihilation-2018-f.srt",
    authors: ["focs"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "lamb-2021",
    title: "Lamb",
    titleRu: "Ягнёнок",
    year: 2021,
    poster: "posters/lamb-2021.jpg",
    srt: "subtitles/lamb-2021.srt",
    authors: ["subbedAf"],
    ratings: { letterboxd: 3.1 },
    description: ""
  },

  {
    id: "can-you-ever-forgive-me-2018",
    title: "Can You Ever Forgive Me?",
    titleRu: "Сможете ли вы меня простить?",
    year: 2018,
    award: true,
    poster: "posters/can-you-ever-forgive-me-2018.jpg",
    srt: "subtitles/can-you-ever-forgive-me-2018.srt",
    authors: ["alice", "focs"],
    ratings: { letterboxd: 3.7 },
    description: ""
  },

  {
    id: "all-of-us-strangers-2023",
    title: "All of Us Strangers",
    titleRu: "Мы всем чужие",
    year: 2023,
    poster: "posters/all-of-us-strangers-2023.jpg",
    srt: "subtitles/all-of-us-strangers-2023.srt",
    authors: ["focs"],
    ratings: { letterboxd: 3.9 },
    description: ""
  },

  {
    id: "the-cakemaker-2017",
    title: "The Cakemaker",
    titleRu: "Кондитер",
    year: 2017,
    poster: "posters/the-cakemaker-2017.jpg",
    srt: "subtitles/the-cakemaker-2017.srt",
    authors: ["focs"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "sense8-2015",
    title: "Sense8",
    titleRu: "Восьмое чувство",
    year: 2015,
    type: "series",
    poster: "posters/sense8-2015.jpg",
    zip: "subtitles/sense8-2015.zip",
    season: 1,
    episodesAvailable: 12,
    episodesTotal: 12,
    authors: ["coffeeTranslate"],
    ratings: { imdb: 8.4, metacritic: 64 },
    description: ""
  },

  {
    id: "sense8-2016",
    title: "Sense8",
    titleRu: "Восьмое чувство",
    year: 2016,
    type: "series",
    poster: "posters/sense8-2016.jpg",
    zip: "subtitles/sense8-2016.zip",
    season: 2,
    episodesAvailable: 12,
    episodesTotal: 12,
    authors: ["coffeeTranslate", "rebelProject"],
    ratings: { imdb: 8.8, metacritic: 73 },
    description: ""
  },

  {
    id: "the-magicians-2015",
    title: "The Magicians",
    titleRu: "Волшебники",
    year: 2015,
    type: "series",
    poster: "posters/the-magicians-2015.jpg",
    zip: "subtitles/the-magicians-2015.zip",
    season: 1,
    episodesAvailable: 13,
    episodesTotal: 13,
    authors: ["nteam"],
    ratings: { imdb: 7.8, metacritic: 60 },
    description: ""
  },

  {
    id: "the-magicians-2017",
    title: "The Magicians",
    titleRu: "Волшебники",
    year: 2017,
    type: "series",
    poster: "posters/the-magicians-2017.jpg",
    zip: "subtitles/the-magicians-2017.zip",
    season: 2,
    episodesAvailable: 13,
    episodesTotal: 13,
    authors: ["nteam"],
    ratings: { imdb: 8.0, metacritic: 74 },
    description: ""
  },

  {
    id: "the-magicians-2018",
    title: "The Magicians",
    titleRu: "Волшебники",
    year: 2018,
    type: "series",
    poster: "posters/the-magicians-2018.jpg",
    zip: "subtitles/the-magicians-2018.zip",
    season: 3,
    episodesAvailable: 13,
    episodesTotal: 13,
    authors: ["physkids"],
    ratings: { imdb: 8.6 },
    description: ""
  },

  {
    id: "the-magicians-2019",
    title: "The Magicians",
    titleRu: "Волшебники",
    year: 2019,
    type: "series",
    poster: "posters/the-magicians-2019.jpg",
    zip: "subtitles/the-magicians-2019.zip",
    season: 4,
    episodesAvailable: 13,
    episodesTotal: 13,
    authors: ["physkids"],
    ratings: { imdb: 8.2, metacritic: 81 },
    description: ""
  },

  {
    id: "the-magicians-2020",
    title: "The Magicians",
    titleRu: "Волшебники",
    year: 2020,
    type: "series",
    poster: "posters/the-magicians-2020.jpg",
    zip: "subtitles/the-magicians-2020.zip",
    season: 5,
    episodesAvailable: 13,
    episodesTotal: 13,
    authors: ["physkids"],
    ratings: { imdb: 8.0 },
    description: ""
  },

  {
    id: "leave-one-day-2025",
    title: "Leave One Day",
    titleRu: "Рецепт счастья",
    year: 2025,
    poster: "posters/leave-one-day-2025.jpg",
    srt: "subtitles/leave-one-day-2025.srt",
    ratings: { letterboxd: 3.2 },
    description: ""
  },

  {
    id: "breeder-2026-a",
    title: "Breeder",
    titleRu: "Заводчица",
    year: 2026,
    poster: "posters/breeder-2026-a.jpg",
    srt: "subtitles/breeder-2026-a.srt",
    authors: ["afterAll"],
    ratings: { imdb: 6.1, letterboxd: 3.0 },
    description: ""
  },

  {
    id: "breeder-2026-o",
    title: "Breeder",
    titleRu: "Заводчица",
    year: 2026,
    poster: "posters/breeder-2026-o.jpg",
    srt: "subtitles/breeder-2026-o.srt",
    authors: ["one"],
    ratings: { imdb: 6.1, letterboxd: 3.0 },
    description: ""
  },

  {
    id: "the-newsreader-2021",
    title: "The Newsreader",
    titleRu: "Диктор новостей",
    year: 2021,
    type: "series",
    poster: "posters/the-newsreader-2021.jpg",
    zip: "subtitles/the-newsreader-2021.zip",
    season: 1,
    episodesAvailable: 6,
    episodesTotal: 6,
    authors: ["samRaven"],
    ratings: { imdb: 7.9 },
    description: ""
  },

  {
    id: "the-newsreader-2023",
    title: "The Newsreader",
    titleRu: "Диктор новостей",
    year: 2023,
    type: "series",
    poster: "posters/the-newsreader-2023.jpg",
    zip: "subtitles/the-newsreader-2023.zip",
    season: 2,
    episodesAvailable: 6,
    episodesTotal: 6,
    authors: ["samRaven"],
    ratings: { imdb: 7.9 },
    description: ""
  },

  {
    id: "the-newsreader-2025",
    title: "The Newsreader",
    titleRu: "Диктор новостей",
    year: 2025,
    type: "series",
    poster: "posters/the-newsreader-2025.jpg",
    zip: "subtitles/the-newsreader-2025.zip",
    season: 3,
    episodesAvailable: 6,
    episodesTotal: 6,
    authors: ["samRaven"],
    ratings: { imdb: 7.9 },
    description: ""
  },

  {
    id: "cloud-atlas-2012",
    title: "Cloud Atlas",
    titleRu: "Облачный атлас",
    year: 2012,
    poster: "posters/cloud-atlas-2012.jpg",
    srt: "subtitles/cloud-atlas-2012.srt",
    ratings: { letterboxd: 3.5 },
    description: ""
  },

  {
    id: "you-wont-be-alone-2022",
    title: "You Won't Be Alone",
    titleRu: "Ты не будешь в одиночестве",
    year: 2022,
    poster: "posters/you-wont-be-alone-2022.jpg",
    srt: "subtitles/you-wont-be-alone-2022.srt",
    ratings: { letterboxd: 3.7 },
    description: ""
  },

  {
    id: "tale-of-tales-2015",
    title: "Tale of Tales",
    titleRu: "Страшные сказки",
    year: 2015,
    poster: "posters/tale-of-tales-2015.jpg",
    srt: "subtitles/tale-of-tales-2015.srt",
    ratings: { imdb: 6.4, letterboxd: 4.1 },
    description: ""
  },

  {
    id: "kaos-2024",
    title: "Kaos",
    titleRu: "Каос",
    year: 2024,
    type: "series",
    poster: "posters/kaos-2024.jpg",
    zip: "subtitles/kaos-2024.zip",
    season: 1,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["kozlov"],
    ratings: { imdb: 7.4, metacritic: 70 },
    description: ""
  },

  {
    id: "heated-rivalry-2025",
    title: "Heated Rivalry",
    titleRu: "Жаркое соперничество",
    year: 2025,
    type: "series",
    poster: "posters/heated-rivalry-2025.jpg",
    zip: "subtitles/heated-rivalry-2025.zip",
    season: 1,
    episodesAvailable: 6,
    episodesTotal: 6,
    authors: ["samRaven"],
    ratings: { imdb: 9.4, metacritic: 67 },
    description: ""
  },

  {
    id: "fatherland-2026",
    title: "Fatherland",
    titleRu: "Отечество",
    year: 2026,
    award: true,
    poster: "posters/fatherland-2026.jpg",
    srt: "subtitles/fatherland-2026.srt",
    authors: ["genco"],
    ratings: { letterboxd: 3.7 },
    description: ""
  },

  {
    id: "clayface-2026-g",
    title: "Clayface",
    titleRu: "Клейфейс",
    year: 2026,
    poster: "posters/clayface-2026.jpg",
    srt: "subtitles/clayface-2026-g.srt",
    authors: ["goodman"],
    ratings: { letterboxd: 3.7 },
    description: ""
  },

  {
    id: "clayface-2026",
    title: "Clayface",
    titleRu: "Клейфейс",
    year: 2026,
    poster: "posters/clayface-2026.jpg",
    srt: "subtitles/clayface-2026.srt",
    authors: ["hdrezka"],
    ratings: { letterboxd: 3.7 },
    description: ""
  },

  {
    id: "a-real-pain-2024",
    title: "A Real Pain",
    titleRu: "Настоящая боль",
    year: 2024,
    award: true,
    poster: "posters/a-real-pain-2024.jpg",
    srt: "subtitles/a-real-pain-2024.srt",
    authors: ["one"],
    ratings: { letterboxd: 3.7 },
    description: ""
  },

  {
    id: "kevin-can-f-k-himself-2021",
    title: "Kevin Can F**k Himself",
    titleRu: "Кевин может пойти к чёрту",
    year: 2021,
    type: "series",
    poster: "posters/kevin-can-f-k-himself-2021.jpg",
    zip: "subtitles/kevin-can-f-k-himself-2021.zip",
    season: 1,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["blayton"],
    ratings: { imdb: 7.2 },
    description: ""
  },

  {
    id: "kevin-can-f-k-himself-2022",
    title: "Kevin Can F**k Himself",
    titleRu: "Кевин может пойти к чёрту",
    year: 2022,
    type: "series",
    poster: "posters/kevin-can-f-k-himself-2022.jpg",
    zip: "subtitles/kevin-can-f-k-himself-2022.zip",
    season: 2,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["rusubmaker"],
    ratings: { imdb: 7.2 },
    description: ""
  },

  {
    id: "whalefall-2026",
    title: "Whalefall",
    titleRu: "Кит: Во тьме глубин",
    year: 2026,
    poster: "posters/whalefall-2026.jpg",
    srt: "subtitles/whalefall-2026.srt",
    authors: ["olya22222"],
    ratings: { letterboxd: 3.2 },
    description: ""
  },

  {
    id: "blade-runner-2099",
    title: "Blade Runner 2099",
    titleRu: "Бегущий по лезвию 2099",
    year: 2026,
    type: "series",
    poster: "posters/blade-runner-2099.jpg",
    zip: "subtitles/blade-runner-2099.zip",
    season: 1,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["hdrezka"],
    ratings: { imdb: 5.7 },
    description: ""
  },

  {
    id: "brothers-2026",
    title: "Brothers",
    titleRu: "Братья",
    year: 2026,
    type: "series",
    poster: "posters/brothers-2026.jpg",
    zip: "subtitles/brothers-2026.zip",
    season: 1,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["fadeev"],
    ratings: { imdb: 7.1, metacritic: 52 },
    description: ""
  },

  {
    id: "dracula-2025",
    title: "Dracula",
    titleRu: "Дракула",
    year: 2025,
    poster: "posters/dracula-2025.jpg",
    srt: "subtitles/dracula-2025.srt",
    authors: ["chacun", "one"],
    ratings: { imdb: 6.2, letterboxd: 3.1 },
    description: ""
  },

  {
    id: "the-secret-agent-2025",
    title: "The Secret Agent",
    titleRu: "Секретный агент",
    year: 2025,
    award: true,
    poster: "posters/the-secret-agent-2025.jpg",
    srt: "subtitles/the-secret-agent-2025.srt",
    authors: ["chatAndalou"],
    ratings: { letterboxd: 3.8 },
    description: ""
  },

  {
    id: "my-fathers-shadow-2025",
    title: "My Father's Shadow",
    titleRu: "Тень моего отца",
    year: 2025,
    poster: "posters/my-fathers-shadow-2025.jpg",
    srt: "subtitles/my-fathers-shadow-2025.srt",
    authors: ["genco"],
    ratings: { imdb: 7.4, letterboxd: 4.2 },
    description: ""
  },

  {
    id: "yes-2025",
    title: "Yes",
    titleRu: "Да",
    year: 2025,
    poster: "posters/yes-2025.jpg",
    srt: "subtitles/yes-2025.srt",
    authors: ["alice", "one"],
    ratings: { letterboxd: 3.5 },
    description: ""
  },

  {
    id: "i-origins-2014",
    title: "I Origins",
    titleRu: "Я — начало",
    year: 2014,
    award: true,
    poster: "posters/i-origins-2014.jpg",
    srt: "subtitles/i-origins-2014.srt",
    authors: ["fadeev"],
    ratings: { letterboxd: 3.8 },
    description: ""
  },

  {
    id: "after-the-dark-2013",
    title: "After the Dark",
    titleRu: "Философы. Урок выживания",
    year: 2013,
    poster: "posters/after-the-dark-2013.jpg",
    srt: "subtitles/after-the-dark-2013.srt",
    authors: ["den107miller"],
    ratings: { letterboxd: 2.6 },
    description: ""
  },

  {
    id: "satranic-panic-2023",
    title: "Satranic Panic",
    titleRu: "Сатраническая паника",
    year: 2023,
    poster: "posters/satranic-panic-2023.jpg",
    srt: "subtitles/satranic-panic-2023.srt",
    authors: ["afterAll"],
    ratings: { imdb: 5.4, letterboxd: 3.2 },
    description: ""
  },

  {
    id: "cunk-on-cinema-2026",
    title: "Cunk on Cinema",
    titleRu: "Кино глазами Канк",
    year: 2026,
    type: "series",
    poster: "posters/cunk-on-cinema-2026.jpg",
    zip: "subtitles/cunk-on-cinema-2026.zip",
    season: 1,
    episodesAvailable: 6,
    episodesTotal: 6,
    authors: ["kozlov"],
    ratings: { imdb: 7.4 },
    description: ""
  },

  {
    id: "fool-night-2026",
    title: "Fool Night",
    titleRu: "Ночь дурака",
    year: 2026,
    type: "series",
    poster: "posters/fool-night-2026.jpg",
    zip: "subtitles/fool-night-2026.zip",
    season: 1,
    episodesAvailable: 12,
    episodesTotal: 12,
    authors: ["lidia"],
    ratings: { imdb: 8.1 },
    description: ""
  },

  {
    id: "big-girls-dont-cry-2026",
    title: "Big Girls Don't Cry",
    titleRu: "Большие девочки не плачут",
    year: 2026,
    poster: "posters/big-girls-dont-cry-2026.jpg",
    srt: "subtitles/big-girls-dont-cry-2026.srt",
    authors: ["noBetter"],
    ratings: { imdb: 6.3, letterboxd: 3.5 },
    description: ""
  },

  {
    id: "mars-express-2023",
    title: "Mars Express",
    titleRu: "Марс Экспресс",
    year: 2023,
    poster: "posters/mars-express-2023.jpg",
    srt: "subtitles/mars-express-2023.srt",
    authors: ["chatAndalou"],
    ratings: { imdb: 7.5, letterboxd: 4.0 },
    description: ""
  },

  {
    id: "him-2025",
    title: "Him",
    titleRu: "Тот самый",
    year: 2025,
    poster: "posters/him-2025.jpg",
    srt: "subtitles/him-2025.srt",
    authors: ["hdrezka"],
    ratings: { letterboxd: 2.5 },
    description: ""
  },

  {
    id: "the-legend-of-ochi-2025",
    title: "The Legend of Ochi",
    titleRu: "Очи",
    year: 2025,
    poster: "posters/the-legend-of-ochi-2025.jpg",
    srt: "subtitles/the-legend-of-ochi-2025.srt",
    authors: ["hdrezka"],
    ratings: { letterboxd: 2.9 },
    description: ""
  },

  {
    id: "juror-2-2024",
    title: "Juror #2",
    titleRu: "Присяжный номер два",
    year: 2024,
    poster: "posters/juror-2-2024.jpg",
    srt: "subtitles/juror-2-2024.srt",
    authors: ["hdrezka"],
    ratings: { letterboxd: 3.4 },
    description: ""
  },

  {
    id: "no-other-choice-2025",
    title: "No Other Choice",
    titleRu: "Другого выбора нет",
    year: 2025,
    poster: "posters/no-other-choice-2025.jpg",
    srt: "subtitles/no-other-choice-2025.srt",
    authors: ["focs", "alice"],
    ratings: { imdb: 7.5, letterboxd: 4.1 },
    description: ""
  },

  {
    id: "pinocchio-2022",
    title: "Pinocchio",
    titleRu: "Пиноккио",
    year: 2022,
    poster: "posters/pinocchio-2022.jpg",
    srt: "subtitles/pinocchio-2022.srt",
    authors: ["jaskier"],
    ratings: { letterboxd: 2.0 },
    description: ""
  },

  {
    id: "speak-no-evil-2022",
    title: "Speak No Evil",
    titleRu: "Не говори никому",
    year: 2022,
    poster: "posters/speak-no-evil-2022.jpg",
    srt: "subtitles/speak-no-evil-2022.srt",
    authors: ["jaskier"],
    ratings: { letterboxd: 3.4 },
    description: ""
  },

  {
    id: "sorry-baby-2025",
    title: "Sorry, Baby",
    titleRu: "Прости, детка",
    year: 2025,
    award: true,
    poster: "posters/sorry-baby-2025.jpg",
    srt: "subtitles/sorry-baby-2025.srt",
    authors: ["one"],
    ratings: { letterboxd: 4.1 },
    description: ""
  },

  {
    id: "three-thousand-years-of-longing-2022",
    title: "Three Thousand Years of Longing",
    titleRu: "Три тысячи лет желаний",
    year: 2022,
    poster: "posters/three-thousand-years-of-longing-2022.jpg",
    srt: "subtitles/three-thousand-years-of-longing-2022.srt",
    authors: ["focs"],
    ratings: { letterboxd: 3.4 },
    description: ""
  },

  {
    id: "rotting-in-the-sun-2023",
    title: "Rotting in the Sun",
    titleRu: "Сгнить на солнце",
    year: 2023,
    poster: "posters/rotting-in-the-sun-2023.jpg",
    srt: "subtitles/rotting-in-the-sun-2023.srt",
    authors: ["johnikmnemonic"],
    ratings: { letterboxd: 3.7 },
    description: ""
  },

  {
    id: "the-fabelmans-2022",
    title: "The Fabelmans",
    titleRu: "Фабельманы",
    year: 2022,
    award: true,
    poster: "posters/the-fabelmans-2022.jpg",
    srt: "subtitles/the-fabelmans-2022.srt",
    authors: ["focs"],
    ratings: { letterboxd: 4.0 },
    description: ""
  },

  {
    id: "the-souvenir-2019",
    title: "The Souvenir",
    titleRu: "Сувенир",
    year: 2019,
    award: true,
    poster: "posters/the-souvenir-2019.jpg",
    srt: "subtitles/the-souvenir-2019.srt",
    authors: ["alice"],
    ratings: { letterboxd: 3.5 },
    description: ""
  },

  {
    id: "my-wife-cries-2026",
    title: "My Wife Cries",
    titleRu: "Моя жена плачет",
    year: 2026,
    poster: "posters/my-wife-cries-2026.jpg",
    srt: "subtitles/my-wife-cries-2026.srt",
    authors: ["kleinzeit", "chacun"],
    ratings: { imdb: 5.6, letterboxd: 3.2 },
    description: ""
  },

  {
    id: "challengers-2024",
    title: "Challengers",
    titleRu: "Претенденты",
    year: 2024,
    poster: "posters/challengers-2024.jpg",
    srt: "subtitles/challengers-2024.srt",
    authors: ["focs", "chatAndalou"],
    ratings: { letterboxd: 3.8 },
    description: ""
  },

  {
    id: "riff-raff-2025",
    title: "Riff Raff",
    titleRu: "Рифф-Рафф",
    year: 2025,
    poster: "posters/riff-raff-2025.jpg",
    srt: "subtitles/riff-raff-2025.srt",
    authors: ["stirlooo"],
    ratings: { letterboxd: 2.7 },
    description: ""
  },

  {
    id: "the-creator-2023",
    title: "The Creator",
    titleRu: "Создатель",
    year: 2023,
    poster: "posters/the-creator-2023.jpg",
    srt: "subtitles/the-creator-2023.srt",
    authors: ["stirlooo"],
    ratings: { letterboxd: 3.3 },
    description: ""
  },

  {
    id: "trap-2024",
    title: "Trap",
    titleRu: "Ловушка",
    year: 2024,
    poster: "posters/trap-2024.jpg",
    srt: "subtitles/trap-2024.srt",
    authors: ["stirlooo"],
    ratings: { letterboxd: 2.6 },
    description: ""
  },

  {
    id: "blink-twice-2024",
    title: "Blink Twice",
    titleRu: "Подай знак",
    year: 2024,
    poster: "posters/blink-twice-2024.jpg",
    srt: "subtitles/blink-twice-2024.srt",
    authors: ["stirlooo"],
    ratings: { letterboxd: 3.4 },
    description: ""
  },

  {
    id: "caddo-lake-2024",
    title: "Caddo Lake",
    titleRu: "Озеро Каддо",
    year: 2024,
    poster: "posters/caddo-lake-2024.jpg",
    srt: "subtitles/caddo-lake-2024.srt",
    authors: ["stirlooo"],
    ratings: { letterboxd: 3.5 },
    description: ""
  },

  {
    id: "the-room-next-door-2024",
    title: "The Room Next Door",
    titleRu: "Комната по соседству",
    year: 2024,
    award: true,
    poster: "posters/the-room-next-door-2024.jpg",
    srt: "subtitles/the-room-next-door-2024.srt",
    authors: ["stirlooo"],
    ratings: { letterboxd: 3.4 },
    description: ""
  },

  {
    id: "yaga-2026",
    title: "Yaga",
    titleRu: "Яга",
    year: 2026,
    type: "series",
    poster: "posters/yaga-2026.jpg",
    zip: "subtitles/yaga-2026.zip",
    season: 1,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["focs", "alice"],
    ratings: { imdb: 6.5 },
    description: ""
  },

  {
    id: "wicker-2026",
    title: "Wicker",
    titleRu: "Плетёный муж",
    year: 2026,
    poster: "posters/wicker-2026.jpg",
    srt: "subtitles/wicker-2026.srt",
    authors: ["focs", "alice"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "you-can-see-everything-2026",
    title: "You Can See Everything",
    titleRu: "Увидеть всё",
    year: 2026,
    poster: "posters/you-can-see-everything-2026.jpg",
    srt: "subtitles/you-can-see-everything-2026.srt",
    authors: ["one", "dark", "chatAndalou"],
    ratings: { letterboxd: 4.6 },
    award: true,
    description: ""
  },

  {
    id: "gentle-monster-2026-g",
    title: "Gentle Monster",
    titleRu: "Нежный монстр",
    year: 2026,
    poster: "posters/gentle-monster-2026.jpg",
    srt: "subtitles/gentle-monster-2026-g.srt",
    authors: ["genco"],
    ratings: { letterboxd: 3.3 },
    description: ""
  },

  {
    id: "gentle-monster-2026",
    title: "Gentle Monster",
    titleRu: "Нежный монстр",
    year: 2026,
    poster: "posters/gentle-monster-2026.jpg",
    srt: "subtitles/gentle-monster-2026.srt",
    authors: ["noBetter"],
    ratings: { letterboxd: 3.3 },
    description: ""
  },

  {
    id: "the-dog-stars-2026",
    title: "The Dog Stars",
    titleRu: "Собачьи звёзды",
    year: 2026,
    poster: "posters/the-dog-stars-2026.jpg",
    srt: "subtitles/the-dog-stars-2026.srt",
    authors: ["chatAndalou", "ripley"],
    ratings: { letterboxd: 2.8 },
    description: ""
  },

  {
    id: "poor-things-2023-c",
    title: "Poor Things",
    titleRu: "Бедные-несчастные",
    year: 2023,
    poster: "posters/poor-things-2023.jpg",
    srt: "subtitles/poor-things-2023-c.srt",
    authors: ["coolStory"],
    ratings: { letterboxd: 3.9 },
    award: true,
    description: ""
  },

  {
    id: "poor-things-2023-o",
    title: "Poor Things",
    titleRu: "Бедные-несчастные",
    year: 2023,
    poster: "posters/poor-things-2023.jpg",
    srt: "subtitles/poor-things-2023-o.srt",
    authors: ["one"],
    ratings: { letterboxd: 3.9 },
    award: true,
    description: ""
  },

  {
    id: "hamnet-2025",
    title: "Hamnet",
    titleRu: "Хамнет: История, вдохновившая «Гамлета»",
    year: 2025,
    poster: "posters/hamnet-2025.jpg",
    srt: "subtitles/hamnet-2025.srt",
    authors: ["genco"],
    ratings: { letterboxd: 4.2 },
    award: true,
    description: ""
  },

  {
    id: "robot-dreams-2023",
    title: "Robot Dreams",
    titleRu: "Мечты робота",
    year: 2023,
    poster: "posters/robot-dreams-2023.jpg",
    srt: "subtitles/robot-dreams-2023.srt",
    authors: ["subbedAf"],
    ratings: { imdb: 7.6, letterboxd: 4.1 },
    award: true,
    description: ""
  },

  {
    id: "puss-in-boots-the-last-wish-2022",
    title: "Puss in Boots: The Last Wish",
    titleRu: "Кот в сапогах: Последнее желание",
    year: 2022,
    poster: "posters/puss-in-boots-the-last-wish-2022.jpg",
    srt: "subtitles/puss-in-boots-the-last-wish-2022.srt",
    authors: ["rebelProject"],
    ratings: { letterboxd: 4.1 },
    description: ""
  },

  {
    id: "sad-girlz-2026",
    title: "Sad Girlz",
    titleRu: "Грустные девчонки",
    year: 2026,
    poster: "posters/sad-girlz-2026.jpg",
    srt: "subtitles/sad-girlz-2026.srt",
    authors: ["afterAll"],
    ratings: { imdb: 6.9, letterboxd: 3.9 },
    award: true,
    description: ""
  },

  {
    id: "fjord-2026",
    title: "Fjord",
    titleRu: "Фьорд",
    year: 2026,
    poster: "posters/fjord-2026.jpg",
    srt: "subtitles/fjord-2026.srt",
    authors: ["subbedAf"],
    ratings: { letterboxd: 3.7 },
    award: true,
    description: ""
  },

  {
    id: "extra-geography-2026",
    title: "Extra Geography",
    titleRu: "Внеклассная география",
    year: 2026,
    poster: "posters/extra-geography-2026.jpg",
    srt: "subtitles/extra-geography-2026.srt",
    authors: ["afterAll"],
    ratings: { imdb: 6.4, letterboxd: 3.6 },
    description: ""
  },

  {
    id: "extra-geography-2026-nobetter",
    title: "Extra Geography",
    titleRu: "Внеклассная география",
    year: 2026,
    poster: "posters/extra-geography-2026.jpg",
    srt: "subtitles/extra-geography-2026-nobetter.srt",
    authors: ["noBetter"],
    ratings: { imdb: 6.4, letterboxd: 3.6 },
    description: ""
  },

  {
    id: "finding-emily-2026",
    title: "Finding Emily",
    titleRu: "В поисках Эмили",
    year: 2026,
    poster: "posters/finding-emily-2026.jpg",
    srt: "subtitles/finding-emily-2026.srt",
    authors: ["genco"],
    ratings: { letterboxd: 3.8 },
    description: ""
  },

  {
    id: "jim-queen-2026",
    title: "Jim Queen",
    titleRu: "Джим Куин",
    year: 2026,
    poster: "posters/jim-queen-2026.jpg",
    srt: "subtitles/jim-queen-2026.srt",
    authors: ["afterAll"],
    ratings: { letterboxd: 4.0 },
    description: ""
  },

  {
    id: "visionquest-2026",
    title: "VisionQuest",
    titleRu: "Квест Вижна",
    year: 2026,
    type: "series",
    // ai: true,
    poster: "posters/visionquest-2026.jpg",
    zip: "subtitles/visionquest-2026.zip",
    season: 1,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["lebowski"],
    ratings: { imdb: 8.2, metacritic: 64 },
    description: ""
  },

  {
    id: "the-history-of-concrete-2026",
    title: "The History of Concrete",
    titleRu: "История бетона",
    year: 2026,
    poster: "posters/the-history-of-concrete-2026.jpg",
    srt: "subtitles/the-history-of-concrete-2026.srt",
    authors: ["one"],
    ratings: { letterboxd: 3.9 },
    description: ""
  },

  {
    id: "the-odyssey-2026",
    title: "The Odyssey",
    titleRu: "Одиссея",
    year: 2026,
    poster: "posters/the-odyssey-2026.jpg",
    srt: "subtitles/the-odyssey-2026.srt",
    authors: ["coolStory"],
    ratings: { letterboxd: 4.3 },
    description: ""
  },

  {
    id: "soudain-2026",
    title: "All of a Sudden",
    titleRu: "Внезапно",
    year: 2026,
    poster: "posters/soudain-2026.jpg",
    srt: "subtitles/soudain-2026.srt",
    authors: ["noBetter"],
    ratings: { letterboxd: 4.2 },
    description: ""
  },

  {
    id: "your-mother-your-mother-your-mother-2026",
    title: "Your Mother Your Mother Your Mother",
    titleRu: "Твоя мать, твоя мать, твоя мать",
    year: 2026,
    poster: "posters/your-mother-your-mother-your-mother-2026.jpg",
    srt: "subtitles/your-mother-your-mother-your-mother-2026.srt",
    authors: ["summer"],
    ratings: { imdb: 6.6, letterboxd: 3.9 },
    description: ""
  },

  {
    id: "la-bola-negra-2026",
    title: "La bola negra",
    titleRu: "Чёрный шар",
    year: 2026,
    poster: "posters/la-bola-negra-2026.jpg",
    srt: "subtitles/la-bola-negra-2026.srt",
    authors: ["genco"],
    ratings: { letterboxd: 4.4 },
    award: true,
    description: ""
  },

  {
    id: "primetime-2026",
    title: "Primetime",
    titleRu: "Прайм-тайм",
    year: 2026,
    poster: "posters/primetime-2026.jpg",
    srt: "subtitles/primetime-2026.srt",
    authors: ["focs"],
    ratings: { letterboxd: 3.7 },
    description: ""
  },

  {
    id: "resident-evil-2026-r",
    title: "Resident Evil",
    titleRu: "Обитель зла",
    year: 2026,
    poster: "posters/resident-evil-2026.jpg",
    srt: "subtitles/resident-evil-2026-r.srt",
    authors: ["ripley", "chatAndalou"],
    ratings: { imdb: 7.4, letterboxd: 3.7 },
    description: ""
  },

  {
    id: "resident-evil-2026-c",
    title: "Resident Evil",
    titleRu: "Обитель зла",
    year: 2026,
    poster: "posters/resident-evil-2026.jpg",
    srt: "subtitles/resident-evil-2026-c.srt",
    authors: ["coolStory"],
    ratings: { imdb: 7.4, letterboxd: 3.7 },
    description: ""
  },

  {
    id: "queen-at-sea-2026",
    title: "Queen at Sea",
    titleRu: "Королева у моря",
    year: 2026,
    poster: "posters/queen-at-sea-2026.jpg",
    srt: "subtitles/queen-at-sea-2026.srt",
    authors: ["alice", "one"],
    ratings: { letterboxd: 3.8 },
    description: ""
  },

  {
    id: "american-horror-story-2026",
    title: "American Horror Story",
    titleRu: "Американская история ужасов: 13",
    year: 2026,
    type: "series",
    poster: "posters/american-horror-story-2026.jpg",
    zip: "subtitles/american-horror-story-2026.zip",
    season: 13,
    episodesAvailable: 13,
    episodesTotal: 13,
    authors: ["focs"],
    ratings: { imdb: 6.4, metacritic: 58 },
    description: ""
  },

  {
    id: "the-last-blossom-2025",
    title: "The Last Blossom",
    titleRu: "Последнее цветение",
    year: 2025,
    poster: "posters/the-last-blossom-2025.jpg",
    srt: "subtitles/the-last-blossom-2025.srt",
    authors: ["chatAndalou"],
    ratings: { imdb: 7.0, letterboxd: 3.4 },
    description: ""
  },

  {
    id: "forgotten-island-2026",
    title: "Forgotten Island",
    titleRu: "Остров забвения",
    year: 2026,
    poster: "posters/forgotten-island-2026.jpg",
    srt: "subtitles/forgotten-island-2026.srt",
    authors: ["noBetter"],
    ratings: { letterboxd: 3.9 },
    description: ""
  },

  {
    id: "a-woman-under-the-influence-1974",
    title: "A Woman Under the Influence",
    titleRu: "Женщина под влиянием",
    year: 1974,
    poster: "posters/a-woman-under-the-influence-1974.jpg",
    srt: "subtitles/a-woman-under-the-influence-1974.srt",
    authors: ["serpentarium"],
    ratings: { imdb: 8.0, letterboxd: 4.4 },
    description: ""
  },

  {
    id: "the-incomer-2026",
    title: "The Incomer",
    titleRu: "Пришлый",
    year: 2026,
    poster: "posters/the-incomer-2026.jpg",
    srt: "subtitles/the-incomer-2026.srt",
    authors: ["alice", "focs"],
    ratings: { imdb: 7.0, letterboxd: 3.8 },
    description: ""
  },

  {
    id: "late-fame-2025",
    title: "Late Fame",
    titleRu: "Поздняя слава",
    year: 2025,
    poster: "posters/late-fame-2025.jpg",
    srt: "subtitles/late-fame-2025.srt",
    authors: ["focs"],
    ratings: { imdb: 6.6, letterboxd: 3.4 },
    description: ""
  },

  {
    id: "hope-2026",
    title: "Hope",
    titleRu: "Надежда",
    year: 2026,
    poster: "posters/hope-2026.jpg",
    srt: "subtitles/hope-2026.srt",
    authors: ["dark"],
    ratings: { letterboxd: 3.2 },
    description: ""
  },

  {
    id: "buddy-2026",
    title: "Buddy",
    titleRu: "Приятель",
    year: 2026,
    poster: "posters/buddy-2026.jpg",
    srt: "subtitles/buddy-2026.srt",
    authors: ["one"],
    ratings: { letterboxd: 3.1 },
    description: ""
  },

  {
    id: "lanterns-2026",
    title: "Lanterns",
    titleRu: "Фонари",
    year: 2026,
    type: "series",
    poster: "posters/lanterns-2026.jpg",
    zip: "subtitles/lanterns-2026.zip",
    season: 1,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["goodman"],
    ratings: { imdb: 8.2, metacritic: 72 },
    description: ""
  },

  {
    id: "east-of-eden-2026",
    title: "East of Eden",
    titleRu: "К востоку от рая",
    year: 2026,
    type: "series",
    poster: "posters/east-of-eden-2026.jpg",
    zip: "subtitles/east-of-eden-2026.zip",
    season: 1,
    episodesAvailable: 7,
    episodesTotal: 7,
    authors: ["simenyura"],
    ratings: { imdb: 8.0, metacritic: 80 },
    description: ""
  },

  {
    id: "spider-man-brand-new-day-2026",
    title: "Spider-Man: Brand New Day",
    titleRu: "Человек-паук: Новый день",
    year: 2026,
    poster: "posters/spider-man-brand-new-day-2026.jpg",
    srt: "subtitles/spider-man-brand-new-day-2026.srt",
    authors: ["coolStory"],
    ratings: { letterboxd: 4.0 },
    description: ""
  },

  {
    id: "rose-2026",
    title: "Rose",
    titleRu: "Роза",
    year: 2026,
    poster: "posters/rose-2026.jpg",
    srt: "subtitles/rose-2026.srt",
    authors: ["one"],
    ratings: { letterboxd: 3.9 },
    description: ""
  },

  {
    id: "coyote-vs-acme-2026",
    title: "Coyote vs. Acme",
    titleRu: "Хитрый Койот",
    year: 2026,
    poster: "posters/coyote-vs-acme-2026.jpg",
    srt: "subtitles/coyote-vs-acme-2026.srt",
    authors: ["goodman"],
    ratings: { letterboxd: 3.8 },
    description: ""
  },

  {
    id: "sometimes-i-think-about-dying-2023",
    title: "Sometimes I Think About Dying",
    titleRu: "Иногда я думаю о смерти",
    year: 2023,
    poster: "posters/sometimes-i-think-about-dying-2023.jpg",
    srt: "subtitles/sometimes-i-think-about-dying-2023.srt",
    authors: ["lebowski"],
    ratings: { imdb: 6.6, letterboxd: 3.7 },
    description: ""
  },

  {
    id: "twinless-2025",
    title: "Twinless",
    titleRu: "Без близнеца",
    year: 2025,
    poster: "posters/twinless-2025.jpg",
    srt: "subtitles/twinless-2025.srt",
    authors: ["chacun", "one"],
    ratings: { letterboxd: 3.7 },
    description: ""
  },

  {
    id: "sunday-in-the-park-with-george-2013",
    title: "Sunday in the Park with George",
    titleRu: "Воскресенье в парке с Джорджем",
    year: 2013,
    poster: "posters/sunday-in-the-park-with-george-2013.jpg",
    srt: "subtitles/sunday-in-the-park-with-george-2013.srt",
    authors: ["wastedTime"],
    ratings: { imdb: 7.7 },
    description: ""
  },

  {
    id: "past-lives-2023",
    title: "Past Lives",
    titleRu: "Прошлые жизни",
    year: 2023,
    poster: "posters/past-lives-2023.jpg",
    srt: "subtitles/past-lives-2023.srt",
    authors: ["directorCard"],
    ratings: { letterboxd: 4.2 },
    award: true,
    description: ""
  },

  {
    id: "death-of-a-unicorn-2025",
    title: "Death of a Unicorn",
    titleRu: "Смерть единорога",
    year: 2025,
    poster: "posters/death-of-a-unicorn-2025.jpg",
    srt: "subtitles/death-of-a-unicorn-2025.srt",
    authors: ["goodman"],
    ratings: { letterboxd: 2.7 },
    description: ""
  },

  {
    id: "national-theatre-live-vanya-2024",
    title: "National Theatre Live: Vanya",
    titleRu: "Ваня",
    year: 2024,
    poster: "posters/national-theatre-live-vanya-2024.jpg",
    srt: "subtitles/national-theatre-live-vanya-2024.srt",
    authors: ["tuffetu"],
    ratings: { letterboxd: 4.4 },
    description: ""
  },

  {
    id: "soul-2020",
    title: "Soul",
    titleRu: "Душа",
    year: 2020,
    poster: "posters/soul-2020.jpg",
    srt: "subtitles/soul-2020.srt",
    authors: ["physkids"],
    ratings: { letterboxd: 3.3 },
    award: true,
    description: ""
  },

  {
    id: "babylon-2022",
    title: "Babylon",
    titleRu: "Вавилон",
    year: 2022,
    poster: "posters/babylon-2022.jpg",
    srt: "subtitles/babylon-2022.srt",
    authors: ["focs"],
    ratings: { letterboxd: 3.9 },
    description: ""
  },

  {
    id: "the-worst-person-in-the-world-2021",
    title: "The Worst Person in the World",
    titleRu: "Худший человек на свете",
    year: 2021,
    poster: "posters/the-worst-person-in-the-world-2021.jpg",
    srt: "subtitles/the-worst-person-in-the-world-2021.srt",
    authors: ["subbedAf"],
    ratings: { letterboxd: 4.1 },
    description: ""
  },

  {
    id: "lucky-2017",
    title: "Lucky",
    titleRu: "Счастливчик",
    year: 2017,
    poster: "posters/lucky-2017.jpg",
    srt: "subtitles/lucky-2017.srt",
    authors: ["focs"],
    ratings: { letterboxd: 3.9 },
    description: ""
  },

  {
    id: "men-2022",
    title: "Men",
    titleRu: "Мужчины",
    year: 2022,
    poster: "posters/men-2022.jpg",
    srt: "subtitles/men-2022.srt",
    authors: ["coolStory"],
    ratings: { letterboxd: 2.8 },
    description: ""
  },

  {
    id: "the-great-arch-2025",
    title: "The Great Arch",
    titleRu: "Большая арка",
    year: 2025,
    poster: "posters/the-great-arch-2025.jpg",
    srt: "subtitles/the-great-arch-2025.srt",
    authors: ["dark"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "burn-2026",
    title: "Burn",
    titleRu: "Гори",
    year: 2026,
    poster: "posters/burn-2026.jpg",
    srt: "subtitles/burn-2026.srt",
    authors: ["dark"],
    ratings: { imdb: 6.5, letterboxd: 3.6 },
    description: ""
  },

  {
    id: "mickey-17-2025",
    title: "Mickey 17",
    titleRu: "Микки 17",
    year: 2025,
    poster: "posters/mickey-17-2025.jpg",
    srt: "subtitles/mickey-17-2025.srt",
    authors: ["focs", "summer"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "hadestown-the-musical-2026",
    title: "Hadestown: The Musical",
    titleRu: "Хейдстаун",
    year: 2026,
    poster: "posters/hadestown-the-musical-2026.jpg",
    srt: "subtitles/hadestown-the-musical-2026.srt",
    authors: ["wastedTime"],
    ratings: { letterboxd: 4.5 },
    description: ""
  },

  {
    id: "teenage-sex-and-death-at-camp-miasma-2026-one",
    title: "Teenage Sex and Death at Camp Miasma",
    titleRu: "Подростковый секс и смерть в лагере «Миазма»",
    year: 2026,
    poster: "posters/teenage-sex-and-death-at-camp-miasma-2026.jpg",
    srt: "subtitles/teenage-sex-and-death-at-camp-miasma-2026-one.srt",
    authors: ["one"],
    ratings: { letterboxd: 3.8 },
    description: ""
  },

  {
    id: "teenage-sex-and-death-at-camp-miasma-2026-nobetter",
    title: "Teenage Sex and Death at Camp Miasma",
    titleRu: "Подростковый секс и смерть в лагере «Миазма»",
    year: 2026,
    poster: "posters/teenage-sex-and-death-at-camp-miasma-2026.jpg",
    srt: "subtitles/teenage-sex-and-death-at-camp-miasma-2026-nobetter.srt",
    authors: ["noBetter"],
    ratings: { letterboxd: 3.8 },
    description: ""
  },

  {
    id: "the-rivals-of-amziah-king-2026",
    title: "The Rivals of Amziah King",
    titleRu: "Соперники Амзиа Кинга",
    year: 2026,
    poster: "posters/the-rivals-of-amziah-king-2026.jpg",
    srt: "subtitles/the-rivals-of-amziah-king-2026.srt",
    authors: ["focs"],
    ratings: { letterboxd: 3.4 },
    description: ""
  },

  {
    id: "romeria-2025",
    title: "Romería",
    titleRu: "Ромерия",
    year: 2025,
    poster: "posters/romeria-2025.jpg",
    srt: "subtitles/romeria-2025.srt",
    authors: ["noBetter"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "suspiria-1977",
    title: "Suspiria",
    titleRu: "Суспирия",
    year: 1977,
    poster: "posters/suspiria-1977.jpg",
    srt: "subtitles/suspiria-1977.srt",
    authors: ["genco"],
    ratings: { letterboxd: 3.9 },
    description: ""
  },

  {
    id: "carolina-caroline-2025",
    title: "Carolina Caroline",
    titleRu: "Каролина Кэролайн",
    year: 2025,
    poster: "posters/carolina-caroline-2025.jpg",
    srt: "subtitles/carolina-caroline-2025.srt",
    authors: ["chatAndalou", "dark"],
    ratings: { imdb: 6.6, letterboxd: 3.5 },
    description: ""
  },

  {
    id: "idiotka-2025",
    title: "Idiotka",
    titleRu: "Идиотка",
    year: 2025,
    poster: "posters/idiotka-2025.jpg",
    srt: "subtitles/idiotka-2025.srt",
    authors: ["one"],
    ratings: { letterboxd: 3.1 },
    description: ""
  },

  {
    id: "tony-2026",
    title: "Tony",
    titleRu: "Тони",
    year: 2026,
    poster: "posters/tony-2026.jpg",
    srt: "subtitles/tony-2026.srt",
    authors: ["noBetter"],
    ratings: { letterboxd: 3.8 },
    description: ""
  },

  {
    id: "hoppers-2026",
    title: "Hoppers",
    titleRu: "Прыгуны",
    year: 2026,
    poster: "posters/hoppers-2026.jpg",
    srt: "subtitles/hoppers-2026.srt",
    authors: ["naruhinka"],
    ratings: { letterboxd: 3.7 },
    description: ""
  },

  {
    id: "the-christophers-2026",
    title: "The Christophers",
    titleRu: "Кристоферы",
    year: 2026,
    poster: "posters/the-christophers-2026.jpg",
    srt: "subtitles/the-christophers-2026.srt",
    authors: ["one"],
    ratings: { letterboxd: 3.5 },
    description: ""
  },

  {
    id: "phantosmia-2024",
    title: "Phantosmia",
    titleRu: "Фантосмия",
    year: 2024,
    poster: "posters/phantosmia-2024.jpg",
    srt: "subtitles/phantosmia-2024.srt",
    authors: ["genco"],
    ratings: { imdb: 6.7, letterboxd: 3.7 },
    description: ""
  },

  {
    id: "offline-2012",
    title: "Offline",
    titleRu: "Офлайн",
    year: 2012,
    poster: "posters/offline-2012.jpg",
    srt: "subtitles/offline-2012.srt",
    authors: ["one"],
    ratings: { letterboxd: 3.4 },
    description: ""
  },

  {
    id: "mile-end-kicks-2026",
    title: "Mile End Kicks",
    titleRu: "Майл-Энд-Кикс",
    year: 2026,
    poster: "posters/mile-end-kicks-2026.jpg",
    srt: "subtitles/mile-end-kicks-2026.srt",
    authors: ["summer"],
    ratings: { letterboxd: 3.1 },
    description: ""
  },

  {
    id: "the-legend-of-vox-machina-2024",
    title: "The Legend of Vox Machina",
    titleRu: "Легенда о Vox Machina",
    year: 2024,
    type: "series",
    poster: "posters/the-legend-of-vox-machina-2024.jpg",
    zip: "subtitles/the-legend-of-vox-machina-2024.zip",
    season: 3,
    episodesAvailable: 12,
    episodesTotal: 12,
    authors: ["lebowski", "naruhinka"],
    ratings: { imdb: 8.4 },
    description: ""
  },

  {
    id: "the-legend-of-vox-machina-2026",
    title: "The Legend of Vox Machina",
    titleRu: "Легенда о Vox Machina",
    year: 2026,
    type: "series",
    poster: "posters/the-legend-of-vox-machina-2026.jpg",
    zip: "subtitles/the-legend-of-vox-machina-2026.zip",
    season: 4,
    episodesAvailable: 12,
    episodesTotal: 12,
    authors: ["lebowski", "naruhinka"],
    ratings: { imdb: 8.5, metacritic: 84 },
    description: ""
  },

  {
    id: "hokum-2026",
    title: "Hokum",
    titleRu: "Хокум",
    year: 2026,
    poster: "posters/hokum-2026.jpg",
    srt: "subtitles/hokum-2026.srt",
    authors: ["focs"],
    ratings: { letterboxd: 3.3 },
    description: ""
  },

  {
    id: "mother-mary-2026",
    title: "Mother Mary",
    titleRu: "Мать Мария",
    year: 2026,
    poster: "posters/mother-mary-2026.jpg",
    srt: "subtitles/mother-mary-2026.srt",
    authors: ["dark"],
    ratings: { letterboxd: 2.9 },
    description: ""
  },

  {
    id: "prom-night-1980",
    title: "Prom Night",
    titleRu: "Школьный бал",
    year: 1980,
    poster: "posters/prom-night-1980.jpg",
    srt: "subtitles/prom-night-1980.srt",
    authors: ["chatAndalou"],
    ratings: { letterboxd: 2.6 },
    description: ""
  },

  {
    id: "michael-2026",
    title: "Michael",
    titleRu: "Майкл",
    year: 2026,
    poster: "posters/michael-2026.jpg",
    srt: "subtitles/michael-2026.srt",
    authors: ["rusubmaker"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "good-omens-2019",
    title: "Good Omens",
    titleRu: "Благие знамения",
    year: 2019,
    type: "series",
    poster: "posters/good-omens-2019.jpg",
    zip: "subtitles/good-omens-2019.zip",
    season: 1,
    episodesAvailable: 6,
    episodesTotal: 6,
    authors: ["honami"],
    ratings: { imdb: 8.2, metacritic: 66 },
    description: ""
  },

  {
    id: "good-omens-2023",
    title: "Good Omens",
    titleRu: "Благие знамения",
    year: 2023,
    type: "series",
    poster: "posters/good-omens-2023.jpg",
    zip: "subtitles/good-omens-2023.zip",
    season: 2,
    episodesAvailable: 6,
    episodesTotal: 6,
    authors: ["oakislandtk"],
    ratings: { imdb: 7.8, metacritic: 68 },
    description: ""
  },

  {
    id: "good-omens-2026",
    title: "Good Omens",
    titleRu: "Благие знамения",
    year: 2026,
    type: "series",
    poster: "posters/good-omens-2026.jpg",
    zip: "subtitles/good-omens-2026.zip",
    season: 3,
    episodesAvailable: 1,
    episodesTotal: 1,
    authors: ["focs"],
    ratings: { imdb: 7.4, metacritic: 61 },
    description: ""
  },

  {
    id: "everything-everywhere-all-at-once-2022",
    title: "Everything Everywhere All at Once",
    titleRu: "Всё везде и сразу",
    year: 2022,
    poster: "posters/everything-everywhere-all-at-once-2022.jpg",
    srt: "subtitles/everything-everywhere-all-at-once-2022.srt",
    authors: ["focs"],
    ratings: { letterboxd: 4.2 },
    award: true,
    description: ""
  },

  {
    id: "the-love-that-remains-2025",
    title: "The Love That Remains",
    titleRu: "Любовь, которая остаётся",
    year: 2025,
    poster: "posters/the-love-that-remains-2025.jpg",
    srt: "subtitles/the-love-that-remains-2025.srt",
    authors: ["genco"],
    ratings: { imdb: 6.8, letterboxd: 3.7 },
    description: ""
  },

  {
    id: "drifting-laurent-2025",
    title: "Drifting Laurent",
    titleRu: "Блуждающий Лоран",
    year: 2025,
    poster: "posters/drifting-laurent-2025.jpg",
    srt: "subtitles/drifting-laurent-2025.srt",
    authors: ["alice"],
    ratings: { imdb: 6.2, letterboxd: 3.5 },
    description: ""
  },

  {
    id: "on-the-sea-2025",
    title: "On the Sea",
    titleRu: "На море",
    year: 2025,
    poster: "posters/on-the-sea-2025.jpg",
    srt: "subtitles/on-the-sea-2025.srt",
    authors: ["alice", "focs"],
    ratings: { imdb: 7.0, letterboxd: 3.4 },
    description: ""
  },

  {
    id: "the-end-of-oak-street-2026",
    title: "The End of Oak Street",
    titleRu: "На краю Оук-стрит",
    year: 2026,
    poster: "posters/the-end-of-oak-street-2026.jpg",
    srt: "subtitles/the-end-of-oak-street-2026.srt",
    authors: ["dungeons"],
    ratings: { letterboxd: 3.1 },
    description: ""
  },

  {
    id: "pillion-2025",
    title: "Pillion",
    titleRu: "Седло",
    year: 2025,
    poster: "posters/pillion-2025.jpg",
    srt: "subtitles/pillion-2025.srt",
    authors: ["focs", "alice"],
    ratings: { imdb: 6.9, letterboxd: 3.5 },
    award: true,
    description: ""
  },

  {
    id: "the-drama-2026",
    title: "The Drama",
    titleRu: "Вот это драма!",
    year: 2026,
    poster: "posters/the-drama-2026.jpg",
    srt: "subtitles/the-drama-2026.srt",
    authors: ["one"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "crespia-2003",
    title: "Crespià",
    titleRu: "Креспия",
    year: 2003,
    poster: "posters/crespia-2003.jpg",
    srt: "subtitles/crespia-2003.ass",
    authors: ["chatAndalou"],
    ratings: { imdb: 5.2 },
    description: ""
  },

  {
    id: "ready-or-not-2019",
    title: "Ready or Not",
    titleRu: "Я иду искать",
    year: 2019,
    poster: "posters/ready-or-not-2019.jpg",
    srt: "subtitles/ready-or-not-2019.srt",
    authors: ["chuban"],
    ratings: { letterboxd: 3.5 },
    description: ""
  },

  {
    id: "ready-or-not-2-here-i-come-2026",
    title: "Ready or Not 2: Here I Come",
    titleRu: "Я иду искать 2",
    year: 2026,
    poster: "posters/ready-or-not-2-here-i-come-2026.jpg",
    srt: "subtitles/ready-or-not-2-here-i-come-2026.srt",
    authors: ["dark"],
    ratings: { letterboxd: 3.3 },
    description: ""
  },

  {
    id: "i-am-frankelda-2025",
    title: "I Am Frankelda",
    titleRu: "Я, Франкельда",
    year: 2025,
    poster: "posters/i-am-frankelda-2025.jpg",
    srt: "subtitles/i-am-frankelda-2025.srt",
    authors: ["chatAndalou", "chacun"],
    ratings: { imdb: 6.8, letterboxd: 3.6 },
    description: ""
  },

  {
    id: "the-inventor-out-for-blood-in-silicon-valley-2019",
    title: "The Inventor: Out for Blood in Silicon Valley",
    titleRu: "Изобретатель: Жажда крови в Кремниевой долине",
    year: 2019,
    poster: "posters/the-inventor-out-for-blood-in-silicon-valley-2019.jpg",
    srt: "subtitles/the-inventor-out-for-blood-in-silicon-valley-2019.srt",
    authors: ["subbedAf"],
    ratings: { letterboxd: 3.4 },
    description: ""
  },

  {
    id: "the-other-bennet-sister-2026",
    title: "The Other Bennet Sister",
    titleRu: "Другая сестра Беннет",
    year: 2026,
    type: "series",
    poster: "posters/the-other-bennet-sister-2026.jpg",
    zip: "subtitles/the-other-bennet-sister-2026.zip",
    season: 1,
    episodesAvailable: 10,
    episodesTotal: 10,
    authors: ["tuffetu"],
    ratings: { imdb: 8.3 },
    description: ""
  },

  {
    id: "they-will-kill-you-2026",
    title: "They Will Kill You",
    titleRu: "Они придут за тобой",
    year: 2026,
    poster: "posters/they-will-kill-you-2026.jpg",
    srt: "subtitles/they-will-kill-you-2026.srt",
    authors: ["one"],
    ratings: { letterboxd: 2.9 },
    description: ""
  },

  {
    id: "friendship-2024",
    title: "Friendship",
    titleRu: "Дружба",
    year: 2024,
    poster: "posters/friendship-2024.jpg",
    srt: "subtitles/friendship-2024.srt",
    authors: ["homoSubiens"],
    ratings: { imdb: 6.6, letterboxd: 3.4 },
    description: ""
  },

  {
    id: "drib-2017",
    title: "DRIB",
    titleRu: "ДРИБ",
    year: 2017,
    poster: "posters/drib-2017.jpg",
    srt: "subtitles/drib-2017.ass",
    authors: ["chacun"],
    ratings: { letterboxd: 3.4 },
    description: ""
  },

  {
    id: "good-valley-stories-2025",
    title: "Good Valley Stories",
    titleRu: "Истории из Доброй долины",
    year: 2025,
    poster: "posters/good-valley-stories-2025.jpg",
    srt: "subtitles/good-valley-stories-2025.srt",
    authors: ["genco"],
    ratings: { imdb: 7.2, letterboxd: 3.85 },
  },

  {
    id: "hacks-2021",
    title: "Hacks",
    titleRu: "Хитрости",
    year: 2021,
    type: "series",
    poster: "posters/hacks-2021.jpg",
    zip: "subtitles/hacks-2021.zip",
    season: 1,
    episodesAvailable: 10,
    episodesTotal: 10,
    authors: ["rusubmaker"],
    ratings: { imdb: 8.1, metacritic: 82 },
    award: true,
    description: ""
  },

  {
    id: "hacks-2022",
    title: "Hacks",
    titleRu: "Хитрости",
    year: 2022,
    type: "series",
    poster: "posters/hacks-2022.jpg",
    zip: "subtitles/hacks-2022.zip",
    season: 2,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["rusubmaker"],
    ratings: { imdb: 8.3, metacritic: 88 },
    award: true,
    description: ""
  },

  {
    id: "hacks-2024",
    title: "Hacks",
    titleRu: "Хитрости",
    year: 2024,
    type: "series",
    poster: "posters/hacks-2024.jpg",
    zip: "subtitles/hacks-2024.zip",
    season: 3,
    episodesAvailable: 9,
    episodesTotal: 9,
    authors: ["rusubmaker"],
    ratings: { imdb: 8.4, metacritic: 90 },
    award: true,
    description: ""
  },

  {
    id: "hacks-2025",
    title: "Hacks",
    titleRu: "Хитрости",
    year: 2025,
    type: "series",
    poster: "posters/hacks-2025.jpg",
    zip: "subtitles/hacks-2025.zip",
    season: 4,
    episodesAvailable: 10,
    episodesTotal: 10,
    authors: ["madnessmethod"],
    ratings: { imdb: 8.4, metacritic: 91 },
    award: true,
    description: ""
  },

  {
    id: "hacks-2026",
    title: "Hacks",
    titleRu: "Хитрости",
    year: 2026,
    type: "series",
    poster: "posters/hacks-2026.jpg",
    zip: "subtitles/hacks-2026.zip",
    season: 5,
    episodesAvailable: 10,
    episodesTotal: 10,
    authors: ["Aldr22111"],
    ratings: { imdb: 8.6, metacritic: 88 },
    award: true,
    description: ""
  },

  {
    id: "ren-faire-2024",
    title: "Ren Faire",
    titleRu: "Ярмарка эпохи Возрождения",
    year: 2024,
    type: "series",
    poster: "posters/ren-faire-2024.jpg",
    zip: "subtitles/ren-faire-2024.zip",
    season: 1,
    episodesAvailable: 3,
    episodesTotal: 3,
    authors: ["chacun"],
    ratings: { imdb: 6.8 },
    description: ""
  },

  {
    id: "star-wars-maul-shadow-lord-2026",
    title: "Star Wars: Maul — Shadow Lord",
    titleRu: "Звёздные войны: Маул — Повелитель теней",
    year: 2026,
    type: "series",
    poster: "posters/star-wars-maul-shadow-lord-2026.jpg",
    zip: "subtitles/star-wars-maul-shadow-lord-2026.zip",
    season: 1,
    episodesAvailable: 10,
    episodesTotal: 10,
    authors: ["CoopGames"],
    ratings: { imdb: 8.7, metacritic: 75 },
    description: ""
  },

  {
    id: "half-man-2026",
    title: "Half Man",
    titleRu: "Наполовину человек",
    year: 2026,
    type: "series",
    poster: "posters/half-man-2026.jpg",
    zip: "subtitles/half-man-2026.zip",
    season: 1,
    episodesAvailable: 6,
    episodesTotal: 6,
    authors: ["one"],
    ratings: { imdb: 8.6, metacritic: 68 },
    description: ""
  },

  {
    id: "the-presidents-cake-2025",
    title: "The President's Cake",
    titleRu: "Торт для президента",
    year: 2025,
    award: true,
    poster: "posters/the-presidents-cake-2025.jpg",
    srt: "subtitles/the-presidents-cake-2025.srt",
    authors: ["one"],
    ratings: { imdb: 7.5, letterboxd: 4.0 },
    description: ""
  },

  {
    id: "about-a-place-in-the-kinki-region-2025",
    title: "About a Place in the Kinki Region",
    titleRu: "Об одном месте региона Кансай",
    year: 2025,
    poster: "posters/about-a-place-in-the-kinki-region-2025.jpg",
    srt: "subtitles/about-a-place-in-the-kinki-region-2025.srt",
    authors: ["genco"],
    ratings: { letterboxd: 3.5 },
    description: ""
  },

  {
    id: "two-seasons-two-strangers-2025",
    title: "Two Seasons, Two Strangers",
    titleRu: "Два сезона, два незнакомца",
    year: 2025,
    award: true,
    poster: "posters/two-seasons-two-strangers-2025.jpg",
    srt: "subtitles/two-seasons-two-strangers-2025.srt",
    authors: ["alice"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "riddle-of-fire-2023",
    title: "Riddle of Fire",
    titleRu: "Огненная тайна",
    year: 2023,
    poster: "posters/riddle-of-fire-2023.jpg",
    srt: "subtitles/riddle-of-fire-2023.srt",
    authors: ["chacun", "one"],
    ratings: { letterboxd: 3.8 },
    description: ""
  },

  {
    id: "an-urban-allegory-2024",
    title: "An Urban Allegory",
    titleRu: "Городская аллегория",
    year: 2024,
    poster: "posters/an-urban-allegory-2024.jpg",
    srt: "subtitles/an-urban-allegory-2024.srt",
    authors: ["chacun"],
    ratings: { letterboxd: 3.7 },
    description: ""
  },

  {
    id: "onward-2020",
    title: "Onward",
    titleRu: "Вперёд",
    year: 2020,
    award: true,
    poster: "posters/onward-2020.jpg",
    srt: "subtitles/onward-2020.srt",
    authors: ["focs"],
    ratings: { letterboxd: 3.3 },
    description: ""
  },

  {
    id: "emma-2020",
    title: "Emma.",
    titleRu: "Эмма",
    year: 2020,
    poster: "posters/emma-2020.jpg",
    srt: "subtitles/emma-2020.srt",
    authors: ["focs"],
    ratings: { letterboxd: 3.7 },
    description: ""
  },

  {
    id: "the-bride-2026",
    title: "The Bride!",
    titleRu: "Невеста!",
    year: 2026,
    poster: "posters/the-bride-2026.jpg",
    srt: "subtitles/the-bride-2026.srt",
    authors: ["focs"],
    ratings: { letterboxd: 2.8 },
    description: ""
  },

  {
    id: "amrum-2025",
    title: "Amrum",
    titleRu: "Амрум",
    year: 2025,
    poster: "posters/amrum-2025.jpg",
    srt: "subtitles/amrum-2025.srt",
    authors: ["dulov"],
    ratings: { imdb: 7.2, letterboxd: 3.5 },
    description: ""
  },

  {
    id: "night-nurse-1931",
    title: "Night Nurse",
    titleRu: "Ночная сиделка",
    year: 1931,
    poster: "posters/night-nurse-1931.jpg",
    srt: "subtitles/night-nurse-1931.srt",
    authors: ["chacun"],
    ratings: { letterboxd: 3.5 },
    description: ""
  },

  {
    id: "dragonfly-2025",
    title: "Dragonfly",
    titleRu: "Стрекоза",
    year: 2025,
    poster: "posters/dragonfly-2025.jpg",
    srt: "subtitles/dragonfly-2025.srt",
    authors: ["genco"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "undertone-2025",
    title: "Undertone",
    titleRu: "Полутон",
    year: 2025,
    poster: "posters/undertone-2025.jpg",
    srt: "subtitles/undertone-2025.srt",
    authors: ["focs"],
    ratings: { imdb: 5.9, letterboxd: 2.9 },
    description: ""
  },

  {
    id: "give-me-your-hand-2008",
    title: "Give Me Your Hand",
    titleRu: "Дай мне руку",
    year: 2008,
    poster: "posters/give-me-your-hand-2008.jpg",
    srt: "subtitles/give-me-your-hand-2008.srt",
    authors: ["kornickolay"],
    ratings: { letterboxd: 3.2 },
    description: ""
  },

  {
    id: "may-december-2023",
    title: "May December",
    titleRu: "Май декабрь",
    year: 2023,
    award: true,
    poster: "posters/may-december-2023.jpg",
    srt: "subtitles/may-december-2023.srt",
    authors: ["chacun", "homoSubiens", "one"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "vanished-2026",
    title: "Vanished",
    titleRu: "Исчезнувший",
    year: 2026,
    type: "series",
    poster: "posters/vanished-2026.jpg",
    zip: "subtitles/vanished-2026.zip",
    season: 1,
    episodesAvailable: 4,
    episodesTotal: 4,
    authors: ["focs"],
    ratings: { imdb: 6.2, letterboxd: 3.1 },
    description: ""
  },

  {
    id: "yannick-2023",
    title: "Yannick",
    titleRu: "Янник",
    year: 2023,
    award: true,
    poster: "posters/yannick-2023.jpg",
    srt: "subtitles/yannick-2023.srt",
    authors: ["chacun"],
    ratings: { letterboxd: 3.7 },
    description: ""
  },

  {
    id: "perro-perro-2025",
    title: "Perro Perro",
    titleRu: "Собака Собака",
    year: 2025,
    poster: "posters/perro-perro-2025.jpg",
    srt: "subtitles/perro-perro-2025.srt",
    authors: ["playball"],
    ratings: { imdb: 7.0, letterboxd: 3.4 },
    description: ""
  },

  {
    id: "kokuho-2025",
    title: "Kokuho",
    titleRu: "Национальное достояние",
    year: 2025,
    poster: "posters/kokuho-2025.jpg",
    srt: "subtitles/kokuho-2025.srt",
    authors: ["genco"],
    ratings: { letterboxd: 3.9 },
    description: ""
  },

  {
    id: "she-loved-blossoms-more-2024",
    title: "She Loved Blossoms More",
    titleRu: "Она больше любила цветы",
    year: 2024,
    poster: "posters/she-loved-blossoms-more-2024.jpg",
    srt: "subtitles/she-loved-blossoms-more-2024.srt",
    authors: ["darkSquall"],
    ratings: { imdb: 5.3, letterboxd: 2.7 },
    description: ""
  },

  {
    id: "trenque-lauquen-part-1-2022",
    title: "Trenque Lauquen, part I",
    titleRu: "Тренке-Лаукен",
    year: 2022,
    poster: "posters/trenque-lauquen-2022.jpg",
    srt: "subtitles/trenque-lauquen-part-1-2022.srt",
    authors: ["chacun", "one"],
    ratings: { imdb: 7.2, letterboxd: 4.0 },
    description: ""
  },

  {
    id: "trenque-lauquen-part-2-2022",
    title: "Trenque Lauquen, part II",
    titleRu: "Тренке-Лаукен",
    year: 2022,
    poster: "posters/trenque-lauquen-2022.jpg",
    srt: "subtitles/trenque-lauquen-part-2-2022.srt",
    authors: ["chacun", "one"],
    ratings: { letterboxd: 4.0 },
    description: ""
  },

  {
    id: "blue-jay-2016",
    title: "Blue Jay",
    titleRu: "Синяя сойка",
    year: 2016,
    poster: "posters/blue-jay-2016.jpg",
    srt: "subtitles/blue-jay-2016.srt",
    authors: ["darkSquall"],
    ratings: { letterboxd: 3.8 },
    description: ""
  },

  {
    id: "the-taste-of-things-2023",
    title: "The Taste of Things",
    titleRu: "Рецепт любви",
    year: 2023,
    award: true,
    poster: "posters/the-taste-of-things-2023.jpg",
    srt: "subtitles/the-taste-of-things-2023.srt",
    authors: ["chacun", "tuffetu", "one"],
    ratings: { letterboxd: 4.0 },
    description: ""
  },

  {
    id: "wasteman-2025",
    title: "Wasteman",
    titleRu: "Пустое место",
    year: 2025,
    poster: "posters/wasteman-2025.jpg",
    srt: "subtitles/wasteman-2025.srt",
    authors: ["alice"],
    ratings: { imdb: 7.2, letterboxd: 3.7 },
    description: ""
  },

  {
    id: "furious-2026",
    title: "Furious",
    titleRu: "Ярость",
    year: 2026,
    type: "series",
    poster: "posters/furious-2026.jpg",
    zip: "subtitles/furious-2026.zip",
    season: 1,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["noBetter"],
    ratings: { imdb: 7.8, metacritic: 81 },
    description: ""
  },

  {
    id: "one-fine-morning-2022",
    title: "One Fine Morning",
    titleRu: "Одним прекрасным утром",
    year: 2022,
    poster: "posters/one-fine-morning-2022.jpg",
    srt: "subtitles/one-fine-morning-2022.srt",
    authors: ["chacun"],
    ratings: { letterboxd: 3.6 },
    description: ""
  },

  {
    id: "afire-2023",
    title: "Afire",
    titleRu: "Красное небо",
    year: 2023,
    award: true,
    poster: "posters/afire-2023.jpg",
    srt: "subtitles/afire-2023.srt",
    authors: ["chacun"],
    ratings: { letterboxd: 3.7 },
    description: ""
  },

  {
    id: "passages-2023",
    title: "Passages",
    titleRu: "Пассажи",
    year: 2023,
    poster: "posters/passages-2023.jpg",
    srt: "subtitles/passages-2023.srt",
    authors: ["chacun", "homoSubiens"],
    ratings: { letterboxd: 3.5 },
    description: ""
  },

  {
    id: "send-help-2026",
    title: "Send Help",
    titleRu: "На помощь!",
    year: 2026,
    poster: "posters/send-help-2026.jpg",
    srt: "subtitles/send-help-2026.srt",
    authors: ["ripley", "chatAndalou"],
    ratings: { letterboxd: 3.3 },
    description: ""
  },

  {
    id: "pretty-lethal-2026",
    title: "Pretty Lethal",
    titleRu: "Смертельно прекрасна",
    year: 2026,
    poster: "posters/pretty-lethal-2026.jpg",
    srt: "subtitles/pretty-lethal-2026.srt",
    authors: ["naruhinka"],
    ratings: { letterboxd: 2.7 },
    description: ""
  },

  {
    id: "resurrection-2025",
    title: "Resurrection",
    titleRu: "Воскрешение",
    year: 2025,
    award: true,
    poster: "posters/resurrection-2025.jpg",
    srt: "subtitles/resurrection-2025.srt",
    authors: ["alice"],
    ratings: { letterboxd: 4.1 },
    description: ""
  },

  {
    id: "sore-a-wife-from-the-future-2025",
    title: "Sore: A Wife from the Future",
    titleRu: "Соре: Жена из будущего",
    year: 2025,
    poster: "posters/sore-a-wife-from-the-future-2025.jpg",
    srt: "subtitles/sore-a-wife-from-the-future-2025.srt",
    authors: ["dark"],
    ratings: { letterboxd: 3.9 },
    description: ""
  },

  {
    id: "whether-the-weather-is-fine-2021",
    title: "Whether the Weather Is Fine",
    titleRu: "Если погода будет хорошей",
    year: 2021,
    poster: "posters/whether-the-weather-is-fine-2021.jpg",
    srt: "subtitles/whether-the-weather-is-fine-2021.srt",
    authors: ["kleinzeit"],
    ratings: { letterboxd: 3.4 },
    description: ""
  },

  {
    id: "daredevil-born-again-2025",
    title: "Daredevil: Born Again",
    titleRu: "Сорвиголова: Рождённый заново",
    year: 2025,
    type: "series",
    poster: "posters/daredevil-born-again-2025.jpg",
    zip: "subtitles/daredevil-born-again-2025.zip",
    season: 1,
    episodesAvailable: 9,
    episodesTotal: 9,
    authors: ["lebowski"],
    ratings: { imdb: 8.4, metacritic: 69 },
    description: ""
  },

  {
    id: "daredevil-born-again-2026",
    title: "Daredevil: Born Again",
    titleRu: "Сорвиголова: Рождённый заново",
    year: 2026,
    type: "series",
    poster: "posters/daredevil-born-again-2026.jpg",
    zip: "subtitles/daredevil-born-again-2026.zip",
    season: 2,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["lebowski"],
    ratings: { imdb: 8.8, metacritic: 73 },
    description: ""
  },

  {
    id: "neighbors-2026",
    title: "Neighbors",
    titleRu: "Соседи",
    year: 2026,
    type: "series",
    poster: "posters/neighbors-2026.jpg",
    zip: "subtitles/neighbors-2026.zip",
    season: 1,
    episodesAvailable: 6,
    episodesTotal: 6,
    authors: ["chacun"],
    ratings: { imdb: 6.1 },
    description: ""
  },

  {
    id: "the-death-of-robin-hood-2026",
    title: "The Death of Robin Hood",
    titleRu: "Смерть Робин Гуда",
    year: 2026,
    poster: "posters/the-death-of-robin-hood-2026.jpg",
    srt: "subtitles/the-death-of-robin-hood-2026.srt",
    authors: ["genco"],
    ratings: { letterboxd: 3.02 },
    description: ""
  },

  {
    id: "filipinana-2026",
    title: "Filipiñana",
    titleRu: "Филипиньяна",
    year: 2026,
    award: true,
    poster: "posters/filipinana-2026.jpg",
    srt: "subtitles/filipinana-2026.srt",
    authors: ["alice"],
    ratings: { letterboxd: 3.53 },
    description: ""
  },

  {
    id: "neptune-frost-2021",
    title: "Neptune Frost",
    titleRu: "Нептун Фрост",
    year: 2021,
    poster: "posters/neptune-frost-2021.jpg",
    srt: "subtitles/neptune-frost-2021.srt",
    authors: ["chacun"],
    ratings: { letterboxd: 3.55 },
    description: ""
  },

  {
    id: "palm-trees-and-power-lines-2022",
    title: "Palm Trees and Power Lines",
    titleRu: "Пальмы и линии электропередач",
    year: 2022,
    award: true,
    poster: "posters/palm-trees-and-power-lines-2022.jpg",
    srt: "subtitles/palm-trees-and-power-lines-2022.srt",
    authors: ["chacun"],
    ratings: { letterboxd: 3.2 },
    description: ""
  },

  {
    id: "coma-2022",
    title: "Coma",
    titleRu: "Кома",
    year: 2022,
    award: true,
    poster: "posters/coma-2022.jpg",
    srt: "subtitles/coma-2022.srt",
    authors: ["chacun", "focs"],
    ratings: { imdb: 6.0, letterboxd: 3.3 },
    description: ""
  },

  {
    id: "28-years-later-2025",
    title: "28 Years Later",
    titleRu: "28 лет спустя",
    year: 2025,
    poster: "posters/28-years-later-2025.jpg",
    srt: "subtitles/28-years-later-2025.srt",
    authors: ["ripley", "summer", "chatAndalou", "chacun"],
    ratings: { letterboxd: 3.44 },
    description: ""
  },

  {
    id: "28-years-later-the-bone-temple-2026",
    title: "28 Years Later: The Bone Temple",
    titleRu: "28 лет спустя: Храм костей",
    year: 2026,
    poster: "posters/28-years-later-the-bone-temple-2026.jpg",
    srt: "subtitles/28-years-later-the-bone-temple-2026.srt",
    authors: ["ripley", "summer", "chatAndalou", "epoha"],
    ratings: { letterboxd: 3.8 },
    description: ""
  },

  {
    id: "remarkably-bright-creatures-2026",
    title: "Remarkably Bright Creatures",
    titleRu: "Необычайно умные создания",
    year: 2026,
    poster: "posters/remarkably-bright-creatures-2026.jpg",
    srt: "subtitles/remarkably-bright-creatures-2026.srt",
    authors: ["platonova"],
    ratings: { letterboxd: 3.79 },
    description: ""
  },

  {
    id: "pavane-2026",
    title: "Pavane",
    titleRu: "Павана",
    year: 2026,
    poster: "posters/pavane-2026.jpg",
    srt: "subtitles/pavane-2026.srt",
    authors: ["subcon5"],
    ratings: { imdb: 6.9, letterboxd: 3.78 },
    description: ""
  },

  {
    id: "the-sheep-detectives-2026",
    title: "The Sheep Detectives",
    titleRu: "Следствие ведут овечки",
    year: 2026,
    poster: "posters/the-sheep-detectives-2026.jpg",
    srt: "subtitles/the-sheep-detectives-2026.srt",
    authors: ["zhumasheva"],
    ratings: { letterboxd: 3.78 },
    description: ""
  },

  {
    id: "tuner-2025",
    title: "Tuner",
    titleRu: "Настройщик",
    year: 2025,
    poster: "posters/tuner-2025.jpg",
    srt: "subtitles/tuner-2025.srt",
    authors: ["dark", "chatAndalou"],
    ratings: { imdb: 7.2, letterboxd: 3.75 },
    description: ""
  },

  {
    id: "marama-2025",
    title: "Marama",
    titleRu: "Марама",
    year: 2025,
    poster: "posters/marama-2025.jpg",
    srt: "subtitles/marama-2025.srt",
    authors: ["focs"],
    ratings: { imdb: 6.1, letterboxd: 3.53 },
    description: ""
  },

  {
    id: "asteroid-city-2023",
    title: "Asteroid City",
    titleRu: "Город астероидов",
    year: 2023,
    poster: "posters/asteroid-city-2023.jpg",
    srt: "subtitles/asteroid-city-2023.srt",
    authors: ["chacun", "focs"],
    ratings: { letterboxd: 3.47 },
    description: ""
  },

  {
    id: "bottoms-2023",
    title: "Bottoms",
    titleRu: "Неудачницы",
    year: 2023,
    poster: "posters/bottoms-2023.jpg",
    srt: "subtitles/bottoms-2023.srt",
    authors: ["chacun", "alice", "focs", "homoSubiens"],
    ratings: { letterboxd: 3.81 },
    description: ""
  },

  {
    id: "el-conde-2023",
    title: "El Conde",
    titleRu: "Граф",
    year: 2023,
    award: true,
    poster: "posters/el-conde-2023.jpg",
    srt: "subtitles/el-conde-2023.srt",
    authors: ["chacun", "directorCard"],
    ratings: { letterboxd: 3.14 },
    description: ""
},

  {
    id: "i-want-your-sex-2026",
    title: "I Want Your Sex",
    titleRu: "Хочу заняться с тобой сексом",
    year: 2026,
    poster: "posters/i-want-your-sex-2026.jpg",
    srt: "subtitles/i-want-your-sex-2026.srt",
    authors: ["one"],
    ratings: { letterboxd: 3.27 },
    description: ""
  },

  {
    id: "project-hail-mary-2026",
    title: "Project Hail Mary",
    titleRu: "Проект «Конец света»",
    year: 2026,
    poster: "posters/project-hail-mary-2026.jpg",
    srt: "subtitles/project-hail-mary-2026.srt",
    authors: ["dark", "chatAndalou"],
    ratings: { letterboxd: 4.32 },
    description: ""
  },

  {
    id: "fire-of-love-2022",
    title: "Fire of Love",
    titleRu: "Вулкан любви",
    year: 2022,
    award: true,
    poster: "posters/fire-of-love-2022.jpg",
    srt: "subtitles/fire-of-love-2022.srt",
    authors: ["chacun"],
    ratings: { letterboxd: 4.16 },
    description: ""
  },

  {
    id: "nirvanna-the-band-the-show-the-movie-2025",
    title: "Nirvanna the Band the Show the Movie",
    titleRu: "Шоу группы «Нирванна». Фильм",
    year: 2025,
    award: true,
    poster: "posters/nirvanna-the-band-the-show-the-movie-2025.jpg",
    srt: "subtitles/nirvanna-the-band-the-show-the-movie-2025.srt",
    authors: ["andrulek", "summer"],
    ratings: { letterboxd: 4.22 },
    description: ""
  },

  {
    id: "infinity-pool-2023",
    title: "Infinity Pool",
    titleRu: "Бесконечный бассейн",
    year: 2023,
    poster: "posters/infinity-pool-2023.jpg",
    srt: "subtitles/infinity-pool-2023.srt",
    authors: ["chacun"],
    ratings: { letterboxd: 3.11 },
    description: ""
  },

  {
    id: "obsession-2025",
    title: "Obsession",
    titleRu: "Обсессия",
    year: 2025,
    poster: "posters/obsession-2025.jpg",
    srt: "subtitles/obsession-2025.srt",
    authors: ["one"],
    ratings: { imdb: 7.8, letterboxd: 4.08 },
    description: ""
  },

  {
    id: "the-furious-2025",
    title: "The Furious",
    titleRu: "Живая ярость",
    year: 2025,
    poster: "posters/the-furious-2025.jpg",
    srt: "subtitles/the-furious-2025.srt",
    authors: ["hdrezka"],
    ratings: { imdb: 7.2, letterboxd: 3.83 },
    description: ""
  },

  {
    id: "cosmic-princess-kaguya-2026",
    title: "Cosmic Princess Kaguya!",
    titleRu: "Суперпринцесса Кагуя!",
    year: 2026,
    poster: "posters/cosmic-princess-kaguya-2026.jpg",
    srt: "subtitles/cosmic-princess-kaguya-2026.srt",
    authors: ["eduzinho12"],
    ratings: { letterboxd: 3.82 },
    description: ""
  },

  {
    id: "skinamarink-2022",
    title: "Skinamarink",
    titleRu: "Паранормальные явления. Скинамаринк",
    year: 2022,
    poster: "posters/skinamarink-2022.jpg",
    srt: "subtitles/skinamarink-2022.srt",
    authors: ["chacun"],
    ratings: { letterboxd: 2.84 },
    description: ""
  },

  {
    id: "invincible-2021",
    title: "Invincible",
    titleRu: "Неуязвимый",
    year: 2026,
    type: "series",
    poster: "posters/invincible-2021.jpg",
    zip: "subtitles/invincible-2021.zip",
    season: 4,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["goodman"],
    ratings: { imdb: 8.9, metacritic: 77 },
    description: ""
  },

  {
    id: "magellan-2025",
    title: "Magellan",
    titleRu: "Магеллан",
    year: 2025,
    poster: "posters/magellan-2025.jpg",
    srt: "subtitles/magellan-2025.srt",
    authors: ["alice"],
    ratings: { imdb: 6.2, letterboxd: 2.88 },
    description: ""
  },

  {
    id: "wuthering-heights-2026",
    title: "Wuthering Heights",
    titleRu: "Грозовой перевал",
    year: 2026,
    poster: "posters/wuthering-heights-2026.jpg",
    srt: "subtitles/wuthering-heights-2026.srt",
    authors: ["alice"],
    ratings: { letterboxd: 2.74 },
    description: ""
  },

  {
    id: "a-poet-2025",
    title: "A Poet",
    titleRu: "Поэт",
    year: 2025,
    poster: "posters/a-poet-2025.jpg",
    srt: "subtitles/a-poet-2025.srt",
    authors: ["genco"],
    award: true,
    ratings: { letterboxd: 4.12 },
    description: ""
  },

  {
    id: "arco-2025",
    title: "Arco",
    titleRu: "Арко",
    year: 2025,
    poster: "posters/arco-2025.jpg",
    srt: "subtitles/arco-2025.srt",
    authors: ["kirgitara"],
    award: true,
    ratings: { letterboxd: 3.88 },
    description: ""
  },

  {
    id: "the-stranger-2025",
    title: "The Stranger",
    titleRu: "Посторонний",
    year: 2025,
    poster: "posters/the-stranger-2025.jpg",
    srt: "subtitles/the-stranger-2025.srt",
    authors: ["alice"],
    ratings: { letterboxd: 3.56 },
    description: ""
  },

  {
    id: "baby-2024",
    title: "Baby",
    titleRu: "Малыш",
    year: 2024,
    poster: "posters/baby-2024.jpg",
    srt: "subtitles/baby-2024.srt",
    authors: ["rainbow_world"],
    ratings: { letterboxd: 3.49 },
    description: ""
  },

  {
    id: "four-mothers-2024",
    title: "Four Mothers",
    titleRu: "Четыре матери",
    year: 2024,
    poster: "posters/four-mothers-2024.jpg",
    srt: "subtitles/four-mothers-2024.srt",
    authors: ["genco"],
    ratings: { letterboxd: 3.54 },
    description: ""
  },

  {
    id: "we-are-2020",
    title: "We Are",
    titleRu: "We Are",
    year: 2020,
    poster: "posters/we-are-2020.jpg",
    srt: "subtitles/we-are-2020.srt",
    authors: ["chacun"],
    ratings: { letterboxd: 3.3 },
    description: ""
  },

  {
    id: "a-woman-like-eve-1979",
    title: "A Woman Like Eve",
    titleRu: "Подобно Еве",
    year: 1979,
    poster: "posters/a-woman-like-eve-1979.jpg",
    srt: "subtitles/a-woman-like-eve-1979.srt",
    authors: ["serge_shepeleff"],
    ratings: { letterboxd: 3.54 },
    description: ""
  },

  {
    id: "the-world-without-sun-1964",
    title: "World Without Sun",
    titleRu: "Мир без солнца",
    year: 1964,
    poster: "posters/the-world-without-sun-1964.jpg",
    srt: "subtitles/the-world-without-sun-1964.srt",
    authors: ["novoid13"],
    award: true,
    ratings: { letterboxd: 3.58 },
    description: ""
  },

  {
    id: "the-young-ladies-1961",
    title: "Ojôsan",
    titleRu: "Девушка из хорошей семьи",
    year: 1961,
    poster: "posters/the-young-ladies-1961.jpg",
    srt: "subtitles/the-young-ladies-1961.srt",
    authors: ["ded_sto_let"],
    ratings: {},
    description: ""
  },

  {
    id: "the-x-files-i-want-to-believe-2008",
    title: "The X-Files: I Want to Believe",
    titleRu: "Секретные материалы: Я хочу верить",
    year: 2008,
    badge: "Director's cut",
    poster: "posters/the-x-files-i-want-to-believe-2008.jpg",
    srt: "subtitles/the-x-files-i-want-to-believe-2008.srt",
    authors: ["dark"],
    ratings: { letterboxd: 2.89 },
    description: ""
  },

  {
    id: "toy-story-5-2026",
    title: "Toy Story 5",
    titleRu: "История игрушек 5",
    year: 2026,
    poster: "posters/toy-story-5-2026.jpg",
    srt: "subtitles/toy-story-5-2026.srt",
    authors: ["focs"],
    ratings: { letterboxd: 3.7 },
    description: ""
  },

  {
    id: "la-gradiva-2026",
    title: "La Gradiva",
    titleRu: "Градива",
    year: 2026,
    poster: "posters/la-gradiva-2026.jpg",
    srt: "subtitles/la-gradiva-2026.srt",
    authors: ["chacun"],
    ratings: { letterboxd: 4.1 },
    description: ""
  },

  {
    id: "small-prophets-2026",
    title: "Small Prophets",
    titleRu: "Маленькие пророки",
    year: 2026,
    type: "series",
    poster: "posters/small-prophets-2026.jpg",
    zip: "subtitles/small-prophets-2026.zip",
    season: 1,
    episodesAvailable: 6,
    episodesTotal: 6,
    authors: ["focs"],
    ratings: { imdb: 7.9, metacritic: 87 },
    description: ""
  },

  {
    id: "rooster-2026",
    title: "Rooster",
    titleRu: "Рустер",
    year: 2026,
    type: "series",
    poster: "posters/rooster-2026.jpg",
    zip: "subtitles/rooster-2026.zip",
    season: 1,
    episodesAvailable: 10,
    episodesTotal: 10,
    authors: ["dungeons"],
    ratings: { imdb: 7.6, metacritic: 68 },
    description: ""
  },

  {
    id: "good-luck-have-fun-dont-die-2025",
    title: "Good Luck, Have Fun, Don't Die",
    titleRu: "Удачи, веселья, не сдохни",
    year: 2025,
    poster: "posters/good-luck-have-fun-dont-die-2025.jpg",
    srt: "subtitles/good-luck-have-fun-dont-die-2025.srt",
    authors: ["alice", "dark", "naruhinka", "summer"],
    ratings: { imdb: 7.0, letterboxd: 3.38 },
    description: ""
  },

  {
    id: "the-testament-of-ann-lee-2025",
    title: "The Testament Of Ann Lee",
    titleRu: "Завещание Анны Ли",
    year: 2025,
    poster: "posters/the-testament-of-ann-lee-2025.jpg",
    srt: "subtitles/the-testament-of-ann-lee-2025.srt",
    authors: ["one"],
    ratings: { imdb: 6.4, letterboxd: 3.44 },
    description: ""
  },

  {
    id: "ghost-elephants-2025",
    title: "Ghost Elephants",
    titleRu: "Слоны-призраки",
    year: 2025,
    poster: "posters/ghost-elephants-2025.jpg",
    srt: "subtitles/ghost-elephants-2025.srt",
    authors: ["tenshi"],
    ratings: { imdb: 7.0, letterboxd: 3.67 },
    description: ""
  },

  {
    id: "phantom-youth-2023",
    title: "Phantom Youth",
    titleRu: "Наш мир",
    year: 2023,
    poster: "posters/phantom-youth-2023.jpg",
    srt: "subtitles/phantom-youth-2023.srt",
    authors: ["AndreiStalker"],
    description: ""
  },

  {
    id: "johns-gone-2010",
    title: "John's Gone",
    titleRu: "Джон вышел",
    year: 2010,
    poster: "posters/johns-gone-2010.jpg",
    srt: "subtitles/johns-gone-2010.srt",
    authors: ["chacun"],
    ratings: { letterboxd: 3.32 },
    description: ""
  },

  {
    id: "all-thats-left-of-you-2025",
    title: "All That's Left of You",
    titleRu: "Всё, что осталось",
    year: 2025,
    poster: "posters/all-thats-left-of-you-2025.jpg",
    srt: "subtitles/all-thats-left-of-you-2025.srt",
    authors: ["jwrlbex"],
    ratings: { imdb: 7.8, letterboxd: 4.19 },
    description: ""
  },

  {
    id: "atropia-2025",
    title: "Atropia",
    titleRu: "Атропия",
    year: 2025,
    poster: "posters/atropia-2025.jpg",
    srt: "subtitles/atropia-2025.srt",
    authors: ["one", "chatAndalou"],
    award: true,
    ratings: { imdb: 5.6, letterboxd: 3.21 },
    description: ""
  },

  {
    id: "eephus-2024",
    title: "Eephus",
    titleRu: "Замирающий",
    year: 2024,
    poster: "posters/eephus-2024.jpg",
    srt: "subtitles/eephus-2024.srt",
    authors: ["genco"],
    ratings: { letterboxd: 3.67 },
    description: ""
  },

  {
    id: "islands-2025",
    title: "Islands",
    titleRu: "Острова",
    year: 2025,
    poster: "posters/islands-2025.jpg",
    srt: "subtitles/islands-2025.srt",
    authors: ["bazhenov"],
    ratings: { letterboxd: 3.24 },
    description: ""
  },

  {
    id: "papicha-2019",
    title: "Papicha",
    titleRu: "Чикуля (Лапочка)",
    year: 2019,
    poster: "posters/papicha-2019.jpg",
    srt: "subtitles/papicha-2019.srt",
    authors: ["notCloset"],
    ratings: { letterboxd: 3.91 },
    description: ""
  },

  {
    id: "frownland-2007",
    title: "Frownland",
    titleRu: "Хмурляндия",
    year: 2007,
    poster: "posters/frownland-2007.jpg",
    srt: "subtitles/frownland-2007.srt",
    authors: ["chacun"],
    ratings: { letterboxd: 3.67 },
    description: ""
  },

  {
    id: "the-ninth-configuration-1979",
    title: "The Ninth Configuration",
    titleRu: "Девятая конфигурация",
    year: 1979,
    poster: "posters/the-ninth-configuration-1979.jpg",
    srt: "subtitles/the-ninth-configuration-1979.srt",
    authors: ["blindSubs"],
    ratings: { imdb: 6.7, letterboxd: 3.58 },
    description: ""
  },

  {
    id: "her-story-2024",
    title: "Her Story",
    titleRu: "Её история",
    year: 2024,
    poster: "posters/her-story-2024.jpg",
    srt: "subtitles/her-story-2024.srt",
    authors: ["lazyCats"],
    ratings: { letterboxd: 3.92 },
    description: ""
  },

  {
    id: "tomorrows-joe-2011",
    title: "Tomorrow's Joe",
    titleRu: "Завтрашний Джо",
    year: 2011,
    poster: "posters/tomorrows-joe-2011.jpg",
    srt: "subtitles/tomorrows-joe-2011.srt",
    authors: ["deeffest"],
    description: ""
  },

  {
    id: "real-women-have-curves-2002",
    title: "Real Women Have Curves",
    titleRu: "Настоящие женщины всегда в теле",
    year: 2002,
    poster: "posters/real-women-have-curves-2002.jpg",
    srt: "subtitles/real-women-have-curves-2002.srt",
    authors: ["tuffetu"],
    award: true,
    ratings: { letterboxd: 4.01 },
    description: ""
  },

  {
    id: "suspended-time-2024",
    title: "Suspended Time",
    titleRu: "Вне времени",
    year: 2024,
    poster: "posters/suspended-time-2024.jpg",
    srt: "subtitles/suspended-time-2024.srt",
    authors: ["genco"],
    ratings: { imdb: 5.6, letterboxd: 2.96 },
    description: ""
  },

  {
    id: "david-and-lisa-1962",
    title: "David and Lisa",
    titleRu: "Дэвид и Лиза",
    year: 1962,
    poster: "posters/david-and-lisa-1962.jpg",
    srt: "subtitles/david-and-lisa-1962.srt",
    authors: ["genco"],
    ratings: { letterboxd: 3.70 },
    description: ""
  },

  {
    id: "hippo-2023",
    title: "Hippo",
    titleRu: "Хиппо",
    year: 2023,
    poster: "posters/hippo-2023.jpg",
    srt: "subtitles/hippo-2023.srt",
    authors: ["no_74"],
    ratings: { letterboxd: 3.40 },
    description: ""
  },

  {
    id: "rosebush-pruning-2026",
    title: "Rosebush Pruning",
    titleRu: "Обрезка розового куста",
    year: 2026,
    poster: "posters/rosebush-pruning-2026.jpg",
    srt: "subtitles/rosebush-pruning-2026.srt",
    authors: ["focs"],
    ratings: { imdb: 5.8, letterboxd: 2.5, rt: 17, metacritic: 45 },
    description: ""
  },

  {
    id: "you-dont-belong-here-2026",
    title: "You Don't Belong Here",
    titleRu: "Тебе здесь не место",
    year: 2026,
    poster: "posters/you-dont-belong-here-2026.jpg",
    srt: "subtitles/you-dont-belong-here-2026.srt",
    authors: ["alice"],
    ratings: { letterboxd: 3.55 },
    description: ""
  },

  {
    id: "the-moment-2026",
    title: "The Moment",
    titleRu: "Момент",
    year: 2026,
    poster: "posters/the-moment-2026.jpg",
    srt: "subtitles/the-moment-2026.srt",
    authors: ["one", "chatAndalou"],
    ratings: { imdb: 6.1, letterboxd: 3.4, rt: 66, metacritic: 53 },
    description: ""
  },

  {
    id: "the-disappearance-of-josef-mengele-2025",
    title: "The Disappearance of Josef Mengele",
    titleRu: "Исчезновение Йозефа Менгеле",
    year: 2025,
    poster: "posters/the-disappearance-of-josef-mengele-2025.jpg",
    srt: "subtitles/the-disappearance-of-josef-mengele-2025.srt",
    authors: ["chatAndalou"],
    ratings: { imdb: 7.3, letterboxd: 3.5 },
    description: ""
  },

  {
    id: "proud-2026",
    title: "Proud",
    titleRu: "Гордый",
    year: 2026,
    type: "series",
    poster: "posters/proud-2026.jpg",
    zip: "subtitles/proud-2026.zip",
    season: 1,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["focs"],
    ratings: { imdb: 7.4 },
    description: ""
  },

  {
    id: "sundays-2025",
    title: "Sundays",
    titleRu: "Воскресенья",
    year: 2025,
    poster: "posters/sundays-2025.jpg",
    srt: "subtitles/sundays-2025.srt",
    authors: ["vital"],
    award: true,
    ratings: { imdb: 7.9, letterboxd: 3.8 },
    description: ""
  },

  {
    id: "the-assessment-2024",
    title: "The Assessment",
    titleRu: "Оценка",
    year: 2024,
    poster: "posters/the-assessment-2024.jpg",
    srt: "subtitles/the-assessment-2024.srt",
    authors: ["scandi"],
    ratings: { imdb: 6.6, letterboxd: 3.5, rt: 83, metacritic: 62 },
    description: ""
  },

  {
    id: "human-resource-2025",
    title: "Human Resource",
    titleRu: "Человеческий ресурс",
    year: 2025,
    poster: "posters/human-resource-2025.jpg",
    srt: "subtitles/human-resource-2025.srt",
    authors: ["kleinzeit", "chatAndalou", "dark"],
    ratings: { imdb: 6.6, letterboxd: 3.5 },
    description: ""
  },

  {
    id: "nightborn-2026",
    title: "Nightborn",
    titleRu: "Ночью рождённый",
    year: 2026,
    poster: "posters/nightborn-2026.jpg",
    srt: "subtitles/nightborn-2026.srt",
    authors: ["subbedAf"],
    ratings: { imdb: 5.9, letterboxd: 2.7, rt: 74 },
    description: ""
  },

  {
    id: "leviticus-2026",
    title: "Leviticus",
    titleRu: "Левит",
    year: 2026,
    poster: "posters/leviticus-2026.jpg",
    srt: "subtitles/leviticus-2026.srt",
    authors: ["focs"],
    ratings: { imdb: 6.8, letterboxd: 3.7, rt: 92 },
    description: ""
  },

  {
    id: "wildcat-2023",
    title: "Wildcat",
    titleRu: "Дикая кошка",
    year: 2023,
    poster: "posters/wildcat-2023.jpg",
    srt: "subtitles/wildcat-2023.srt",
    authors: ["serpentarium"],
    ratings: { imdb: 5.8, letterboxd: 3.1, rt: 59, metacritic: 55 },
    description: ""
  },


  {
    id: "preparations-to-be-together-for-an-unknown-period-of-time-2020",
    title: "Preparations to Be Together for an Unknown Period of Time",
    titleRu: "Подготовка к совместной жизни на неопределённый срок",
    year: 2020,
    poster: "posters/preparations-to-be-together-for-an-unknown-period-of-time-2020.jpg",
    srt: "subtitles/preparations-to-be-together-for-an-unknown-period-of-time-2020.srt",
    authors: ["chatAndalou"],
    ratings: { imdb: 6.5, rt: 88, metacritic: 70 },
    description: ""
  },

  {
    id: "the-death-of-cinema-and-my-father-too-2020",
    title: "The Death of Cinema and My Father Too",
    titleRu: "Смерть кино и моего отца тоже",
    year: 2020,
    poster: "posters/the-death-of-cinema-and-my-father-too-2020.jpg",
    srt: "subtitles/the-death-of-cinema-and-my-father-too-2020.srt",
    authors: ["chatAndalou"],
    description: ""
  },

  {
    id: "mike-nick-nick-alice-2026",
    title: "Mike & Nick & Nick & Alice",
    titleRu: "Майк и Ник и Ник и Элис",
    year: 2026,
    poster: "posters/mike-nick-nick-alice-2026.jpg",
    srt: "subtitles/mike-nick-nick-alice-2026.srt",
    authors: ["dungeons"],
    ratings: { rt: 75, letterboxd: 3.0 },
    description: ""
  },

  {
    id: "the-mighty-nein-2025",
    title: "The Mighty Nein",
    titleRu: "Могучая девятка",
    year: 2025,
    type: "series",
    poster: "posters/the-mighty-nein-2025.jpg",
    zip: "subtitles/the-mighty-nein-2025.zip",
    season: 1,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["lebowski", "naruhinka"],
    ratings: { imdb: 8.5, metacritic: 80 },
    description: ""
  },

  {
    id: "blue-heron-2025",
    title: "Blue Heron",
    titleRu: "Голубая цапля",
    year: 2025,
    poster: "posters/blue-heron-2025.jpg",
    srt: "subtitles/blue-heron-2025.srt",
    authors: ["dark"],
    ratings: { imdb: 7.2, rt: 100, metacritic: 94 },
    description: ""
  },

  {
    id: "seven-winters-in-tehran-2023",
    title: "Seven Winters in Tehran",
    titleRu: "Семь зим в Тегеране",
    year: 2023,
    poster: "posters/seven-winters-in-tehran-2023.jpg",
    srt: "subtitles/seven-winters-in-tehran-2023.srt",
    authors: ["notCloset"],
    ratings: { imdb: 7.6, rt: 100 },
    description: ""
  },

  {
    id: "the-chronology-of-water-2025",
    title: "The Chronology of Water",
    titleRu: "Хронология воды",
    year: 2025,
    poster: "posters/the-chronology-of-water-2025.jpg",
    srt: "subtitles/the-chronology-of-water-2025.srt",
    authors: ["homoSubiens"],
    ratings: { rt: 91, letterboxd: 3.6 },
    description: ""
  },

  {
    id: "scary-movie-2026-g",
    title: "Scary Movie",
    titleRu: "Очень страшное кино",
    year: 2026,
    poster: "posters/scary-movie-2026-g.jpg",
    srt: "subtitles/scary-movie-2026-g.srt",
    authors: ["goodman"],
    ratings: { rt: 27, letterboxd: 2.4 },
    description: ""
  },

  {
    id: "scary-movie-2026-r",
    title: "Scary Movie",
    titleRu: "Очень страшное кино",
    year: 2026,
    poster: "posters/scary-movie-2026-r.jpg",
    srt: "subtitles/scary-movie-2026-r.srt",
    authors: ["ripley", "chatAndalou"],
    ratings: { rt: 27, letterboxd: 2.4 },
    description: ""
  },

  {
    id: "the-bear-2026",
    title: "The Bear",
    titleRu: "Медведь",
    year: 2026,
    type: "series",
    poster: "posters/the-bear-2026.jpg",
    zip: "subtitles/the-bear-2026.zip",
    season: 5,
    episodesAvailable: 8,
    episodesTotal: 8,
    authors: ["focs"],
    ratings: { imdb: 8.4, metacritic: 83 },
    award: true,
    description: ""
  },

  {
    id: "avatar-aang-the-last-airbender-2026",
    title: "Avatar Aang: The Last Airbender",
    titleRu: "Аватар Аанг: Последний маг воздуха",
    year: 2026,
    poster: "posters/avatar-aang-the-last-airbender-2026.jpg",
    srt: "subtitles/avatar-aang-the-last-airbender-2026.srt",
    authors: ["coolStory"],
    ratings: { imdb: 7.8, rt: 91 },
    description: ""
  },

  {
    id: "the-last-viking-2025",
    title: "The Last Viking",
    titleRu: "Последний викинг",
    year: 2025,
    poster: "posters/the-last-viking-2025.jpg",
    srt: "subtitles/the-last-viking-2025.srt",
    authors: ["one"],
    ratings: { imdb: 7.2, rt: 94 },
    description: ""
  },

  {
    id: "moss-freud-2025",
    title: "Moss & Freud",
    titleRu: "Мосс и Фрейд",
    year: 2025,
    poster: "posters/moss-freud-2025.jpg",
    srt: "subtitles/moss-freud-2025.srt",
    authors: ["noBetter"],
    ratings: { imdb: 5.4 },
    description: ""
  },

  {
    id: "backrooms-2026",
    title: "Backrooms",
    titleRu: "Закулисье",
    year: 2026,
    poster: "posters/backrooms-2026.jpg",
    srt: "subtitles/backrooms-2026.srt",
    authors: ["ripley", "summer"],
    ratings: { rt: 87 },
    description: ""
  },

  {
    id: "i-love-boosters-2026",
    title: "I Love Boosters",
    titleRu: "Я люблю бустеров",
    year: 2026,
    poster: "posters/i-love-boosters-2026.jpg",
    srt: "subtitles/i-love-boosters-2026.srt",
    authors: ["summer"],
    ratings: { imdb: 6.6, letterboxd: 3.8, rt: 92},
    description: ""
  },

  {
    id: "minions-monsters-2026",
    title: "Minions & Monsters",
    titleRu: "Миньоны и монстры",
    year: 2026,
    poster: "posters/minions-monsters-2026.jpg",
    srt: "subtitles/minions-monsters-2026.srt",
    authors: ["goodman"],
    ratings: { imdb: 6.4 },
    description: ""
  },

  {
    id: "ann-droid-2026",
    title: "Ann Droid",
    titleRu: "Энн Дроид",
    year: 2026,
    type: "series",
    poster: "posters/ann-droid-2026.jpg",
    zip: "subtitles/ann-droid-2026.zip",
    season: 1,
    episodesAvailable: 6,
    episodesTotal: 6,
    authors: ["wastedTime"],
    ratings: { imdb: 7.7 },
    description: ""
  },

  {
    id: "truly-naked-2026",
    title: "Truly Naked",
    titleRu: "Совсем голый",
    year: 2026,
    poster: "posters/truly-naked-2026.jpg",
    srt: "subtitles/truly-naked-2026.srt",
    authors: ["one"],
    ratings: { imdb: 6.4, letterboxd: 3.2 },
    description: ""
  },
  
  {
    id: "bitter-christmas-2026",
    title: "Bitter Christmas",
    titleRu: "Горькое Рождество",
    year: 2026,
    poster: "posters/bitter-christmas-2026.jpg",
    srt: "subtitles/bitter-christmas-2026.srt",
    authors: ["genco"],
    ratings: { imdb: 6.3 },
    description: ""
  },

  {
    id: "the-mandalorian-and-grogu-2026",
    title: "The Mandalorian and Grogu",
    titleRu: "Мандалорец и Грогу",
    year: 2026,
    poster: "posters/the-mandalorian-and-grogu-2026.jpg",
    srt: "subtitles/the-mandalorian-and-grogu-2026.srt",
    authors: ["lebowski"],
    ratings: { imdb: 6.8, rt: 65 },
    description: ""
  },

  {
    id: "the-invite-2026",
    title: "The Invite",
    titleRu: "Приглашение",
    year: 2026,
    poster: "posters/the-invite-2026.jpg",
    srt: "subtitles/the-invite-2026.srt",
    authors: ["dark"],
    ratings: { imdb: 7.6, rt: 96 },
    description: ""
  },

  {
    id: "how-to-divorce-during-the-war-2025",
    title: "How to Divorce During the War",
    titleRu: "Как развестись во время войны",
    year: 2025,
    poster: "posters/how-to-divorce-during-the-war-2025.jpg",
    srt: "subtitles/how-to-divorce-during-the-war-2025.srt",
    authors: ["alice"],
    ratings: { rt: 100 },
    award: true,
    description: ""
  },

  {
    id: "sweet-sixteen-2002",
    title: "Sweet Sixteen",
    titleRu: "Сладкие шестнадцать",
    year: 2002,
    poster: "posters/sweet-sixteen-2002.jpg",
    srt: "subtitles/sweet-sixteen-2002.srt",
    authors: ["genco"],
    ratings: { imdb: 7, letterboxd: 3.8, rt: 97, metacritic: 86 },
    award: true,
    description: ""
  },

  {
    id: "masters-of-the-universe-2026",
    title: "Masters of the Universe",
    titleRu: "Властелины вселенной",
    year: 2026,
    poster: "posters/masters-of-the-universe-2026.jpg",
    srt: "subtitles/masters-of-the-universe-2026.srt",
    authors: ["goodman"],
    ratings: { rt: 74, letterboxd: 3.2 },
    description: ""
  },

  {
    id: "rose-of-nevada-2026",
    title: "Rose of Nevada",
    titleRu: "Роза Невады",
    year: 2026,
    poster: "posters/rose-of-nevada-2026.jpg",
    srt: "subtitles/rose-of-nevada-2026.srt",
    authors: ["genco"],
    ratings: { imdb: 6.3, rt: 100, metacritic: 82 },
    description: ""
  },

  {
    id: "poor-cow-1967",
    title: "Poor Cow",
    titleRu: "Бедная корова",
    year: 1967,
    poster: "posters/poor-cow-1967.jpg",
    srt: "subtitles/poor-cow-1967.srt",
    authors: ["genco"],
    ratings: { imdb: 6.8, letterboxd: 3.6, rt: 50 },
    description: ""
  },

  {
    id: "love-streams-1984",
    title: "Love Streams",
    titleRu: "Потоки любви",
    year: 1984,
    poster: "posters/love-streams-1984.jpg",
    srt: "subtitles/love-streams-1984.srt",
    authors: ["genco"],
    ratings: { imdb: 7.6, letterboxd: 4.2, rt: 100 },
    award: true,
    description: ""
  },
];

// 15 вариантов рукописной стрелки, все указывают вниз (иконка скачивания)
const ARROWS = [
  '<path d="M8 2 C6 8,10 11,8 17 M4 13 C6 15,7 16,8 17 M12 13 C10 15,9 16,8 17"/>',
  '<path d="M9 2 C11 8,7 11,9 17 M5 12 C7 14,8 16,9 17 M13 13 C11 15,10 16,9 17"/>',
  '<path d="M8 3 C9 9,7 12,8 18 M4 14 C6 16,7 17,8 18 M12 14 C10 16,9 17,8 18"/>',
  '<path d="M9 2 C7 7,11 10,9 16 M6 12 C7 14,8 15,9 16 M12 12 C11 14,10 15,9 16"/>',
  '<path d="M8 2 C10 8,6 12,8 17 M5 13 C6 15,7 16,8 17 M11 12 C10 14,9 16,8 17"/>',
  '<path d="M9 3 C8 9,10 12,9 18 M5 14 C7 16,8 17,9 18 M13 13 C11 15,10 17,9 18"/>',
  '<path d="M8 2 C9 8,7 10,8 16 M4 12 C6 14,7 15,8 16 M12 11 C10 13,9 15,8 16"/>',
  '<path d="M9 3 C11 9,7 11,9 17 M6 13 C7 15,8 16,9 17 M13 12 C11 14,10 16,9 17"/>',
  '<path d="M8 2 C6 9,10 12,8 18 M4 13 C6 16,7 17,8 18 M12 14 C10 16,9 17,8 18"/>',
  '<path d="M9 2 C10 7,8 11,9 16 M5 12 C7 14,8 15,9 16 M13 11 C11 13,10 15,9 16"/>',
  '<path d="M8 3 C7 8,9 12,8 17 M4 13 C6 15,7 16,8 17 M12 12 C10 14,9 16,8 17"/>',
  '<path d="M9 2 C11 8,7 12,9 18 M5 14 C7 16,8 17,9 18 M13 13 C11 16,10 17,9 18"/>',
  '<path d="M8 2 C6 8,10 11,8 16 M4 12 C6 14,7 15,8 16 M12 11 C10 13,9 15,8 16"/>',
  '<path d="M9 3 C10 9,8 12,9 17 M5 13 C7 15,8 16,9 17 M13 12 C11 15,10 16,9 17"/>',
  '<path d="M8 2 C9 7,7 11,8 18 M4 14 C6 16,7 17,8 18 M12 13 C10 16,9 17,8 18"/>'
];

// Галочка, которая заменяет стрелку после завершения скачивания
const CHECK = '<path d="M3 10 L7 14 L14 4"/>';

// Маленькая иконка-стрелочка перед каждым автором в подписи (не путать со стрелкой скачивания)
const AUTHOR_ICON = '<path d="M2.5 2 v4.2 a2 2 0 0 0 2 2 h7"/><path d="M8.5 5.6 L11.5 8.2 L8.5 10.8"/>';

// --- Язык интерфейса: EN/РУ ---
// Переключатель живёт в #filters (рендерится из JS, стили переиспользует
// от .type-option — CSS не трогаем). Выбор хранится в localStorage.
// Правила: srt/zip/ass, имена авторов, названия рейтингов и содержимое
// полей FILMS (title/titleRu/description) не переводятся — только UI.
// Бейдж Director's cut переводится на русский через BADGE_RU.
// В РУ-режиме крупным идёт titleRu, оригинал — второй строкой (.title-orig).
const STRINGS = {
  en: {
    searchPlaceholder: "Search",
    searchAria: "Search",
    loadingMore: "Loading more...",
    films: "Films",
    series: "Series",
    award: "Award",
    typeGroup: "Type",
    awardGroup: "Award",
    year: "Year",
    allYears: "All years",
    author: "Author",
    allAuthors: "All authors",
    noAuthor: "No author",
    yearFind: "Type a year…",
    authorFind: "Type a name…",
    downloadSrt: "download srt",
    downloadZip: "download zip",
    downloadAss: "download ass",
    downloaded: "downloaded",
    downloadAria: (title, isZip) => `Download subtitles${isZip ? " (zip)" : ""}: ${title}`,
    video: "Video torrents",
    videoAria: "Find video torrents on trackers",
    copy: "Copy link",
    copied: "Copied",
    copyAria: "Copy link to this title",
    awardAria: "Award-winning title",
    countLine: (n) => `${n} titles now on the site`,
    introH1: "rusub — human-made subtitles. here collect russian subtitles that are translated and formatted by people",
    telegramLink: "telegram",
    faqWatchQ: "How do I watch a movie?",
    faqSteps: [
      "Download the subtitles from this website",
      "Use the video torrents button on the card — it searches trackers for you",
      "Place the subtitles file in the same folder as the movie",
      "Name both files the same way: <code>Film.mkv</code>, <code>Film.srt</code>",
      "Open the video — subtitles load automatically",
      "If not — enable them in player settings and select the <code>.srt</code> file"
    ],
    faqRatingsQ: "What do the rating colors mean?",
    faqNoteImdb: "Average viewer rating. Higher = more liked.",
    faqNoteLetterboxd: "Closer to 5 = higher rating.",
    faqNoteRt: "Percentage of positive critic reviews.",
    faqNoteMc: "Average critic score. Higher = better.",
    docTitle: "rusub — human-made subtitles",
    langGroup: "Language",
    subcompareL1: "compare",
    subcompareL2: "subtitles"
  },
  ru: {    searchPlaceholder: "Поиск",
    searchAria: "Поиск",
    loadingMore: "Загружаем ещё...",
    films: "Фильмы",
    series: "Сериалы",
    award: "Награда",
    typeGroup: "Тип",
    awardGroup: "Награда",
    year: "Год",
    allYears: "Все годы",
    author: "Автор",
    allAuthors: "Все авторы",
    noAuthor: "Без автора",
    yearFind: "Ввести год…",
    authorFind: "Ввести имя…",
    downloadSrt: "скачать srt",
    downloadZip: "скачать zip",
    downloadAss: "скачать ass",
    downloaded: "скачано",
    downloadAria: (title, isZip) => `Скачать субтитры${isZip ? " (zip)" : ""}: ${title}`,
    video: "Видео-торренты",
    videoAria: "Найти видео-торренты на трекерах",
    copy: "Скопировать",
    copied: "Скопировано",
    copyAria: "Скопировать ссылку на этот тайтл",
    awardAria: "Фильм с наградой",
    countLine: (n) => `на сайте уже ${n} тайтлов`,
    introH1: "rusub — субтитры, сделанные людьми. здесь собраны русские субтитры, переведённые и оформленные людьми",
    telegramLink: "телеграм",
    faqWatchQ: "Как посмотреть кино?",
    faqSteps: [
      "Скачай субтитры с этого сайта",
      "Нажми кнопку видео-торренты на карточке — она сама найдёт раздачу на трекерах",
      "Положи файл субтитров в одну папку с фильмом",
      "Назови оба файла одинаково: <code>Film.mkv</code>, <code>Film.srt</code>",
      "Открой видео — субтитры подключатся сами",
      "Если нет — включи их в настройках плеера и выбери файл <code>.srt</code>"
    ],
    faqRatingsQ: "Что означают цвета оценок?",
    faqNoteImdb: "Средняя оценка зрителей. Чем выше — тем больше нравится.",
    faqNoteLetterboxd: "Чем ближе к 5 — тем выше оценка.",
    faqNoteRt: "Процент положительных рецензий критиков.",
    faqNoteMc: "Средняя оценка критиков. Чем выше — тем лучше.",
    docTitle: "rusub — человеческие русские субтитры",
    langGroup: "Язык",
    subcompareL1: "сравнить",
    subcompareL2: "субтитры"
  }
};

function loadLang(){
  try{
    return localStorage.getItem("rusub-lang") || "en";
  }catch{
    return "en";
  }
}
let lang = loadLang() === "ru" ? "ru" : "en";
function t(key){
  return STRINGS[lang][key];
}
// Название, крупно показанное на карточке; в РУ-режиме — русское (с фолбэком).
function shownTitle(film){
  return (lang === "ru" && film.titleRu) ? film.titleRu : film.title;
}
const BADGE_RU = { "Director's cut": "Режиссёр. версия", "Updates soon": "Скоро обновим" };
function shownBadge(film){
  return (lang === "ru" && BADGE_RU[film.badge]) ? BADGE_RU[film.badge] : film.badge;
}

// Скачивается всегда только ОДИН сезон целиком (один zip), поэтому подпись
// всегда показывает "доступно/всего": "1s · 8/8e" (сезон 1, 8 из 8 серий).
function episodesLabel(film){
  if(film.type !== "series") return "";
  const parts = [];
  if(film.season) parts.push(`${film.season}s`);
  if(film.episodesAvailable != null && film.episodesTotal != null){
    parts.push(`${film.episodesAvailable}/${film.episodesTotal}e`);
  } else if(film.episodesTotal != null){
    parts.push(`${film.episodesTotal}e`);
  } else if(film.episodesAvailable != null){
    parts.push(`${film.episodesAvailable}e`);
  }
  return parts.join(" · ");
}

function escapeHtml(value){
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  }[c]));
}

// ЙЦУКЕН-раскладка: "vtl" (англ-раскладка) ⇒ "мед", "еру" (рус-раскладка) ⇒ "the".
// Поиск ищет и по исходному токену, и по обеим раскладкам — не зависит от языка ввода.
const LAYOUT_LAT_TO_CYR = {
  "q":"й","w":"ц","e":"у","r":"к","t":"е","y":"н","u":"г","i":"ш","o":"щ","p":"з","[":"х","]":"ъ",
  "a":"ф","s":"ы","d":"в","f":"а","g":"п","h":"р","j":"о","k":"л","l":"д",";":"ж","'":"э",
  "z":"я","x":"ч","c":"с","v":"м","b":"и","n":"т","m":"ь",",":"б",".":"ю","/":".","`":"ё"
};
const LAYOUT_CYR_TO_LAT = Object.fromEntries(
  Object.entries(LAYOUT_LAT_TO_CYR).map(([lat, cyr]) => [cyr, lat])
);

function translitLayout(text, toCyr){
  const map = toCyr ? LAYOUT_LAT_TO_CYR : LAYOUT_CYR_TO_LAT;
  let out = "";
  for(const ch of text) out += map[ch] || ch;
  return out;
}

// Приводит текст к виду, пригодному для сравнения: нижний регистр, без диакритики
// (ё→е, é→e) и без всей "мусорной" пунктуации — регистр/пробелы/скобки больше не мешают.
function normForSearch(s){
  return String(s ?? "")
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zа-я0-9]+/g, " ")
    .replace(/^\s+|\s+$/g, "");
}

// Все варианты, по которым токен может лечь на карточку
function searchCandidates(token){
  return [token, translitLayout(token, true), translitLayout(token, false)];
}

// Тот же поисковый корпус, что зашит в data-search карточки в makeCard, —
// для фильтрации на уровне данных (чанки грида).
function filmSearchText(film){
  return normForSearch([film.title, film.titleRu, film.year]
    .concat((film.authors || []).map(key => PEOPLE[key]?.label))
    .filter(Boolean).join(" "));
}

// Стабильный хэш строки — один и тот же фильм всегда получает один и тот же цвет.
function hashString(str){
  let h = 0;
  for(let i = 0; i < str.length; i++){
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

// Палитра постера — топ-3 оттенка по площади с весами (тот же подсчёт, что
// в scripts/paper.py): самые большие цветные зоны (то, что видит глаз),
// серый фон отсекается порогом насыщенности, бледная кожа/беж (15–45°,
// sat<90) — тоже фон, но УСЛОВНО: только если настоящего цвета меньше 5%
// пикселей (Яга → серый); иначе мелкие кожаные крошки (лица, руки, рамы)
// давят бумагу в коричневый: сносим кожаные бины меньше 15% от лучшего, а
// крупные тёплые поля (пустыня Blade Runner 2099) остаются. Плюс пол:
// бин меньше 1% пикселей — шум, а не зона. Пастель (светлота>=170,
// 40<=sat<64) — тоже цвет, иначе бледные заливки выпадают из градиента.
// Точечные исключения — через PINNED ниже (зеркально — PINNED в paper.py).
// Правила красоты (зеркально в paper.py): порог 5%, колпак доминанты 65%, тональные ступени
// порог 5%, колпак доминанты 65%, тональные ступени для одноцветных,
// серый градиент для ч/б; почти ч/б с крошками цвета (цветных <6%) +
// доминантный чёрный (тьмы >60%) — тоже красивый серый (Fool Night).
function posterPalette(img){
  try{
    // Точечные исключения: спорные постеры пиним вручную измеренными
    // значениями (алгоритм крошку кожи от крошки-акцента не отличает).
    const PINNED = {
      "kevin-can-f-k-himself-2022.jpg": {
        lights: ["hsl(208 51% 90%)", "hsl(321 45% 90%)", "hsl(212 46% 90%)"],
        darks: ["hsl(208 51% 32%)", "hsl(321 45% 32%)", "hsl(212 46% 32%)"],
        weights: [0.65, 0.25, 0.1]
      },
      "the-creator-2023.jpg": {
        lights: ["hsl(188 45% 90%)", "hsl(188 33% 85%)", "hsl(188 30% 80%)"],
        darks: ["hsl(188 45% 32%)", "hsl(188 45% 36%)", "hsl(188 45% 40%)"],
        weights: [0.33, 0.33, 0.33]
      },
      "the-room-next-door-2024.jpg": {
        lights: ["hsl(15 45% 90%)", "hsl(15 33% 85%)", "hsl(15 30% 80%)"],
        darks: ["hsl(15 45% 32%)", "hsl(15 45% 36%)", "hsl(15 45% 40%)"],
        weights: [0.33, 0.33, 0.33]
      },
      "poor-things-2023.jpg": {
        lights: ["hsl(201 45% 90%)", "hsl(8 45% 90%)", "hsl(8 45% 90%)"],
        darks: ["hsl(201 45% 32%)", "hsl(8 45% 32%)", "hsl(8 45% 32%)"],
        weights: [0.65, 0.17, 0.17]
      },
      "the-odyssey-2026.jpg": {
        lights: ["hsl(18 63% 90%)", "hsl(13 64% 90%)", "hsl(36 70% 90%)"],
        darks: ["hsl(18 63% 32%)", "hsl(13 64% 32%)", "hsl(36 70% 32%)"],
        weights: [0.65, 0.27, 0.08]
      },
      "drifting-laurent-2025.jpg": {
        lights: ["hsl(211 53% 90%)", "hsl(209 57% 90%)", "hsl(33 64% 90%)"],
        darks: ["hsl(211 53% 32%)", "hsl(209 57% 32%)", "hsl(33 64% 32%)"],
        weights: [0.6, 0.36, 0.04]
      },
      "fatherland-2026.jpg": {
        lights: ["hsl(0 0% 80%)", "hsl(0 0% 81%)", "hsl(0 0% 83%)"],
        darks: ["hsl(0 0% 20%)", "hsl(0 0% 21%)", "hsl(0 0% 23%)"],
        weights: [0.34, 0.33, 0.33]
      },
      "wicker-2026.jpg": {
        lights: ["hsl(213 25% 82%)", "hsl(213 25% 83%)", "hsl(213 25% 90%)"],
        darks: ["hsl(213 25% 22%)", "hsl(213 25% 24%)", "hsl(213 25% 32%)"],
        weights: [0.34, 0.33, 0.33]
      },
      "a-woman-under-the-influence-1974.jpg": {
        lights: ["hsl(19 45% 90%)", "hsl(88 45% 90%)", "hsl(226 45% 90%)"],
        darks: ["hsl(19 45% 32%)", "hsl(88 45% 32%)", "hsl(226 45% 32%)"],
        weights: [0.6, 0.25, 0.15]
      },
      "remake-2025.jpg": {
        lights: ["hsl(92 32% 90%)", "hsl(54 42% 90%)", "hsl(210 28% 90%)"],
        darks: ["hsl(92 32% 32%)", "hsl(54 42% 32%)", "hsl(210 28% 32%)"],
        weights: [0.55, 0.25, 0.2]
      },
      "club-kid-2026.jpg": {
        lights: ["hsl(338 52% 90%)", "hsl(18 68% 90%)", "hsl(46 72% 90%)"],
        darks: ["hsl(338 52% 44%)", "hsl(18 68% 45%)", "hsl(46 72% 44%)"],
        weights: [0.35, 0.35, 0.3]
      },
      "a-moment-of-innocence-1996.jpg": {
        lights: ["hsl(15 8% 82%)", "hsl(15 8% 82%)", "hsl(15 8% 86%)"],
        darks: ["hsl(15 8% 22%)", "hsl(15 8% 22%)", "hsl(15 8% 28%)"],
        weights: [0.34, 0.33, 0.33]
      },
      "paddington-the-musical-2025.jpg": {
        lights: ["hsl(52 65% 90%)", "hsl(3 70% 90%)", "hsl(232 70% 90%)"],
        darks: ["hsl(52 65% 32%)", "hsl(3 70% 32%)", "hsl(232 70% 32%)"],
        weights: [0.2, 0.15, 0.65]
      }
    };
    const _base = (img.currentSrc || img.src || "").split("/").pop().split("?")[0];
    if(PINNED[_base]) return PINNED[_base];
    const s = 24;
    const ratio = img.naturalHeight / img.naturalWidth;
    const h = Math.max(1, Math.round(s * ratio));
    const c = document.createElement("canvas");
    c.width = s; c.height = h;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0, s, h);
    const data = ctx.getImageData(0, 0, s, h).data;
    const bins = new Array(24);
    for(let i = 0; i < bins.length; i++) bins[i] = { n:0, r:0, g:0, b:0 };
    const lums = [];
    let sumR = 0, sumG = 0, sumB = 0;
    const rec = [];
    let nonskin = 0;
    let nDark = 0;
    for(let i = 0; i < data.length; i += 4){
      const r = data[i], g = data[i+1], b = data[i+2];
      const mx = Math.max(r,g,b), mn = Math.min(r,g,b);
      const lum = (mx + mn) / 2;
      lums.push(lum);
      sumR += r; sumG += g; sumB += b;
      const sat = mx - mn;
      // Только насыщенность: серый/белый/чёрный отсекаются, а яркие акценты
      // (R=255) и тёмные тени учитываются — итоговая светлота всё равно
      // фиксирована (90%/32%). Пастель (светлые, но не белые) — тоже цвет.
      const pastel = lum >= 170 && sat >= 40;
      if(sat < 64 && !pastel){ if(lum < 85) nDark++; continue; }
      const d = sat;
      let hue;
      if(d === 0) continue;
      if(mx === r) hue = ((g-b)/d) % 6;
      else if(mx === g) hue = (b-r)/d + 2;
      else hue = (r-g)/d + 4;
      hue *= 60;
      if(hue < 0) hue += 360;
      rec.push([hue, sat, r, g, b]);
      if(!(hue >= 15 && hue < 45 && sat < 90)) nonskin++;
    }
    // Кожа/беж — фон, только если настоящего цвета меньше 5% пикселей.
    // Иначе сносим только мелкие кожаные бины (<15% от лучшего).
    const skipSkin = nonskin / (c.width * c.height) < 0.05;
    for(const [hue, sat, r, g, b] of rec){
      if(skipSkin && hue >= 15 && hue < 45 && sat < 90) continue;
      const bin = bins[Math.min(23, Math.floor(hue/15))];
      bin.n++; bin.sat += sat; bin.r += r; bin.g += g; bin.b += b;
    }
    // RGB → оттенок/насыщенность — та же математика, что rgb_hs() в paper.py.
    // clamp=false — только для tint серых: нейтральное среднее даёт 0%.
    const hsOf = (r, g, b, clamp = true) => {
      const rr = r/255, gg = g/255, bbb = b/255;
      const mx = Math.max(rr,gg,bbb), mn = Math.min(rr,gg,bbb);
      const l = (mx+mn)/2, d = mx-mn;
      let hue, sv;
      if(d === 0) return [0, clamp ? 45 : 0];
      sv = l > 0.5 ? d/(2-mx-mn) : d/(mx+mn);
      if(mx === rr) hue = ((gg-bbb)/d) % 6;
      else if(mx === gg) hue = (bbb-rr)/d + 2;
      else hue = (rr-gg)/d + 4;
      hue *= 60; if(hue < 0) hue += 360;
      const raw = Math.round(sv * 1.1 * 100);
      return [Math.round(hue), clamp ? Math.round(Math.min(0.7, Math.max(0.45, sv * 1.1)) * 100) : raw];
    };
    // Ч/б постер: серый градиент тени → света + tint среднего цвета.
    // tint от настоящей насыщенности: нейтраль — чистый серый, холодный
    // оттенок сохраняется. Тёплый tint грязнит — душим до нейтрали.
    const grayTones = (sorted, avg) => {
      const at = q => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))];
      const [h, s] = hsOf(avg[0], avg[1], avg[2], false);
      const tint = (h >= 10 && h < 75) ? Math.min(8, s) : Math.min(25, s);
      const picks = [at(0.15), at(0.5), at(0.85)];
      return {
        lights: picks.map(p => `hsl(${h} ${tint}% ${80 + Math.round(p * 16 / 255)}%)`),
        darks: picks.map(p => `hsl(${h} ${tint}% ${20 + Math.round(p * 20 / 255)}%)`),
        weights: [0.34, 0.33, 0.33]
      };
    };
    // Ранжирование по площади: самая большая цветная зона побеждает.
    let scored = bins.map((b, i) => [b.n, i, b]).filter(([n]) => n);
    if(scored.length){
      const best0 = scored.reduce((m, [n]) => Math.max(m, n), 0);
      const crumb = c.width * c.height * 0.01; // меньше 1% — не зона, а шум
      scored = scored
        .filter(([n, i]) => n >= crumb && !(i * 15 + 7.5 >= 15 && i * 15 + 7.5 < 45 && n < best0 * 0.15))
        .map(([n, , b]) => [n, b]);
    }
    const totalPx = c.width * c.height;
    const coloredShare = rec.length / totalPx;
    const darkShare = nDark / totalPx;
    if(!scored.length || (coloredShare < 0.06 && darkShare > 0.60)){
      const n = lums.length;
      return grayTones([...lums].sort((a, b) => a - b), [sumR / n, sumG / n, sumB / n]);
    }
    scored.sort((a, b) => b[0] - a[0]);
    const bestCount = scored[0][0];
    const top = scored.slice(0, 3).filter(([s]) => s >= bestCount * 0.05);
    while(top.length < 3) top.push(top[top.length - 1]);
    const total = top.reduce((acc, [s]) => acc + s, 0);
    let weights = top.map(([s]) => Math.round(s / total * 100) / 100);
    // Колпак красоты: доминанта не шире 65% — градиент виден даже на почти
    // одноцветных постерах, остаток делят второй и третий цвета.
    if(weights[0] > 0.65){
      const rest = weights[1] + weights[2];
      if(rest > 0) weights = [0.65,
        Math.round(0.35 * weights[1] / rest * 100) / 100,
        Math.round(0.35 * weights[2] / rest * 100) / 100];
    }
    // Схлопнувшаяся в один оттенок тройка: тот же оттенок, ступени по
    // насыщенности/светлоте — градиент есть везде, выдуманных цветов нет.
    if(top[0][1] === top[1][1] && top[1][1] === top[2][1]){
      const single = top[0][1];
      const [h, s] = hsOf(single.r / single.n, single.g / single.n, single.b / single.n);
      const s2 = Math.max(30, s - 12), s3 = Math.max(30, s - 18);
      return {
        lights: [`hsl(${h} ${s}% 90%)`, `hsl(${h} ${s2}% 85%)`, `hsl(${h} ${s3}% 80%)`],
        darks: [`hsl(${h} ${s}% 32%)`, `hsl(${h} ${s}% 36%)`, `hsl(${h} ${s}% 40%)`],
        weights
      };
    }
    const binTones = ([, bin]) => {
      const [h, s] = hsOf(bin.r / bin.n, bin.g / bin.n, bin.b / bin.n);
      // Бумага единая (тёмная) для обеих тем — 32%: белый текст читается,
      // на ховере белый + difference даёт читаемость на любом фото.
      return { light: `hsl(${h} ${s}% 90%)`, dark: `hsl(${h} ${s}% 32%)` };
    };
    const toned = top.map(binTones);
    return {
      lights: toned.map(x => x.light),
      darks: toned.map(x => x.dark),
      weights
    };
  }catch{ return null; }
}

// Мягкий градиент-«бумага» из топ-3 цветов: главный доминирует (но не шире 65%,
// остаток — вторым/третьим). Переход начинается раньше середины плашки
// (55% веса) и тянется до середины переходной зоны — стыки мягче, чем
// встык, но без растянутой серой середины. Стопы — из весов (paper.json
// или canvas). Вариант — один из 16 (8 углов × обычный/развёрнутый), по хэшу
// названия: градиенты разные на разных карточках, но стабильны для одного
// фильма. shift — редкий сдвиг от анти-повтора соседей (см. refreshGrid).
const PAPER_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const PAPER_VARIANTS = 16;
function paperVariant(seed, shift){
  return (hashString(seed || "") + (shift || 0)) % PAPER_VARIANTS;
}
function paperGradient(colors, weights, seed, shift){
  const w = (weights && weights.length === 3) ? weights : [1, 0, 0];
  let p1 = Math.min(100, Math.round(w[0] * 100));
  let p2 = Math.min(100, Math.max(p1, Math.round((w[0] + w[1]) * 100)));
  // B-вариант: плоская плашка короче (55% веса), второй цвет раньше.
  const q = Math.round((p1 + p2) / 2);
  p1 = Math.round(p1 * 0.55);
  p2 = q;
  if(p2 <= p1) p2 = Math.min(100, p1 + 1);
  let [c1, c2, c3] = colors;
  const v = paperVariant(seed, shift);
  const ang = PAPER_ANGLES[v % 8];
  if(v >= 8){ // развёрнутый: зеркалим порядок и стопы
    [c1, c2, c3] = [c3, c2, c1];
    const q1 = 100 - p2, q2 = 100 - p1;
    p1 = q1; p2 = q2;
  }
  return `linear-gradient(${ang}deg, ${c1} 0%, ${c1} ${p1}%, ${c2} ${p2}%, ${c3} 100%)`;
}

// Общий рендер блока рейтингов под постером.
function fmt(n){ return Number.isInteger(n) && n >= 0 && n < 10 ? n.toFixed(1) : n; }
// Ширина заливки бара: значение / максимум шкалы (imdb — 10, letterboxd — 5, rt/mc — 100).
function ratingFill(v, max){ const n = Number(v); if(!Number.isFinite(n)) return "0%"; return Math.min(100, Math.max(0, n / max * 100)).toFixed(1) + "%"; }
function renderRatings(ratings){
  if(!ratings) return "";
  return `<div class="ratings">
      ${ratings.imdb != null ? `<span class="rating rating-imdb" style="--fill:${ratingFill(ratings.imdb, 10)}"><span class="rating-text">${fmt(ratings.imdb)}</span></span>` : ""}
      ${ratings.letterboxd != null ? `<span class="rating rating-letterboxd" style="--fill:${ratingFill(ratings.letterboxd, 5)}"><span class="rating-text">${Number(ratings.letterboxd).toFixed(1)}</span></span>` : ""}
      ${ratings.rt != null ? `<span class="rating rating-rt" style="--fill:${ratingFill(ratings.rt, 100)}"><span class="rating-text">${fmt(ratings.rt)}</span></span>` : ""}
      ${ratings.metacritic != null ? `<span class="rating rating-metacritic" style="--fill:${ratingFill(ratings.metacritic, 100)}"><span class="rating-text">${fmt(ratings.metacritic)}</span></span>` : ""}
    </div>`;
}

// Трекеры для поиска рипа: label — название, url(q) — ссылка на поиск
// по запросу q (название фильма + год, уже закодировано encodeURIComponent).
const TRACKERS = [
  { label: "RuTracker", url: q => `https://rutracker.org/forum/tracker.php?nm=${q}` },
  { label: "Rutor",     url: q => `https://rutor.info/search/${q}` },
  { label: "TheRarBg",  url: q => `https://therarbg.com/get-posts/keywords:${q}/` },
  { label: "Ext.to",    url: q => `https://ext.to/browse/?q=${q}` },
  { label: "BT4G",      url: q => `https://bt4gprx.com/search?q=${q}` },
];

function makeCard(film, i, shift){
  const arrow = ARROWS[hashString(film.title + i) % ARROWS.length];
  const isSeries = film.type === "series";
  const downloadPath = isSeries ? (film.zip || "") : (film.srt || "");
  const downloadLabel = isSeries ? t("downloadZip") : (film.srt || "").endsWith(".ass") ? t("downloadAss") : t("downloadSrt");
  const episodes = episodesLabel(film);
  // В РУ-режиме крупно — только русское название (titleRu есть у всех тайтлов).
  const cardTitle = shownTitle(film);

  const metaLinks = (film.authors || [])
    .map(key => PEOPLE[key])
    .filter(Boolean)
    .map(p => p.href
      ? `<a class="meta-link" href="${escapeHtml(p.href)}" target="_blank" rel="noopener noreferrer"><svg class="meta-icon" viewBox="0 0 14 14" aria-hidden="true">${AUTHOR_ICON}</svg><span class="meta-link-text">${escapeHtml(p.label)}</span></a>`
      : `<span class="meta-author"><svg class="meta-icon" viewBox="0 0 14 14" aria-hidden="true">${AUTHOR_ICON}</svg><span class="meta-author-label">${escapeHtml(p.label)}</span></span>`)
    .join("");

  const ratingsHtml = renderRatings(film.ratings);
  const dlQuery = encodeURIComponent(`${film.title} ${film.year}`);
  const dlHtml = `
    <div class="dl-wrap">
      <button type="button" class="dl-row" aria-haspopup="true" aria-expanded="false" aria-label="${escapeHtml(t("videoAria"))}">
        <span class="dl-row-label">${escapeHtml(t("video"))}</span>
        <svg class="dl-row-arrow" viewBox="0 0 14 14" aria-hidden="true"><path d="M3.6 10.4 L10.4 3.6 M4.4 3.6 H10.4 V9.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <div class="dl-pop">
        ${TRACKERS.map(t => `<a class="dl-pop-link" href="${t.url(dlQuery)}" target="_blank" rel="noopener noreferrer">${t.label}</a>`).join("")}
      </div>
    </div>`;
  const copyHtml = `
    <div class="copy-wrap">
      <button type="button" class="copy-row" data-copy-id="${escapeHtml(film.id)}" aria-label="${escapeHtml(t("copyAria"))}" title="${escapeHtml(t("copyAria"))}">
        <span class="copy-row-label">${escapeHtml(t("copy"))}</span>
        <svg class="copy-row-icon" viewBox="0 0 14 14" aria-hidden="true"><path d="M5.5 5.5h6v6h-6z M8.5 5.5v-3h-6v6h3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
    </div>`;

  const searchText = filmSearchText(film);

  const stackLayers = isSeries
    ? `<span class="stack-layer l2" aria-hidden="true"></span><span class="stack-layer l1" aria-hidden="true"></span>`
    : "";

  // Цвет красится сразу из предрасчёта (paper.json) — ждать картинку не надо.
  // Бумага единая для обеих тем: всегда тёмный вариант (paper[1]), текст белый.
  const paper = (typeof cachedPaper !== "undefined" && cachedPaper?.[film.poster]) || null;
  const paperStyle = paper ? `;--paper:${paperGradient(paper[1], paper[2], film.title, shift)}` : "";
  return `
  <article class="card" id="${escapeHtml(film.id)}" data-vshift="${shift || 0}" data-search="${escapeHtml(searchText)}" data-year="${film.year}" data-type="${isSeries ? 'series' : 'movie'}" data-award="${film.award ? '1' : ''}" data-authors="${escapeHtml((film.authors || []).join(' '))}" style="--poster:url('${escapeHtml(film.poster)}')${paperStyle}">
    ${stackLayers}
    <button class="poster-button" type="button"
      aria-label="${escapeHtml(t("downloadAria")(cardTitle, isSeries))}"
      data-file="${escapeHtml(downloadPath)}"
      data-title="${escapeHtml(film.title)}">
      <img class="poster-image" loading="${i < 12 ? "eager" : "lazy"}"${i < 6 ? ' fetchpriority="high"' : ""} decoding="async" src="${escapeHtml(film.poster)}" alt="" aria-hidden="true">
      <span class="poster-content">
        <span class="year">${film.year}</span>
        ${episodes ? `<span class="episodes">${escapeHtml(episodes)}</span>` : ""}
        ${film.badge ? `<span class="badge">${escapeHtml(shownBadge(film))}</span>` : ""}
        ${film.ai ? `<span class="ai-badge">AI-assisted</span>` : ""}

        <span class="title-wrap">
          ${film.award ? `<span class="award-icon" aria-label="${escapeHtml(t("awardAria"))}"></span>` : ""}
          <span class="title">${escapeHtml(cardTitle)}</span>
        </span>
      </span>
      <span class="download" aria-hidden="true">
        <span class="download-label">${downloadLabel}</span>
        <svg class="download-arrow" viewBox="0 0 17 20" aria-hidden="true">${arrow}</svg>
      </span>
    </button>

    <div class="meta">
      ${ratingsHtml}
      <div class="meta-actions">
        ${dlHtml}
        ${copyHtml}
      </div>
      ${metaLinks}
    </div>
    ${film.description ? `<p class="description">${escapeHtml(film.description)}</p>` : ""}
  </article>`;
}

// Подтягивает автообновляемые оценки (imdb/rt/metacritic из ratings.json,
// см. README-ratings.md) и накладывает их поверх того, что руками вписано
// в FILMS — letterboxd этот файл никогда не трогает, он туда просто не
// попадает при автосборке.
async function loadAutoRatings(){
  try{
    const res = await fetch("ratings.json", { cache: "no-store" });
    if(!res.ok) return {};
    return await res.json();
  }catch{
    return {};
  }
}

// Предрасчитанные палитры «бумаги» (paper.json — топ-3 оттенка + веса, генерится
// скриптом из постеров тем же алгоритмом, что и posterPalette): карточка красится
// мягким градиентом мгновенно, не дожидаясь загрузки картинки и canvas.
// Нет записи — сработает canvas.
async function loadPaper(){
  try{
    const res = await fetch("paper.json", { cache: "no-store" });
    if(!res.ok) return {};
    return await res.json();
  }catch{
    return {};
  }
}

function attachDownloadHandlers(){
  document.querySelectorAll(".poster-button").forEach((button) => {
    if (!button.querySelector(".download-arrow")) return;
    // Чанки догружаются позже — повторный вызов не должен вешать дубли.
    if(button.dataset.dlBound) return;
    button.dataset.dlBound = "1";
    
    const card = button.closest(".card");
    const arrowSvg = button.querySelector(".download-arrow");
    const label = button.querySelector(".download-label");
    const originalArrow = arrowSvg.innerHTML;
    const originalLabel = label.textContent;
    const filePath = button.dataset.file;

    button.addEventListener("click", () => {
      if(card.classList.contains("downloaded")) return;

      if(!filePath){
        console.warn(`У «${button.dataset.title}» не указан файл для скачивания (поле "srt"/"zip" в FILMS).`);
        return;
      }

      // Реальный файл из папки subtitles/ — путь берётся из film.srt (или film.zip у сериала).
      const a = document.createElement("a");
      a.href = filePath;
      a.download = filePath.split("/").pop();
      document.body.appendChild(a);
      a.click();
      a.remove();

      card.classList.add("downloaded");
      arrowSvg.innerHTML = CHECK;
      label.textContent = t("downloaded");
      card.classList.add("bounce");

      card.addEventListener("animationend", function onBounce(e){
        if(e.animationName !== "cardBounce") return;
        card.classList.remove("bounce");
        card.removeEventListener("animationend", onBounce);
      });

      setTimeout(() => {
        card.classList.remove("downloaded");
        arrowSvg.innerHTML = originalArrow;
        label.textContent = originalLabel;
      }, 2000);
    });
  });
}

// Кнопка «Скопировать»: кладёт в буфер прямую ссылку на тайтл (/#id),
// хэш страницы тоже обновляет (без прыжка), 2 секунды показывает «Скопировано».
function attachCopyHandlers(){
  document.querySelectorAll(".copy-row").forEach((button) => {
    if(button.dataset.copyBound) return;
    button.dataset.copyBound = "1";

    const label = button.querySelector(".copy-row-label");

    button.addEventListener("click", async () => {
      const id = button.dataset.copyId;
      if(!id) return;
      const url = location.origin + "/" + id;
      try{
        await navigator.clipboard.writeText(url);
      }catch{
        const ta = document.createElement("textarea");
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        try{ document.execCommand("copy"); }catch{}
        ta.remove();
      }
      try{ history.replaceState(null, "", "#" + id); }catch{}

      label.textContent = t("copied");
      button.classList.add("is-copied");
      setTimeout(() => {
        label.textContent = t("copy");
        button.classList.remove("is-copied");
      }, 2000);
    });
  });
}

// Дип-линк /#id: сбросить фильтры (карточку мог скрывать поиск),
// дорисовать чанки до нужной, проскроллить и подсветить.
function revealDeepLinkTarget(){
  const raw = (location.hash || "").replace(/^#/, "");
  if(!raw) return;
  let id = raw;
  try{ id = decodeURIComponent(raw); }catch{}
  const known = FILMS.some(f => f.id === id);
  if(!known) return; // такого тайтла нет — молча игнорируем
  filterState.author = "";
  filterState.year = "";
  filterState.type = "";
  filterState.award = "";
  filterState.q = "";
  // Только syncFilterUI, НЕ renderFilters: фильтры уже в DOM, узлы #search
  // и .filter-find переживают со своими слушателями. renderFilters пересоздал
  // бы их без слушателей — и поиск молча умирал (баг: страница, открытая
  // по /#id-ссылке из телеграма, с неработающим поиском).
  syncFilterUI();
  refreshGrid();
  let guard = 0;
  while(!document.getElementById(id) && gridRendered < gridList.length && guard++ < 100){
    renderGridChunk();
  }
  const el = document.getElementById(id);
  if(!el) return;
  el.scrollIntoView({ block: "center" });
  el.classList.add("is-target");
  setTimeout(() => el.classList.remove("is-target"), 10000);
}
// Постер грузится лениво → когда кадр пришёл, из него берём главный цвет
// и ставим единый тёмный вариант "бумаги" карточки (один для обеих тем OS).
function attachPaperColors(){
  document.querySelectorAll(".card .poster-image").forEach(img => {
    // Повторный вызов после догрузки чанка — старые узлы пропускаем.
    if(img.dataset.paperBound) return;
    img.dataset.paperBound = "1";
    // Цвет уже вшит инлайном из paper.json — canvas не нужен.
    const card = img.closest(".card");
    if(card && card.style.getPropertyValue("--paper")) return;
    if(img.complete && img.naturalWidth){
      applyPaper(img);
      return;
    }
    img.addEventListener("load", () => applyPaper(img), { once:true });
  });
}
let warnedFileScheme = false;
function applyPaper(img){
  const p = posterPalette(img);
  if(!p){
    if(!warnedFileScheme && location.protocol === "file:"){
      warnedFileScheme = true;
      console.warn("rusub: цвета карточек не считаются через file:// — открой сайт через http://localhost (python3 -m http.server).");
    }
    return;
  }
  const card = img.closest(".card");
  const seed = card?.querySelector(".poster-button")?.dataset.title || "";
  const shift = Number(card?.dataset.vshift || 0);
  if(card) card.style.setProperty("--paper", paperGradient(p.darks, p.weights, seed, shift));
}

const CHEVRON = '<svg class="chevron" viewBox="0 0 12 8" aria-hidden="true"><path d="M1.5 2 L6 6.2 L10.5 2"/></svg>';

// Списки для выпадающих списков собираются сами из реальных данных —
// год/автор берутся только те, что реально встречаются в FILMS, руками
// ничего вести не нужно.
// Состояние фильтров живёт на уровне модуля, чтобы переключение языка
// (полный перерендер) его не сбрасывало.
const filterState = { author: "", year: "", type: "", award: "", q: "" };
function renderFilters(){
  const years = [...new Set(
    FILMS
      .map(f => f.year)
      .filter(year => year != null)
  )].sort((a, b) => b - a);

  const authorCounts = {};
  FILMS.forEach(f => (f.authors || []).forEach(k => { authorCounts[k] = (authorCounts[k] || 0) + 1; }));

  const yearCounts = {};
  FILMS.forEach(f => { if(f.year != null) yearCounts[f.year] = (yearCounts[f.year] || 0) + 1; });

  const authorKeys = Object.keys(authorCounts);
  const authors = authorKeys
    .map(key => ({ key, label: PEOPLE[key]?.label }))
    .filter(a => a.label)
    .sort((a, b) => a.label.localeCompare(b.label, "en"));

  const noAuthorCount = FILMS.filter(f => !(f.authors || []).length).length;

  const authorOptions = authors
    .map(a => `<button type="button" class="filter-option" data-filter="author" data-value="${escapeHtml(a.key)}"><span class="filter-count">${authorCounts[a.key]}</span><span class="filter-option-label">${escapeHtml(a.label)}</span></button>`)
    .join("");

  const yearOptions = years
    .map(y => `<button type="button" class="filter-option" data-filter="year" data-value="${y}"><span class="filter-count">${yearCounts[y]}</span><span class="filter-option-label">${y}</span></button>`)
    .join("");

  document.getElementById("filters").innerHTML = `
    <input type="search" id="search" class="search" placeholder="${escapeHtml(t("searchPlaceholder"))}" aria-label="${escapeHtml(t("searchAria"))}" autocomplete="off">

    <div class="type-toggle" role="group" aria-label="${escapeHtml(t("typeGroup"))}">
      <button type="button" class="type-option" data-filter="type" data-value="movie">${escapeHtml(t("films"))}</button>
      <button type="button" class="type-option" data-filter="type" data-value="series">${escapeHtml(t("series"))}</button>
    </div>

    <div class="type-toggle" role="group" aria-label="${escapeHtml(t("awardGroup"))}">
      <button type="button" class="type-option" data-filter="award" data-value="true">${escapeHtml(t("award"))}</button>
    </div>

    <details class="filter filter-year" id="filter-year">
      <summary><span class="filter-label">${escapeHtml(t("year"))}</span>${CHEVRON}</summary>
      <div class="filter-menu">
        <div class="filter-sticky">
          <input type="search" class="filter-find" data-find="year" placeholder="${escapeHtml(t("yearFind"))}" aria-label="${escapeHtml(t("yearFind"))}" autocomplete="off">
          <button type="button" class="filter-option is-active" data-filter="year" data-value="">${escapeHtml(t("allYears"))}</button>
        </div>
        ${yearOptions}
      </div>
    </details>

    <details class="filter filter-author" id="filter-author">
      <summary><span class="filter-label">${escapeHtml(t("author"))}</span>${CHEVRON}</summary>
      <div class="filter-menu">
        <div class="filter-sticky">
          <input type="search" class="filter-find" data-find="author" placeholder="${escapeHtml(t("authorFind"))}" aria-label="${escapeHtml(t("authorFind"))}" autocomplete="off">
          <button type="button" class="filter-option is-active" data-filter="author" data-value="">${escapeHtml(t("allAuthors"))}</button>
        </div>
        <button type="button" class="filter-option" data-filter="author" data-value="__none"><span class="filter-count">${noAuthorCount}</span><span class="filter-option-label">${escapeHtml(t("noAuthor"))}</span></button>
        ${authorOptions}
      </div>
    </details>
  `;
  syncFilterUI();
}

// Возвращает отрендеренные фильтры к текущему состоянию (после перерендера
// при смене языка): текст поиска, активные кнопки, подписи Year/Author.
function syncFilterUI(){
  const search = document.getElementById("search");
  if(search){
    search.value = filterState.q || "";
    search.classList.toggle("is-active", Boolean(filterState.q));
  }
  // Поля быстрого поиска переживают смену состояния (их узлы не
  // пересоздаются) — сбросить текст и сужение списка.
  document.querySelectorAll(".filter-find[data-find]").forEach(input => {
    if(input.value) input.value = "";
    const menu = input.closest(".filter-menu");
    if(menu) menu.querySelectorAll(".filter-option").forEach(b => { b.hidden = false; });
  });
  document.querySelectorAll('.type-option[data-filter="type"], .type-option[data-filter="award"]').forEach(b => {
    b.classList.toggle("is-active", filterState[b.dataset.filter] === b.dataset.value);
  });
  document.querySelectorAll(".filter .filter-option[data-filter]").forEach(b => {
    b.classList.toggle("is-active", (filterState[b.dataset.filter] || "") === b.dataset.value);
  });
  const yearDetails = document.getElementById("filter-year");
  if(yearDetails){
    yearDetails.querySelector(".filter-label").textContent = filterState.year || t("year");
    yearDetails.classList.toggle("is-active", Boolean(filterState.year));
  }
  const authorDetails = document.getElementById("filter-author");
  if(authorDetails){
    authorDetails.querySelector(".filter-label").textContent =
      (filterState.author === "__none" ? t("noAuthor") : (filterState.author && PEOPLE[filterState.author]?.label)) || t("author");
    authorDetails.classList.toggle("is-active", Boolean(filterState.author));
  }
}

// Сетка рисуется чанками (бесконечный скролл без кнопки): первый чанк сразу,
// остальные — через IntersectionObserver на #sentinel с запасом 800px, так что
// человек просто скроллит, а "Loading more..." виден лишь на медленной сети.
const GRID_CHUNK = 40;
let cachedCards = null;
let gridList = [];
let gridRendered = 0;
let gridObserver = null;

// Та же логика, что раньше жила в applyCardFilters на DOM-узлах, но на данных:
// скрытые раньше карточками фильтры теперь просто не попадают в gridList.
function entryMatches(entry, state, tokenVariants){
  const film = entry.film;
  const matchesAuthor = !state.author ||
    (state.author === "__none" ? (film.authors || []).length === 0 : ((film.authors || []).includes(state.author)));
  const matchesYear = !state.year || String(film.year ?? "") === state.year;
  const matchesType = !state.type || (film.type === "series" ? "series" : "movie") === state.type;
  const matchesAward = !state.award || Boolean(film.award);
  // Каждый токен запроса должен лечь на карточку хоть одним из вариантов
  // (сам токен или ЙЦУКЕН-варианты) — так работают и "медведь 2026",
  // и "медведь (2026)", и ввод с пробелом/скобками.
  const matchesQ = tokenVariants.every(variants => variants.some(v => entry.search.includes(v)));
  return matchesAuthor && matchesYear && matchesType && matchesAward && matchesQ;
}

// Пересчитать отфильтрованный список и показать первый чанк.
function refreshGrid(){
  if(gridObserver){ gridObserver.disconnect(); gridObserver = null; }
  const state = filterState;
  const qTokens = normForSearch(state.q || "").split(" ").filter(Boolean);
  const tokenVariants = qTokens.map(token => searchCandidates(token).filter(v => v));
  gridList = [];
  let prevVariant = -1;
  FILMS.forEach((film, gi) => {
    const entry = { film, gi, search: filmSearchText(film) };
    if(!entryMatches(entry, state, tokenVariants)) return;
    // Соседи не повторяются: если вариант совпал с предыдущим — сдвигаем.
    // База детерминирована хэшем названия, сдвиг редок и только визуальный.
    // Ручной override: film.shift задаёт стартовый поворот (только угол,
    // цвета не трогает) — напр. Society of the Snow: shift 13 = 90° mirrored.
    let shift = film.shift || 0, variant = paperVariant(film.title, shift);
    if(variant === prevVariant){ shift += 1; variant = paperVariant(film.title, shift); }
    prevVariant = variant;
    entry.html = makeCard(film, gi, shift);
    if(entry.html) gridList.push(entry);
  });
  gridRendered = 0;
  document.getElementById("grid").innerHTML =
    `<div class="sentinel" id="sentinel"><span class="sentinel-text">${escapeHtml(t("loadingMore"))}</span></div>`;
  renderGridChunk();
  setupGridObserver();
  cachedCards = document.querySelectorAll(".card");
}

// Дорисовать следующий чанк перед сентинелом.
function renderGridChunk(){
  const sentinel = document.getElementById("sentinel");
  const next = gridList.slice(gridRendered, gridRendered + GRID_CHUNK);
  if(!next.length){ updateSentinel(); return; }
  const html = next.map(e => e.html).join("");
  if(sentinel) sentinel.insertAdjacentHTML("beforebegin", html);
  else document.getElementById("grid").insertAdjacentHTML("beforeend", html);
  gridRendered += next.length;
  attachDownloadHandlers();
  attachCopyHandlers();
  attachPaperColors();
  fitTitles();
  cachedCards = document.querySelectorAll(".card");
  updateSentinel();
}

// Сентинел больше не нужен, когда всё нарисовано.
function updateSentinel(){
  if(gridRendered >= gridList.length){
    if(gridObserver){ gridObserver.disconnect(); gridObserver = null; }
    const sentinel = document.getElementById("sentinel");
    if(sentinel) sentinel.remove();
  }
}

function setupGridObserver(){
  const sentinel = document.getElementById("sentinel");
  if(!sentinel || gridRendered >= gridList.length){ updateSentinel(); return; }
  gridObserver = new IntersectionObserver((entries) => {
    if(entries.some(e => e.isIntersecting)) renderGridChunk();
  }, { rootMargin: "800px" });
  gridObserver.observe(sentinel);
}

function attachFilterHandlers(){
  // #search пересоздаётся при каждом рендере — слушатель вешаем заново.
  document.getElementById("search").addEventListener("input", (e) => {
    filterState.q = e.target.value;
    document.getElementById("search").classList.toggle("is-active", Boolean(filterState.q));
    refreshGrid();
  });

  // Поля быстрого поиска в выпадашках года/автора тоже пересоздаются
  // при каждом рендере — слушатели вешаем заново, как у #search.
  // Поле только сужает список пунктов, выбор — кликом по пункту.
  document.querySelectorAll(".filter-find[data-find]").forEach(input => {
    const narrow = () => {
      const q = normForSearch(input.value);
      const menu = input.closest(".filter-menu");
      if(!menu) return;
      menu.querySelectorAll(".filter-option[data-value]").forEach(b => {
        if(!b.dataset.value) return; // пункт «все» всегда виден
        const label = b.querySelector(".filter-option-label")?.textContent || b.textContent;
        b.hidden = Boolean(q) && !normForSearch(label).includes(q);
      });
    };
    input.addEventListener("input", narrow);
    input.addEventListener("keyup", narrow); // страховка от порядка событий
    input.addEventListener("search", narrow); // штатный крестик очистки
  });

  if(shellHandlersAttached) return;
  shellHandlersAttached = true;

  // Смена хэша вручную/по ссылке /#id — раскрыть нужный тайтл.
  window.addEventListener("hashchange", revealDeepLinkTarget);

  // Контейнер #filters статичен (меняется только его innerHTML), поэтому
  // делегированный listener — один на весь сеанс. Повторный addEventListener
  // накапливал дубли, и парное число срабатываний взаимоотменяло тумблеры
  // (баг: после смены языка Фильмы/Сериалы/Награда переставали нажиматься).
  // Один делегированный listener на всём контейнере фильтров
  document.getElementById("filters").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-option[data-filter]");
    if(btn){
      const key = btn.dataset.filter;
      filterState[key] = btn.dataset.value;

      btn.closest(".filter-menu").querySelectorAll(".filter-option")
        .forEach(b => b.classList.toggle("is-active", b === btn));

      const details = btn.closest("details");

      if(details){
        // Выбор пункта сбрасывает быстрый поиск в этом меню.
        const find = details.querySelector(".filter-find");
        if(find && (key === "author" || key === "year")){
          find.value = "";
          details.querySelectorAll(".filter-option").forEach(b => { b.hidden = false; });
        }

        const label = details.querySelector(".filter-label");

        if(label){
          label.textContent = btn.dataset.value
            ? (btn.querySelector(".filter-option-label")?.textContent.trim() || btn.textContent.trim())
            : (key === "author" ? t("author") : t("year"));
        }

        details.classList.toggle("is-active", Boolean(filterState[key]));
        details.removeAttribute("open");
      }

      refreshGrid();
      return;
    }

    const toggleBtn = e.target.closest(".type-option[data-filter='type'], .type-option[data-filter='award']");
    if(toggleBtn){
      const key = toggleBtn.dataset.filter;
      const wasActive = toggleBtn.classList.contains("is-active");
      toggleBtn.closest(".type-toggle").querySelectorAll(".type-option")
        .forEach(b => b.classList.remove("is-active"));
      filterState[key] = wasActive ? "" : toggleBtn.dataset.value;
      if(!wasActive) toggleBtn.classList.add("is-active");
      refreshGrid();
    }
  });

  // Переключатель языка живёт в серой строке над заголовком.
  // Кнопки праздничных эффектов рисуют и обрабатывают сами модули holidays/*.js.
  document.addEventListener("click", (e) => {
    const langBtn = e.target.closest("[data-lang]");
    if(langBtn) setLang(langBtn.dataset.lang);
  });

  // Клик вне открытого выпадающего списка — закрывает его
  document.addEventListener("click", (e) => {
    document.querySelectorAll("details.filter[open]").forEach(d => {
      if(!d.contains(e.target)) d.removeAttribute("open");
    });
  });

  // При открытии список сразу прокручивается так, чтобы выбранный пункт
  // был виден — без этого казалось, что подсветка "перескакивает" сверху
  // вниз (или наоборот), пока список сам не долистают до него вручную.
  // Делегируем через document: details пересоздаются при смене языка.
  document.addEventListener("toggle", (e) => {
    const details = e.target.closest ? e.target.closest("details.filter") : null;
    if(!details || !details.open) return;
    const active = details.querySelector(".filter-option.is-active");
    if(active) active.scrollIntoView({ block: "nearest" });
  }, true);

  document.addEventListener('click', e => {
    if (!e.target.closest('.faq-item')) {
      document.querySelectorAll('.faq-item.is-open').forEach(o => o.classList.remove('is-open'));
    }
  });

  // Смена вьюпорта (поворот телефона и т.п.) — пересчитать ужатые заголовки.
  let fitTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(fitTimer);
    fitTimer = setTimeout(() => {
      document.querySelectorAll("#grid .card .title").forEach(el => { delete el.dataset.fitted; });
      fitTitles();
    }, 200);
  });
}

let shellHandlersAttached = false;
let cachedAutoRatings = null;
let cachedPaper = null;

function setLang(next){
  const nextLang = next === "ru" ? "ru" : "en";
  if(nextLang === lang) return;
  lang = nextLang;
  try{ localStorage.setItem("rusub-lang", lang); }catch{}
  renderPage();
}

// Статическая оболочка из index.html (заголовок, ссылка на телеграм, FAQ):
// сам HTML не трогаем, текст подменяет JS — та же структура и классы.
function renderShell(){
  document.documentElement.lang = lang;
  document.title = t("docTitle");
  const h1 = document.querySelector(".intro h1");
  if(h1) h1.textContent = t("introH1");
  // Тексты subcompare (сама строка собирается в renderMetaLine).
  const scL1 = document.getElementById("subcompare-l1");
  if(scL1) scL1.textContent = t("subcompareL1");
  const scL2 = document.getElementById("subcompare-l2");
  if(scL2) scL2.textContent = t("subcompareL2");
  renderFaq();
}

function renderFaq(){  const faq = document.querySelector(".faq");
  if(!faq) return;
  const steps = t("faqSteps")
    .map((s, i) => `<span class="faq-step"><span class="faq-num">${i + 1}</span> ${s}</span>`)
    .join("");
  faq.innerHTML = `
    <div class="faq-item">
      <span class="faq-q">${escapeHtml(t("faqWatchQ"))}</span>
      <div class="faq-card faq-card--steps">
        ${steps}
      </div>
    </div>
    <div class="faq-item">
      <span class="faq-q">${escapeHtml(t("faqRatingsQ"))}</span>
      <div class="faq-card faq-card--ratings">
        <span class="faq-rating"><span class="rating-dot faq-dot--imdb"></span><span class="faq-rating-text"><span class="faq-rating-title">IMDb — 1-10</span><span class="faq-note">${escapeHtml(t("faqNoteImdb"))}</span></span></span>
        <span class="faq-rating"><span class="rating-dot faq-dot--letterboxd"></span><span class="faq-rating-text"><span class="faq-rating-title">Letterboxd — 0.5-5</span><span class="faq-note">${escapeHtml(t("faqNoteLetterboxd"))}</span></span></span>
        <span class="faq-rating"><span class="rating-dot faq-dot--rt"></span><span class="faq-rating-text"><span class="faq-rating-title">Rotten Tomatoes — 0-100%</span><span class="faq-note">${escapeHtml(t("faqNoteRt"))}</span></span></span>
        <span class="faq-rating"><span class="rating-dot faq-dot--metacritic"></span><span class="faq-rating-text"><span class="faq-rating-title">Metacritic — 0-100</span><span class="faq-note">${escapeHtml(t("faqNoteMc"))}</span></span></span>
      </div>
    </div>`;
  faq.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q');
    q.addEventListener('click', () => {
      item.classList.toggle('is-open');
      faq.querySelectorAll('.faq-item.is-open').forEach(o => {
        if (o !== item) o.classList.remove('is-open');
      });
    });
  });
}

// Серая мета-зона шапки: язык слева, subcompare справа вверху.
// Десктоп: по центру две строки — счётчик, под ним telegram.
// Уже 1280px: верхняя строка — вертикальная пилюля слева, subcompare
// справа, а telegram · счётчик — одной строкой по центру ближе к заголовку.
// Пилюля дублируется: уголок (#lang-corner, десктоп) и строка
// (.lang-inline, уже 1280px) — CSS показывает одну из них, обработчик языка
// делегирован на document ([data-lang]).
let cachedTgHref = "";
const TG_FALLBACK_HREF = "https://t.me/+g35p_Ftq7PY0YWZi";
function renderMetaLine(titleCount){
  const top = document.getElementById("intro-top");
  if(!top) return;
  if(!cachedTgHref){
    const header = top.closest(".intro");
    const directA = header ? Array.from(header.children).find(el => el.tagName === "A") : null;
    const oldA = top.querySelector("a[href*='t.me']");
    cachedTgHref = (directA && directA.href) || (oldA && oldA.href) || TG_FALLBACK_HREF;
    if(directA) directA.remove();
  }
  const btnBase = "min-height:0;padding:5px 11px;";
  const pill =
    `<span class="type-toggle" role="group" aria-label="${escapeHtml(t("langGroup"))}" style="vertical-align:middle;">` +
    `<button type="button" class="type-option" data-lang="en" style="${btnBase}color:${lang === "en" ? "#fff" : "#5b6266"};">EN</button>` +
    `<button type="button" class="type-option" data-lang="ru" style="${btnBase}color:${lang === "ru" ? "#fff" : "#5b6266"};">РУ</button></span>`;
  const fxButtons = ["HolidaysSnow", "HolidaysGarland"]
    .map(k => window[k] && window[k].buttonHtml ? window[k].buttonHtml(lang) : "")
    .filter(Boolean).join("");
  const langBox = `<span class="lang-group">${pill}${fxButtons}</span>`;
  const tg = cachedTgHref ? `<a class="tg-link" href="${escapeHtml(cachedTgHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("telegramLink"))}</a>` : "";
  const sep = `<span class="meta-sep"> · </span>`;
  const count = t("countLine")(titleCount);
  const under = [tg, `<span>${escapeHtml(count)}</span>`].filter(Boolean).join(sep);
  top.innerHTML =
    `<div class="headline-row">` +
      `<span class="lang-inline">${langBox}</span>` +
      `<div class="meta-side">` +
        `<div class="meta-line meta-line--combo">${tg}</div>` +
        `<div class="meta-line meta-line--count">${escapeHtml(count)}</div>` +
      `</div>` +
      `<aside class="subcompare" id="subcompare">` +
        `<a class="subcompare-link" href="https://subcompare.pages.dev" target="_blank" rel="noopener">` +
          `<img class="subcompare-icon" src="https://subcompare.pages.dev/assets/icon.svg" alt="" aria-hidden="true">` +
          `<span class="subcompare-text">` +
            `<span class="subcompare-name" id="subcompare-l1">${escapeHtml(t("subcompareL1"))}</span>` +
            `<span class="subcompare-name" id="subcompare-l2">${escapeHtml(t("subcompareL2"))}</span>` +
          `</span>` +
        `</a>` +
      `</aside>` +
    `</div>` +
    `<p class="updated updated--under" id="title-count-under">${under}</p>`;
  const corner = document.getElementById("lang-corner");
  if(corner) corner.innerHTML = langBox;
}
// РУ-режим: длинные русские слова не переносятся и режутся по бокам
// (центровка + overflow:hidden), длинные названия — маской снизу.
// Ужимаем кегль только тем заголовкам, что не влезли (пол 15px).
// EN-режим и неразрывные пробелы не трогаем.
function fitTitles(){
  if(lang !== "ru") return;
  document.querySelectorAll("#grid .card .title").forEach(el => {
    if(el.dataset.fitted || el.closest(".is-hidden")) return;
    el.style.fontSize = "";
    let size = parseFloat(getComputedStyle(el).fontSize) || 22.5;
    for(let i = 0; i < 12 && size > 15; i++){
      if(el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1) break;
      size -= 1;
      el.style.fontSize = size + "px";
    }
    el.dataset.fitted = "1";
  });
}
async function renderPage(){
  if(!cachedAutoRatings) cachedAutoRatings = await loadAutoRatings();
  const autoRatings = cachedAutoRatings;
  if(!cachedPaper) cachedPaper = await loadPaper();

  FILMS.forEach(film => {
    const auto = film.id ? autoRatings[film.id] : null;
    if(auto){
      const { updated, ...scores } = auto; // "updated" — служебное поле, в ratings не подмешиваем
      film.ratings = { ...film.ratings, ...scores };
    }
  });

  // Сетка — чанками c автодогрузкой (первый чанк + сентинел).
  // Хендлеры, цвета бумаги и ужатие заголовков — внутри refreshGrid/renderGridChunk.
  refreshGrid();

  renderFilters();
  attachFilterHandlers();
  renderShell();

  // Счётчик — число distinct-названий: сезоны и версии с разными
  // переводами одного тайтла считаются за один тайтл.
  const titleCount = new Set(FILMS.map(f => f.title)).size;
  renderMetaLine(titleCount);

  fitTitles();
  revealDeepLinkTarget();
}

if(document.fonts && document.fonts.ready){
  document.fonts.ready.then(() => fitTitles());
}

renderPage();
