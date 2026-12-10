// Обновляет ratings.json оценками с OMDb (imdb + rotten tomatoes + metacritic
// одним запросом на фильм). Letterboxd этот скрипт не трогает вообще —
// у OMDb его нет, он как был, так и остаётся только вручную в FILMS.
//
// Фильмы: один запрос ?t=<title>&y=<year> — это общая оценка тайтла.
// Сериалы (type: "series" + season): запрос ?t=<title>&Season=<N> БЕЗ года
// (год у нас — год сезона, а не старта сериала, OMDb по нему промахнётся) —
// это список серий сезона; imdb сезона = среднее арифметическое оценок серий
// (серии с N/A не считаются). RT и Metacritic сериалам автоматика НЕ ставит
// вообще (ни общие, ни посезонные): RT у сериалов нет, MC посезонный ведётся
// руками в FILMS с moviesranking — как letterboxd у фильмов. Поэтому сезонный
// путь перезаписывает строку целиком ({imdb, updated}), стирая старые
// авто-rt/mc. Ручной mc при этом виден: страница мержит авто поверх ручного
// поключево (film.ratings = {...film.ratings, ...scores}).
// Ответ сверяется с нашим названием (защита от однофамильцев вроде
// "Brothers"/"Neighbors"): чужой тайтл — пропуск, остаётся ручной fallback.
//
// Список фильмов (id/title/year/type/season) берётся напрямую из FILMS в
// script.js — отдельный файл для этого вести не нужно, редактируется только
// script.js.
//
// Запускается GitHub Action'ом (.github/workflows/update-ratings.yml) по
// расписанию, но можно и локально: OMDB_API_KEY=... node scripts/update-ratings.mjs

import fs from "node:fs";

const OMDB_KEY = process.env.OMDB_API_KEY;

if(!OMDB_KEY){
  console.error("Нет OMDB_API_KEY (переменная окружения / GitHub Secret).");
  process.exit(1);
}

function readFilmsFromScript(){
  const src = fs.readFileSync("script.js", "utf8");
  const match = src.match(/const FILMS = (\[[\s\S]*?\n\]);/);
  if(!match){
    throw new Error("Не нашёл в script.js блок \"const FILMS = [ ... ];\" — проверьте формат файла.");
  }
  // Свой собственный проверенный файл репозитория, не внешний ввод — безопасно выполнить как JS.
  const FILMS = Function(`"use strict"; return ${match[1]};`)();
  return FILMS
    .filter(f => f.id) // без id фильм автоматика пропускает (сопоставлять не с чем)
    .map(f => ({ id: f.id, title: f.title, year: f.year, type: f.type, season: f.season, episodesAvailable: f.episodesAvailable, episodesTotal: f.episodesTotal }));
}

const films = readFilmsFromScript();

let ratings = {};
try {
  ratings = JSON.parse(fs.readFileSync("ratings.json", "utf8"));
} catch {
  // файла ещё нет или он пустой — начинаем с чистого листа
}

