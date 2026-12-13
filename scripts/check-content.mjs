import { existsSync, readFileSync, statSync } from 'node:fs';
import { chapters, first, sections, videos } from '../content/course.ts';
import { rest } from '../content/lessons.ts';
import { projects } from '../content/projects.ts';
import { projectConnections } from '../content/project-connections.ts';
import { projectWalkthroughs } from '../content/project-walkthroughs.ts';
import { ruChapters } from '../content/i18n.ts';
import { ruLessons } from '../content/ru-lessons.ts';
import { ruProjects } from '../content/ru-projects.ts';
import { ruVideos } from '../content/ru-videos.ts';
import { solutionNotes } from '../content/solution-notes.ts';
import { stages } from '../content/stages.ts';
import { deeper } from '../content/deeper.ts';
import { walkthroughs } from '../content/walkthroughs.ts';
import { extraNotes, noteCards } from '../content/note-cards.ts';
import { exercises } from '../content/exercises.ts';
import { tracebacks } from '../content/tracebacks.ts';

const errors = [];
const require = (condition, field, issue) => { if (!condition) errors.push(`${field}: ${issue}`); };
const lessons = [first, ...rest];
const lessonIds = new Set(lessons.map(lesson => lesson.id));
const projectIds = new Set(projects.map(project => project.id));
const videoLessonIds = new Set(videos.map(video => video.lesson));
const traceIds = new Set(tracebacks.map(entry => entry.id));
const anchors = new Set();
const stageIds = new Set(stages.map(stage => stage.id));

function text(value, field, russian = false) {
  require(typeof value === 'string' && value.trim() && (!russian || /[а-яё]/i.test(value)), field,
    russian ? 'missing Russian text' : 'missing text');
}

function matchingIds(ids, entries, label) {
  for (const id of ids) require(Object.hasOwn(entries, id), `${label} ${id}`, 'missing entry');
  for (const id of Object.keys(entries)) require(ids.has(id), `${label} ${id}`, 'no matching source entry');
}

function download(file, field) {
  const url = new URL('../public/' + file, import.meta.url);
  require(existsSync(url) && statSync(url).isFile(), field, `missing download /${file}`);
}

function anchor(project, id, field) {
  require(projectIds.has(project), field + '.project', `unknown project ${project}`);
  require(/^[a-z0-9-]+$/.test(id) && !anchors.has(project + '/' + id), field + '.anchor', `invalid or duplicate anchor ${id}`);
  anchors.add(project + '/' + id);
}

require(lessonIds.size === lessons.length, 'lessons', 'duplicate lesson IDs');
require(projectIds.size === projects.length, 'projects', 'duplicate project IDs');
require(traceIds.size === tracebacks.length, 'traceback notebook', 'duplicate entry IDs');
require(ruChapters.length === chapters.length, 'RU chapters', 'chapter count differs');
ruChapters.forEach((chapter, index) => text(chapter, `RU chapter ${index + 1}`, true));
matchingIds(lessonIds, ruLessons, 'RU lesson');
matchingIds(lessonIds, solutionNotes, 'EN solution');
matchingIds(projectIds, ruProjects, 'RU project');
matchingIds(videoLessonIds, ruVideos, 'RU video');

for (const lesson of lessons) {
  const field = `lesson ${lesson.id}`;
  require(Number.isInteger(lesson.chapter) && Boolean(chapters[lesson.chapter]), field + '.chapter', 'unknown chapter');
  for (const key of ['title', 'topic', 'goal', 'change', 'task', 'hint', 'mistake']) {
    text(lesson[key], field + '.en.' + key);
    text(ruLessons[lesson.id]?.[key], field + '.ru.' + key, true);
  }
  for (const key of ['example', 'output', 'solution', 'docs']) text(lesson[key], field + '.' + key);
  for (const [locale, entry] of [['en', lesson], ['ru', ruLessons[lesson.id]]]) {
    const paragraphs = entry?.explanation;
    require(Array.isArray(paragraphs) && paragraphs.length === lesson.explanation?.length && paragraphs.length > 0,
      field + '.' + locale + '.explanation', 'missing or mismatched paragraphs');
    if (Array.isArray(paragraphs)) paragraphs.forEach((paragraph, index) => text(paragraph, `${field}.${locale}.explanation[${index}]`, locale === 'ru'));
  }
  text(solutionNotes[lesson.id], field + '.en.solutionNote');
  text(ruLessons[lesson.id]?.solutionNote, field + '.ru.solutionNote', true);
  if (lesson.terminal) text(ruLessons[lesson.id]?.terminal, field + '.ru.terminal', true);
}

for (const project of projects) {
  const field = `project ${project.id}`;
  for (const id of project.prerequisites) require(lessonIds.has(id), field + '.prerequisites', `unknown lesson ${id}`);
  for (const filename of ['starter.py', 'solution.py', project.data, ...(project.downloads ?? [])]) download(`projects/${project.id}/${filename}`, field);
  for (const key of ['title', 'summary']) text(ruProjects[project.id]?.[key], field + '.ru.' + key, true);
  const steps = ruProjects[project.id]?.steps;
  require(Array.isArray(steps) && steps.length === project.steps.length, field + '.ru.steps', 'missing or mismatched milestones');
  if (Array.isArray(steps)) steps.forEach((step, index) => {
    text(step?.[0], `${field}.ru.steps[${index}].action`, true);
    text(step?.[1], `${field}.ru.steps[${index}].result`, true);
  });
}