function sleep(ms){
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Нормализация для сверки названий: регистр/пунктуация/пробелы не важны.
function normTitle(s){
  return String(s || "").toLowerCase().replace(/[^a-z0-9а-яё]/gi, "");
}

async function fetchJson(url, label){
  let data;
  try {
    const res = await fetch(url);
    data = await res.json();
  } catch (err) {
    console.warn(`Сеть/запрос не удались для ${label}: ${err.message}`);
    return null;
  }
  if(data.Response === "False"){
    console.warn(`OMDb не нашёл ${label}: ${data.Error}`);
    return null;
  }
  return data;
}

// Обычный тайтл: общая оценка (фильмы + сериалы без season — старый путь).
async function updateOverall(film){
  const data = await fetchJson(
    `https://www.omdbapi.com/?apikey=${OMDB_KEY}&t=${encodeURIComponent(film.title)}&y=${film.year}`,
    `«${film.title}» (${film.year})`
  );
  if(!data) return;

  const entry = {};
  for(const r of data.Ratings || []){
    if(r.Source === "Internet Movie Database") entry.imdb = parseFloat(r.Value);
    if(r.Source === "Rotten Tomatoes") entry.rt = parseInt(r.Value, 10);
    if(r.Source === "Metacritic") entry.metacritic = parseInt(r.Value, 10);
  }

  if(Object.keys(entry).length === 0){
    console.warn(`OMDb нашёл «${film.title}», но без оценок ни на одной площадке — пропуск.`);
    return;
  }

  saveEntry(film, entry);
}

// Сезон сериала: среднее по оценкам серий. Для 1-го сезона сначала пробуем
// С годом (?t=&y=&Season=): год сезона ≈ год старта сериала, и год
// отсекает однофамильцев (Vanished 2026 находится, а 2006 — нет). Если с
// годом не нашлось — повторяем без года (старый путь). Для сезонов 2+ год
// не передаём вообще (у нас год сезона, а OMDb ждёт год старта).
async function updateSeason(film){
  let data = null;
  if(film.season === 1){
    data = await fetchJson(
      `https://www.omdbapi.com/?apikey=${OMDB_KEY}&t=${encodeURIComponent(film.title)}&y=${film.year}&Season=${film.season}`,
      `«${film.title}» (${film.year}, сезон ${film.season})`
    );
  }
  if(!data){
    data = await fetchJson(
      `https://www.omdbapi.com/?apikey=${OMDB_KEY}&t=${encodeURIComponent(film.title)}&Season=${film.season}`,
      `«${film.title}» (сезон ${film.season})`
    );
  }
  if(!data) return;

  if(normTitle(data.Title) !== normTitle(film.title)){
    console.warn(`OMDb вернул чужой тайтл для «${film.title}» (сезон ${film.season}): «${data.Title}» — пропуск, остаётся ручной рейтинг.`);
    return;
  }

  // Год в запрос НЕ передаём (у нас год сезона, а OMDb ждёт год старта
  // сериала — слепое добавление &y= ломает все сезоны кроме первого), зато
  // сверяем год ответа: это ловит однофамильцев с тем же названием
  // (напр. «Vanished» 2006 вместо нашего 2026). Год старта сериала не может
  // быть позже нашего сезона, а для 1-го сезона — дальше ±2 лет от него.
  const found = `"${data.Title}" (${data.Year || "без года"}) [${data.imdbID || "без id"}]`;
  const m = String(data.Year || "").match(/\d{4}/);
  if(m){
    const startYear = parseInt(m[0], 10);
    const badStart = startYear > film.year || (film.season === 1 && Math.abs(startYear - film.year) > 2);
    if(badStart){
      console.warn(`OMDb нашёл не тот сериал для «${film.title}» (сезон ${film.season}): ${found} — похоже на однофамильца. Авто-строка УДАЛЕНА, показывается ручной рейтинг.`);
      delete ratings[film.id];
      return;
    }
  }

  const nums = (data.Episodes || [])
    .map(e => parseFloat(e.imdbRating))
    .filter(n => Number.isFinite(n));
  if(nums.length === 0){
    console.warn(`У «${film.title}» (сезон ${film.season}) нет оценок ни у одной серии — пропуск.`);
    return;
  }

  // Среднее только по полному набору: если сезон у нас закрыт
  // (available == total), а оценок у OMDb меньше, чем серий, — данные
  // дырявые (Mighty Nein: 6 оценок из 8; Vanished: 1 из 4), и среднее
  // по огрызку врёт. Такое не пишем: авто-строка удаляется, показывается
  // ручной рейтинг. Недобранные сезоны (available < total) — мимо проверки.
  if(Number.isInteger(film.episodesTotal) && film.episodesAvailable === film.episodesTotal && nums.length < film.episodesTotal){
    console.warn(`У «${film.title}» (сезон ${film.season}) неполные данные OMDb: оценок ${nums.length} из ${film.episodesTotal} — пропуск, авто-строка УДАЛЕНА, показывается ручной рейтинг.`);
    delete ratings[film.id];
    return;
  }

  const avg = Math.round(nums.reduce((a, b) => a + b, 0) / nums.length * 10) / 10;
  // Сериалам пишем ТОЛЬКО imdb и сознательно стираем старые авто-rt/mc:
  // схема такая — RT у сериалов нет вообще, Metacritic посезонный ведётся
  // руками в FILMS (как letterboxd у фильмов). Ручной mc при этом виден,
  // потому что страница мержит авто поверх ручного поключево.
  ratings[film.id] = {
    imdb: avg,
    updated: new Date().toISOString().slice(0, 10)
  };
  console.log(`✓ ${film.title} (${film.year}, сезон ${film.season}) →`, { imdb: avg }, `| OMDb: ${found} | eps:${nums.length} [${nums.join(", ")}]`);
}

function saveEntry(film, entry){
  ratings[film.id] = {
    ...ratings[film.id],
    ...entry,
    updated: new Date().toISOString().slice(0, 10)
  };
  console.log(`✓ ${film.title} (${film.year}) →`, entry);
}

for(const film of films){
  if(film.type === "series" && Number.isInteger(film.season)){
    await updateSeason(film);
  } else {
    await updateOverall(film);
  }

  // небольшая пауза между запросами, чтобы не долбить API слишком часто
  await sleep(300);
}

fs.writeFileSync("ratings.json", JSON.stringify(ratings, null, 2) + "\n");
console.log("ratings.json обновлён.");