for (const entry of projectWalkthroughs) {
  const field = `walkthrough ${entry.id}`;
  anchor(entry.project, entry.id, field);
  for (const language of ['en', 'ru']) for (const key of ['title', 'explanation', 'result']) {
    text(entry[language]?.[key], `${field}.${language}.${key}`, language === 'ru');
  }
  for (const filename of entry.files) download(`projects/${entry.project}/${filename}`, field);
}

for (const entry of projectConnections) {
  const field = `project link ${entry.anchor}`;
  anchor(entry.project, entry.anchor, field);
  require(lessonIds.has(entry.lesson), field + '.lesson', `unknown lesson ${entry.lesson}`);
  for (const language of ['en', 'ru']) for (const key of ['title', 'explanation']) {
    text(entry[language]?.[key], `${field}.${language}.${key}`, language === 'ru');
  }
}

require(stageIds.size === stages.length, 'learning stages', 'duplicate stage IDs');
for (const stage of stages) {
  for (const list of ['lessons', 'prerequisites']) for (const id of stage[list]) {
    require(lessonIds.has(id), 'stage ' + stage.id + '.' + list, 'unknown lesson ' + id);
  }
  for (const language of ['en', 'ru']) for (const key of ['title', 'goal', 'requirements']) {
    text(stage[language][key], 'stage ' + stage.id + '.' + language + '.' + key, language === 'ru');
  }
}
for (const [id, entry] of Object.entries(deeper)) {
  require(lessonIds.has(id), 'deeper note ' + id, 'unknown lesson');
  text(entry.en, 'deeper note ' + id + '.en');
  text(entry.ru, 'deeper note ' + id + '.ru', true);
}
download('data/club-events.csv', 'pandas lab');
for (const video of videos) {
  require(lessonIds.has(video.lesson), `video ${video.code}.lesson`, `unknown lesson ${video.lesson}`);
  for (const key of ['watch', 'try']) text(ruVideos[video.lesson]?.[key], `video ${video.lesson}.ru.${key}`, true);
}
for (const entry of tracebacks) {
  text(entry.en, `traceback ${entry.id}.en`);
  text(entry.ru, `traceback ${entry.id}.ru`, true);
}
const bilingual = (value, field, russian = true) => { text(value?.en, field + '.en'); text(value?.ru, field + '.ru', russian); };
require(new Set(walkthroughs.map(entry => entry.id)).size === walkthroughs.length, 'code walkthroughs', 'duplicate IDs');
for (const entry of walkthroughs) {
  const field = `code walkthrough ${entry.id}`;
  const lines = entry.code.split('\n').length;
  require(lessonIds.has(entry.lesson), field + '.lesson', `unknown lesson ${entry.lesson}`);
  // Titles and topics may be plain Python, such as enumerate and zip.
  for (const key of ['title', 'topic']) bilingual(entry[key], `${field}.${key}`, false);
  bilingual(entry.summary, field + '.summary');
  entry.frames.forEach((frame, index) => {
    bilingual(frame.caption, `${field}.frames[${index}].caption`);
    for (const line of [frame.line].flat()) require(line >= 1 && line <= lines, `${field}.frames[${index}].line`, `no line ${line}`);
  });
}

for (const entry of walkthroughs) require(Object.hasOwn(exercises, entry.id), 'exercises ' + entry.id, 'missing entry');
for (const [id, items] of Object.entries(exercises)) {
  require(walkthroughs.some(entry => entry.id === id), 'exercises ' + id, 'unknown walkthrough');
  for (const item of items) for (const key of ['title', 'prompt', 'hint']) bilingual(item[key], `exercise ${id}/${item.id}.${key}`);
}
const extraNoteIds = new Set(extraNotes.map(entry => entry.id));
for (const entry of extraNotes) {
  require(!lessonIds.has(entry.id), 'note page ' + entry.id, 'shares an ID with a lesson');
  require(Object.hasOwn(noteCards, entry.id), 'note page ' + entry.id, 'has no cards');
  for (const key of ['title', 'goal']) bilingual(entry[key], `note page ${entry.id}.${key}`);
}
for (const [id, cards] of Object.entries(noteCards)) {
  require(lessonIds.has(id) || extraNoteIds.has(id), 'note cards ' + id, 'unknown lesson or note page');
  cards.forEach((card, index) => {
    for (const key of ['title', 'note']) bilingual(card[key], `note cards ${id}[${index}].${key}`);
    for (const key of ['code', 'output']) text(card[key], `note cards ${id}[${index}].${key}`);
  });
}

const page = readFileSync(new URL('../src/learn/Library.tsx', import.meta.url), 'utf8');
for (const match of page.matchAll(/href="(\/projects\/[^"]+)"/g)) download(match[1].slice(1), 'literal project download');
for (const match of page.matchAll(/href="#([^"]+)"/g)) {
  const [route, id, part] = match[1].split('/');
  const index = ['learn', 'tutorials', 'notes', 'projects'].includes(route) && !id;
  const lesson = route === 'lesson' && lessonIds.has(id) && (!part || Object.hasOwn(sections, part));
  const project = route === 'project' && projectIds.has(id) && (!part || anchors.has(id + '/' + part));
  const stage = route === 'learn' && stageIds.has(id) && !part;
  require(index || lesson || project || stage, `literal link #${match[1]}`, 'unknown target');
}

if (errors.length) {
  for (const error of errors) console.error(error);
  process.exitCode = 1;
} else {
  console.log(`Checked ${lessons.length} bilingual lessons, ${projects.length} projects, ${videos.length} videos, ${walkthroughs.length} code walkthroughs, ${Object.values(noteCards).flat().length} note cards, ${Object.values(exercises).flat().length} exercises and ${tracebacks.length} traceback entries.`);
}
