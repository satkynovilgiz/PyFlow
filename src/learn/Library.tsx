'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Bookmark, Check, ChevronRight, Code2, Search, Terminal, X } from 'lucide-react';
import { chapters, first, sections, videos, type Lesson, type Video } from '../../content/course';
import { deeper } from '../../content/deeper';
import { LessonWorkspace } from './LessonWorkspace';
import { expenseRoute } from '../../content/expense-route';
import { Capstone } from './Capstone';
import { ModelResults } from './ModelResults';
import { SqlPandas } from './SqlPandas';
import { AttendanceChart } from './AttendanceChart';
import { PandasLab } from './PandasLab';
import { NumPyWeek } from './NumPyWeek';
import { ExpensePractice } from './ExpensePractice';
import { stages } from '../../content/stages';
import { rest } from '../../content/lessons';
import { tracebacks } from '../../content/tracebacks';
import { projectConnections } from '../../content/project-connections';
import { projects } from '../../content/projects';
import { projectWalkthroughs } from '../../content/project-walkthroughs';
import { empty, readStudy, type Position, type Section, type Study } from './study-history';
import { Playground } from './Playground';
import { GeneratorPicture } from './GeneratorPicture';
import { ReturnPicture } from './ReturnPicture';
import { JoinPicture } from './JoinPicture';
import { IndexPicture } from './IndexPicture';
import { NotebookPage } from './NotebookPage';
import { extraNotes, noteCards } from '../../content/note-cards';
import { CodeWalkthrough } from './CodeWalkthrough';
import { WatchGrid, WatchHero } from './WatchGrid';
import { WatchPage } from './WatchPage';
import { PracticePage } from './PracticePage';
import { exercises } from '../../content/exercises';
import { walkthroughs, walkthroughsFor } from '../../content/walkthroughs';
import { CopyPicture, CsvPicture, LoopPicture } from './StudyPictures';
import { languageKey, ruChapters, translate, type Language } from '../../content/i18n';
import { ruLessons } from '../../content/ru-lessons';
import { ruProjects } from '../../content/ru-projects';
import { ruVideos } from '../../content/ru-videos';
import { solutionNotes } from '../../content/solution-notes';

const sourceLessons = [first, ...rest];
const translatedLessons = sourceLessons.map(lesson => ({ ...lesson, ...ruLessons[lesson.id] }));
const translatedProjects = projects.map(project => ({ ...project, ...ruProjects[project.id] }));
const translatedVideos = videos.map(video => ({ ...video, ...ruVideos[video.lesson] }));
const lessonIds = sourceLessons.map(lesson => lesson.id);
// Both storage keys keep the site’s original name so existing study history still loads.
const store = 'python-in-plain-sight-study';
const lessonURL = (id: string, section?: Section) => '#lesson/' + id + (section ? '/' + section : '');
const notebookURL = (id: string) => '#notes/' + id;
const levels = ['Beginner', 'Intermediate', 'Advanced'];
const normalize = (value: string) => value.toLowerCase().replaceAll('ё', 'е').replace(/[^a-zа-я0-9 ]/g, ' ').replace(/ +/g, ' ').trim();
const stop = new Set(['a', 'an', 'the', 'how', 'do', 'i', 'my', 'did', 'why', 'to', 'in', 'of', 'it', 'как', 'мне', 'в', 'из', 'и', 'у', 'что', 'для', 'по']);
function matches(text: string, query: string) {
  const haystack = normalize(text);
  return normalize(query).split(' ').filter(word => !stop.has(word)).every(word => haystack.includes(word));
}
function scrollAnchor() {
  return parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 90;
}
function readPosition(id: string): Position | undefined {
  const anchor = scrollAnchor();
  const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-reading-section]'));
  const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const active = atEnd ? sections.at(-1) : sections.findLast(el => el.getBoundingClientRect().top <= anchor + 15) ?? sections[0];
  if (active) return { id, section: active.id as Section, offset: Math.round(anchor - active.getBoundingClientRect().top) };
}
function restorePosition(position: Position) {
  const section = document.getElementById(position.section);
  if (!section) return;
  const offset = Math.min(position.offset, section.offsetHeight - 1);
  window.scrollTo(0, section.getBoundingClientRect().top + window.scrollY + offset - scrollAnchor());
}
function VideoPlayer({ video, language }: { video: Video; language: Language }) {
  const t = (en: string) => translate(language, en);
  const [playing, play] = useState(false);
  const [alternate, setAlternate] = useState(false);
  return <>
    {alternate ? <video className="video-frame" controls playsInline preload="metadata" src="https://cdn.cs50.net/python/2022/x/lectures/0/lecture0-360p.mp4" aria-label={video.title} /> : playing ? <iframe className="video-frame" src={'https://video.cs50.io/' + video.code} title={video.title} allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowFullScreen />
      : <div className="video-cover"><span>Harvard CS50 · David J. Malan</span><strong>{video.title}</strong><button className="button inverted" onClick={() => play(true)}>{t('Load video player')}</button></div>}
    <p className="video-languages">{t("Audio: English · Captions: English")}</p><p className="video-link"><a href={'https://video.cs50.io/' + video.code} target="_blank" rel="noreferrer">{t('Open original video')}</a><span>{t('Use C in the player to toggle captions.')}</span></p>
    {video.week === 0 && playing && <p><button className="button secondary" onClick={() => setAlternate(value => !value)}>{alternate ? t('Use CS50 player') : t('Use Harvard MP4 player')}</button>{alternate && <> <a href="https://cdn.cs50.net/python/2022/x/lectures/0/lang/en/lecture0.srt" target="_blank" rel="noreferrer">{t('English captions file')}</a></>}</p>}
    <p><strong>{t('Watch for.')}</strong> {video.watch}</p><p><strong>{t('Try afterward.')}</strong> {video.try}</p>
  </>;
}
function ChapterList({ selected, done, lessons, chapterNames }: { selected?: Lesson; done: string[]; lessons: Lesson[]; chapterNames: string[] }) {
  return <>{chapterNames.map((title, index) => <details className="chapter-list" key={index} open={selected ? selected.chapter === index : index === 0 ? true : undefined}>
    <summary>{title}</summary>
    {lessons.filter(l => l.chapter === index).map(l => <a key={l.id} aria-current={selected?.id === l.id ? 'page' : undefined} href={lessonURL(l.id)}>{done.includes(l.id) && <Check size={14} />}{l.title}</a>)}
  </details>)}</>;
}
export default function Home() {
  const [route, setRoute] = useState('');
  const [language, setLanguage] = useState<Language>('en');
  const t = (en: string) => translate(language, en);
  const lessons = language === 'ru' ? translatedLessons : sourceLessons;
  const projectList = language === 'ru' ? translatedProjects : projects;
  const videoList = language === 'ru' ? translatedVideos : videos;
  const chapterNames = language === 'ru' ? ruChapters : chapters;
  const [study, setStudy] = useState<Study>(empty);
  const [ready, setReady] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [noteQuery, setNoteQuery] = useState('');
  const [level, setLevel] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [input, setInput] = useState<Record<string, string>>({});
  const dialog = useRef<HTMLDialogElement>(null);
  const current = useRef(study);
  const resume = useRef<Position | undefined>(undefined);
  const switchAnchor = useRef<Position | undefined>(undefined);
  const restoreOnReload = useRef(false);
  const [page, id, part, mode] = route.split('/');
  const stage = page === 'learn' && id ? stages.find(item => item.id === id) : undefined;
  const lesson = page === 'lesson' ? lessons.find(l => l.id === id) : undefined;
  const project = page === 'project' ? projectList.find(p => p.id === id) : undefined;
  const traceback = page === 'notes' && id === 'error' ? tracebacks.find(entry => entry.id === part) : undefined;
  const note = page === 'notes' && id ? lessons.find(l => l.id === id) : undefined;
  const watched = page === 'watch' || page === 'practice' ? walkthroughs.find(item => item.id === id) : undefined;
  const exercise = page === 'practice' && watched ? exercises[watched.id].find(item => item.id === part) ?? exercises[watched.id][0] : undefined;
  const extraNote = page === 'notes' ? extraNotes.find(item => item.id === id) : undefined;
  const video = videoList.find(v => v.lesson === lesson?.id);
  const expenseStep = lesson ? expenseRoute.find(step => step.id === lesson.id) : undefined;
  const stageLessons = lesson ? stages.find(item => item.lessons.includes(lesson.id))?.lessons : undefined;
  const stageNext = lesson && stageLessons ? stageLessons[stageLessons.indexOf(lesson.id) + 1] : undefined;
  const next = stageNext ? lessons.find(candidate => candidate.id === stageNext)
    : lesson?.id === 'expense-report' ? lessons.find(candidate => candidate.id === 'problem-solving')
    : lesson ? lessons[lessons.indexOf(lesson) + 1] : undefined;

  useEffect(() => {
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    try { if (localStorage.getItem(languageKey) === 'ru') setLanguage('ru'); } catch {}
    const sync = () => setRoute(window.location.hash.slice(1));
    try {
      const saved = readStudy(JSON.parse(localStorage.getItem(store) ?? 'null'), lessonIds, sections);
      if (saved) {
        current.current = saved; setStudy(saved);
        const [page, id, part, mode] = window.location.hash.slice(1).split('/');
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
        const reloading = navigation?.type === 'reload';
        if (page === 'lesson' && mode !== 'lookup' && mode !== 'again' && saved.last?.id === id && (reloading || !part || part === saved.last.section)) {
          resume.current = saved.last;
          restoreOnReload.current = reloading;
        }
      }
    } catch { setMessage('Saved study data could not be read.'); }
    sync();
    setReady(true);
    const shortcuts = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault(); setSearch(true);
      }
    };
    window.addEventListener('hashchange', sync);
    window.addEventListener('keydown', shortcuts);
    return () => {
      history.scrollRestoration = previousRestoration;
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('keydown', shortcuts);
    };
  }, []);
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    const target = switchAnchor.current;
    switchAnchor.current = undefined;
    if (target && target.id === id) restorePosition(target);
  }, [language, id]);
  function changeLanguage(nextLanguage: Language) {
    if (nextLanguage === language) return;
    if (lesson) switchAnchor.current = readPosition(lesson.id);
    setLanguage(nextLanguage);
    try { localStorage.setItem(languageKey, nextLanguage); } catch {}
  }
  useEffect(() => {
    if (search) dialog.current?.showModal();
    else dialog.current?.close();
  }, [search]);
  function save(patch: Partial<Study>, render = true) {
    const updated = { ...current.current, ...patch };
    current.current = updated;
    if (render) setStudy(updated);
    try { localStorage.setItem(store, JSON.stringify(updated)); }
    catch { setMessage('Browser storage is unavailable. Export your study history before leaving.'); }
  }
  useEffect(() => {
    if (!ready) return;
    if (project) save({ project: project.id });
    if (!lesson) {
      setStudy(current.current);
      const target = project && part ? document.getElementById(part) : null;
      if (target) {
        target.scrollIntoView();
        target.focus({ preventScroll: true });
      } else window.scrollTo(0, 0);
      return;
    }
    if (mode === "lookup") setStudy(current.current);
    const target = resume.current;
    resume.current = undefined;
    const restore = target?.id === lesson.id && (restoreOnReload.current || !part || target.section === part);
    restoreOnReload.current = false;
    const section = restore ? target.section : part;
    const heading = section && Object.hasOwn(sections, section) ? document.getElementById(section) : null;
    if (restore) restorePosition(target);
    else if (heading) heading.scrollIntoView();
    else window.scrollTo(0, 0);
    function record() {
      if (mode === "lookup" || dialog.current?.open || !lesson || location.hash.slice(1).split('/')[1] !== lesson.id) return;
      const position = readPosition(lesson.id);
      if (position) save({ last: position }, false);
    }
    record();
    window.addEventListener('scroll', record, { passive: true });
    window.addEventListener('pagehide', record);
    return () => {
      window.removeEventListener('scroll', record);
      window.removeEventListener('pagehide', record);
    };
  }, [route, lesson?.id, part, project?.id, ready, mode]);
  function toggle(key: 'bookmarks' | 'done' | 'practiceAgain', value: string) {
    const items = current.current[key];
    save({ [key]: items.includes(value) ? items.filter(i => i !== value) : [...items, value] });
  }
  function personal(key: string) {
    const saved = study.bookmarks.includes(key);
    return <div className="personal">
      <button className="button secondary" aria-pressed={saved} onClick={() => toggle('bookmarks', key)}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />{saved ? t('Bookmarked') : t('Bookmark')}</button>
      <label htmlFor="personal-note">{t('Your note')}</label>
      <textarea id="personal-note" placeholder={t('Write a reminder for next time…')} value={study.notes[key] ?? ''} onChange={e => save({ notes: { ...current.current.notes, [key]: e.target.value } })} />
      <small>{t('Saved in this browser as you type.')}</small>
    </div>;
  }
  function editor(l: Lesson, key = l.id, predict = false) {
    return <Playground key={key} language={language} predict={predict} initial={l.example} code={study.drafts[key] ?? l.example} input={input[key] ?? l.stdin}
      update={code => save({ drafts: { ...current.current.drafts, [key]: code } })} />;
  }
  function tryCard(key: string, code: string) {
    save({ drafts: { ...current.current.drafts, [key]: code } });
    document.getElementById('note-editor')?.scrollIntoView({ block: 'center' });
    document.querySelector<HTMLTextAreaElement>('#note-editor .playground textarea')?.focus({ preventScroll: true });
  }
  function exportStudy() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(current.current, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url; link.download = 'python-study-history.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const last = lessons.find(l => l.id === study.last?.id);
  const lessonAliases = (id: string) => [sourceLessons.find(l => l.id === id)?.aliases, ruLessons[id]?.aliases].join(' ');
  const lessonText = (l: Lesson, index: number) => [sourceLessons[index], translatedLessons[index]].flatMap(item =>
    [item.topic, item.title, item.goal, item.aliases, item.mistake, ...item.explanation]).concat(l.example, study.notes['note:' + l.id] ?? '', study.notes['lesson:' + l.id] ?? '').join(' ');
  const searchLessons = lessons.filter((l, index) => matches(lessonText(l, index), query))
    .sort((a, b) => Number(matches(lessonAliases(b.id), query)) - Number(matches(lessonAliases(a.id), query)));
  const errorURL = (id: string) => '#notes/error/' + id;
  const findTracebacks = (words: string) => tracebacks.filter(entry => matches([entry.id, entry.error, entry.aliases, entry.en, entry.ru].join(' '), words));
  const searchErrors = findTracebacks(query);
  const noteErrors = findTracebacks(noteQuery);
  const findExtraNotes = (words: string) => extraNotes.filter(entry => matches([entry.title.en, entry.title.ru, entry.goal.en, entry.goal.ru, entry.aliases,
    ...noteCards[entry.id].flatMap(card => [card.title.en, card.title.ru])].join(' '), words));
  const searchWatch = walkthroughs.filter(item => matches([item.title.en, item.title.ru, item.summary.en, item.summary.ru, item.topic.en, item.file].join(' '), query));
  const searchExtraNotes = findExtraNotes(query);
  const matchingExtraNotes = findExtraNotes(noteQuery);
  const matchingNotes = lessons.filter((l, index) => matches(lessonText(l, index), noteQuery));
  const searchProjects = projectList.filter((p, index) => matches([projects[index], translatedProjects[index]].flatMap(item => [item.title, item.summary, ...item.steps.flat()]).join(' '), query));
  const searchVideos = videoList.filter(v => matches([v.title, 'David J Malan Harvard', v.level, t(v.level), lessons.find(l => l.id === v.lesson)?.topic].join(' '), query));
  const lookup = (lookupId: string) => lessonURL(lookupId, 'explain') + '/lookup';
  const practiceShelf = study.practiceAgain.flatMap(id => {
    const exercise = lessons.find(lesson => lesson.id === id);
    return exercise ? [exercise] : [];
  });
  return <>
    <header className="header"><div className="header-inner">
      <a className="brand" href="#"><span className="brand-icon"><Terminal size={17} /></span><span>Py<span className="brand-muted">Flow</span></span></a>
      <nav aria-label={t('Main navigation')}>{[['Learn', 'learn'], ['Tutorials', 'tutorials'], ['Notes', 'notes'], ['Projects', 'projects']].map(([label, path]) =>
        <a key={path} data-active={page === path || (path === 'learn' && (!page || page === 'lesson' || page === 'watch' || page === 'practice')) || (path === 'projects' && page === 'project')} href={'#' + path}>{t(label)}</a>)}</nav>
      <button className="search-trigger" aria-label={t('Search')} onClick={() => { setQuery(''); setSearch(true); }}><Search size={17} /><span>{t('Search')}</span><kbd>⌘ K</kbd></button>
      <div className="language-switch" role="group" aria-label={t('Language')}>
        <button type="button" lang="en" aria-label="English" aria-pressed={language === 'en'} onClick={() => changeLanguage('en')}>EN</button><span aria-hidden="true">/</span>
        <button type="button" lang="ru" aria-label="Русский" aria-pressed={language === 'ru'} onClick={() => changeLanguage('ru')}>RU</button>
      </div>
    </div></header>

    {!page && <main className="container">
      <WatchHero language={language} solved={study.solved ?? []} />
      <div className="desk-heading"><h2>{t('Study desk')}</h2></div>
      <section className="study-session">
        <p className="eyebrow">{t(last ? 'Pick up where you left off' : 'Getting started')}</p>
        <h2>{last?.title ?? t('Write your first Python script')}</h2>
        <p>{last && study.last ? chapterNames[last.chapter] + ' · ' + t(sections[study.last.section]) : lessons[0].goal}</p>
        <a className="button solid" href={lessonURL(last?.id ?? first.id, study.last?.section)} onClick={() => { resume.current = current.current.last; }}>{last ? t('Continue') : t('Start lesson')}</a>
      </section>
      <section className="study-path" aria-labelledby="path-title">
        <h2 id="path-title">{t('Learning path')}</h2>
        <ol>{stages.map(item => <li key={item.id}><a href={'#learn/' + item.id}>{item[language].title}<ChevronRight size={17} aria-hidden="true" /></a></li>)}</ol>
      </section>
      <WatchGrid language={language} solved={study.solved ?? []} />
    </main>}

    {page === 'learn' && <main className="container inner-page narrow">
      {stage ? <>
        <a href="#learn">{t('Full curriculum')}</a>
        <h1>{stage[language].title}</h1><p className="lede">{stage[language].goal}</p>
        <h2>{t('Prerequisites')}</h2><p>{stage[language].requirements}</p>
        {stage.prerequisites.length > 0 && <ul>{stage.prerequisites.map(key => <li key={key}><a href={lessonURL(key)}>{lessons.find(l => l.id === key)?.title}</a></li>)}</ul>}
        {stage.id === 'machine-learning' && <p><a href="#project/capstone">{language === 'ru' ? 'Итоговый проект' : 'Capstone project'}</a></p>}
        {stage.lessons.length > 0 && <><h2>{t('Lessons in this stage')}</h2><ol>{stage.lessons.map(key => {
          const step = stage.id === 'foundations' ? expenseRoute.find(item => item.id === key) : undefined;
          return <li key={key}><a href={lessonURL(key)}>{lessons.find(l => l.id === key)?.title}</a>{study.done.includes(key) && <span className="stage-done"> · {t('Completed')}</span>}
            {step && <div className="foundation-step"><p>{step[language]}</p>{step.code && <pre>{step.code}</pre>}</div>}</li>;
        })}</ol></>}
      </> : <>
        <h1>{t('Curriculum')}</h1>
        <ul>{stages.map(item => <li key={item.id}><a href={'#learn/' + item.id}>{item[language].title}</a></li>)}</ul>
        <ChapterList lessons={lessons} chapterNames={chapterNames} done={study.done} />
      </>}
    </main>}

    {lesson && <main className="container lesson-layout">
      <aside className="sidebar"><a className="text-link" href="#learn">{t('Full curriculum')}</a><ChapterList lessons={lessons} chapterNames={chapterNames} selected={lesson} done={study.done} /></aside>
      <article className="lesson-content" key={lesson.id}>
        <details className="mobile-contents"><summary>{t('Contents')}</summary><ChapterList lessons={lessons} chapterNames={chapterNames} selected={lesson} done={study.done} /></details>
        {mode === 'lookup' && last && study.last && <p><a href={lessonURL(last.id, study.last.section)} onClick={() => { resume.current = current.current.last; }}>{t('Back to current lesson')}</a></p>}
        <p className="eyebrow">{chapterNames[lesson.chapter]}</p><h1>{lesson.title}</h1><p className="lede">{lesson.goal}</p>
        <nav className="section-nav" aria-label={t('Lesson sections')}>{Object.entries(sections).filter(([key]) => key !== 'watch' || video).map(([key, label]) =>
          <a key={key} href={lessonURL(lesson.id, key as Section) + (mode === "lookup" ? "/lookup" : "")}>{t(label)}</a>)}</nav>
        {video && <section id="watch" data-reading-section><h2>{t('Tutorial')}</h2><VideoPlayer language={language} video={video} /></section>}
        <LessonWorkspace language={language} deeper={deeper[lesson.id]?.[language]} example={<>
          {lesson.id === 'loops' ? <><LoopPicture language={language} code={lesson.example} /><details className="reveal"><summary>{t('Expected output')}</summary><pre>{lesson.output}</pre></details></> : <>
            {lesson.id === 'numpy-arrays' && <NumPyWeek language={language} />}
            {lesson.id === 'pandas-lab' && <PandasLab language={language} />}
            {lesson.id === 'attendance-statistics' && <AttendanceChart language={language} />}
            {lesson.id === 'sql-pandas' && <SqlPandas language={language} />}
            {lesson.id === 'attendance-model' && <ModelResults language={language} />}
            <pre>{lesson.example}</pre>
            {lesson.id === 'join' && <><JoinPicture language={language} draft={study.drafts[lesson.id] ?? lesson.example} /><p><a href={lessonURL(lesson.id, 'practice') + (mode === 'lookup' ? '/lookup' : '')}>{t('Try it in the editor')}</a></p></>}
            {lesson.id === 'lists' && <IndexPicture language={language} />}
            {lesson.id === 'copying' && <CopyPicture language={language} />}
            {lesson.id === 'functions' && <ReturnPicture language={language} />}
            {lesson.id === 'iterators' && <GeneratorPicture language={language} />}
            <h3>{t('Expected output')}</h3><pre>{lesson.output}</pre>
          </>}
          {walkthroughsFor(lesson.id).map(item => <div className="watch-block" key={item.id}>
            <h3>{language === 'ru' ? 'Смотреть по шагам' : 'Watch it run'}: {item.title[language]}</h3>
            <CodeWalkthrough walkthrough={item} language={language} />
            <p><a href={lessonURL(lesson.id, 'practice') + (mode === 'lookup' ? '/lookup' : '')}
              onClick={() => { save({ drafts: { ...current.current.drafts, [lesson.id]: item.code } }); document.getElementById('practice')?.scrollIntoView(); }}>{t('Try it in the editor')}</a> · <a href={'#practice/' + item.id}>{t('Practice')}: {item.title[language]}</a></p>
          </div>)}
          {expenseStep?.code && <div className="foundation-step">
            <h3>{language === 'ru' ? 'Шаг к отчёту о расходах' : 'A step toward the expense report'}</h3>
            <p>{expenseStep[language]}</p><pre>{expenseStep.code}</pre>
          </div>}
        </>} explanation={<>{lesson.explanation.map((line, i) => <p key={i}>{line}</p>)}<p className="callout"><strong>{t('Common mistake.')}</strong> {lesson.mistake}</p><a href={lesson.docs} target="_blank" rel="noreferrer">{t('Read the official documentation')}</a>
          {projectConnections.filter(connection => connection.lesson === lesson.id).map(connection =>
            <p className="project-revisit" key={connection.anchor}><a href={`#project/${connection.project}/${connection.anchor}`}>
              {t('Used in this project')} · {connection[language].title}
            </a></p>)}
        </>} coding={<><p>{lesson.change}</p>
          {lesson.terminal ? <><p>{t('Run this example in a local terminal.')}</p><pre>{lesson.terminal}</pre></> : <>
            {lesson.stdin !== undefined && <label className="input-label">{t('Program input')} <textarea value={input[lesson.id] ?? lesson.stdin} onChange={event => setInput({ ...input, [lesson.id]: event.target.value })} /></label>}
            {editor(lesson, lesson.id, ['strings', 'loops', 'functions', 'numpy-arrays'].includes(lesson.id))}
          </>}
          {['variables', 'loops', 'csv', 'tests'].includes(lesson.id) && <p className="project-revisit"><a href="#project/spending">{t('Revisit the spending report')}</a>. {t({ variables: 'Calculate a subtotal in cents before working with a collection.', loops: 'Replace one calculation per expense with a running total.', csv: 'Read the expenses from a file so you can change the inputs independently.', tests: 'Check that repeat categories and empty input produce the right totals.' }[lesson.id] ?? '')}</p>}
        </>} exercise={<>
          <div className="exercise-heading"><h3>{t('Your turn')}</h3><button type="button" className="button secondary"
            aria-pressed={study.practiceAgain.includes(lesson.id)} onClick={() => toggle('practiceAgain', lesson.id)}>
            {t(study.practiceAgain.includes(lesson.id) ? 'Saved for practice' : 'Save for practice')}
          </button></div><p>{lesson.task}</p>
          {lesson.id === 'expense-report' && <ExpensePractice language={language} draft={study.drafts['exercise:expense-report'] ?? ''}
            update={code => save({ drafts: { ...current.current.drafts, 'exercise:expense-report': code } })} />}
          <details className="reveal"><summary>{t('Show hint')}</summary><p>{lesson.hint}</p></details>
          <details className="reveal"><summary>{t('Show worked solution')}</summary><pre>{lesson.solution}</pre><p>{language === "ru" ? ruLessons[lesson.id].solutionNote : solutionNotes[lesson.id]}</p>{!lesson.terminal && <button className="button secondary" onClick={() => save({ drafts: { ...current.current.drafts, [lesson.id]: lesson.solution } })}>{t('Load solution in editor')}</button>}</details>
        </>} />
        <section id="notes" data-reading-section><h2>{t('Personal note')}</h2><p><a href={notebookURL(lesson.id)}>{t("Quick reference")}</a> · {lesson.topic}</p>{personal('lesson:' + lesson.id)}</section>
        <div className="lesson-actions"><button className="button secondary" aria-pressed={study.done.includes(lesson.id)} onClick={() => toggle('done', lesson.id)}><Check size={17} />{study.done.includes(lesson.id) ? t('Completed') : t('Mark complete')}</button>{next && <a className="button solid" href={lessonURL(next.id)}>{t('Next lesson')}</a>}</div>
      </article>
    </main>}

    {page === 'watch' && watched && <main className="container inner-page narrow">
      <WatchPage key={watched.id} walkthrough={watched} language={language} code={study.drafts['watch:' + watched.id] ?? watched.code}
        update={code => save({ drafts: { ...current.current.drafts, ['watch:' + watched.id]: code } })} />
    </main>}

    {watched && exercise && <main className="container inner-page narrow">
      <PracticePage key={watched.id + exercise.id} walkthrough={watched} exercises={exercises[watched.id]} exercise={exercise} language={language} solved={study.solved ?? []}
        code={study.drafts[`practice:${watched.id}/${exercise.id}`] ?? exercise.starter}
        update={code => save({ drafts: { ...current.current.drafts, [`practice:${watched.id}/${exercise.id}`]: code } })}
        onSolved={() => save({ solved: [...new Set([...current.current.solved ?? [], watched.id + '/' + exercise.id])] })} />
    </main>}

    {page === 'tutorials' && <main className="container inner-page"><h1>{t('Tutorials')}</h1><p className="lede">{t('Find a video by topic or level. Each tutorial links to the lesson where you can practice.')}</p>
      <div className="filters"><label>{t('Topic')}<select value={topic} onChange={e => setTopic(e.target.value)}><option value="">{t('All topics')}</option>{videoList.map(v => <option key={v.code} value={v.lesson}>{lessons.find(l => l.id === v.lesson)?.topic}</option>)}</select></label>
      <label>{t('Level')}<select value={level} onChange={e => setLevel(e.target.value)}><option value="">{t('All levels')}</option>{levels.map(l => <option key={l} value={l}>{t(l)}</option>)}</select></label></div>
      {videoList.filter(v => (!topic || v.lesson === topic) && (!level || v.level === level)).map(v => <article className="list-item" key={v.code}><p className="eyebrow">{t(v.level)} · David J. Malan, Harvard CS50</p><h2>{v.title}</h2><p className="video-languages">{t('Audio: English · Captions: English')}</p><p><a href={lessonURL(v.lesson, 'watch')}>{lessons.find(l => l.id === v.lesson)?.title}</a></p><a href={'https://video.cs50.io/' + v.code} target="_blank" rel="noreferrer">{t('Open original video')}</a></article>)}
      {!videoList.some(v => (!topic || v.lesson === topic) && (!level || v.level === level)) && <p>{t('No tutorials match these filters.')}</p>}
    </main>}

    {page === 'notes' && <main className="container inner-page narrow">
      {traceback ? <>
        <a href="#notes">{t('All notes')}</a><h1>{traceback.id}</h1>
        <h2>{t('Last line of the traceback')}</h2><pre lang="en">{traceback.error}</pre>
        <p>{traceback[language]}</p>
        <h2>{t('Repair the example')}</h2>
        <Playground key={traceback.id} language={language} initial={traceback.code} code={study.drafts['traceback:' + traceback.id] ?? traceback.code}
          update={code => save({ drafts: { ...current.current.drafts, ['traceback:' + traceback.id]: code } })} />
        <details className="reveal"><summary>{t('Show a minimal fix')}</summary><pre>{traceback.fix}</pre><p>{t('Expected output')} <code>{traceback.result}</code></p></details>
      </> : note ? <><a href="#notes">{t('All notes')}</a>
        <NotebookPage key={note.id} number={lessonIds.indexOf(note.id) + 1} title={note.topic} goal={note.goal} cards={noteCards[note.id] ?? []} language={language}
          onTry={code => tryCard(note.id, code)}>
          {note.explanation.slice(0, note.id === 'join' ? 3 : 1).map((line, i) => <p key={i}>{line}</p>)}
          <div id="note-editor">{note.terminal ? <pre>{note.example}</pre> : editor(note)}</div>
          <p><strong>{t('Common mistake.')}</strong> {note.mistake}</p><a href={lookup(note.id)}>{t('Read the lesson')}</a>
          <h2>{t('Personal note')}</h2>{personal('note:' + note.id)}
        </NotebookPage></> : extraNote ? <><a href="#notes">{t('All notes')}</a>
        <NotebookPage key={extraNote.id} number={extraNotes.indexOf(extraNote) + 1} title={extraNote.title[language]} goal={extraNote.goal[language]} cards={noteCards[extraNote.id]} language={language}
          onTry={code => tryCard('cards:' + extraNote.id, code)}>
          <div id="note-editor"><Playground language={language} initial={noteCards[extraNote.id][0].code} code={study.drafts['cards:' + extraNote.id] ?? noteCards[extraNote.id][0].code}
            update={code => save({ drafts: { ...current.current.drafts, ['cards:' + extraNote.id]: code } })} /></div>
          <h2>{t('Personal note')}</h2>{personal('note:' + extraNote.id)}
        </NotebookPage></> : <>
        <h1>{t('Notes')}</h1><p className="lede">{t('Look up a Python concept or a question you remember asking.')}</p>
        {practiceShelf.length > 0 && <section className="practice-shelf" aria-labelledby="practice-shelf-heading">
          <h2 id="practice-shelf-heading">{t('Practice again')}</h2>
          {practiceShelf.map(exercise => <article className="shelf-entry" key={exercise.id}>
            <p><a href={lessonURL(exercise.id, 'practice') + '/again'}>{exercise.title}</a><br />{exercise.task}</p>
            <button type="button" className="button secondary" aria-label={t('Remove from Practice again') + ' · ' + exercise.title}
              onClick={() => toggle('practiceAgain', exercise.id)}>{t('Remove')}</button>
          </article>)}
        </section>}
        <label className="input-label">{t('Search notebook')}<input value={noteQuery} onChange={e => setNoteQuery(e.target.value)} placeholder={t('combine list into text')} /></label>
        {matchingExtraNotes.length > 0 && <div className="note-shelf">{matchingExtraNotes.map(entry => <a key={entry.id} className="desk-card" href={notebookURL(entry.id)}>
          <h2>{entry.title[language]}</h2><p>{entry.goal[language]}</p></a>)}</div>}
        {matchingNotes.map(l => <article className="list-item" key={l.id}><h2><a href={notebookURL(l.id)}>{l.topic}</a></h2><p>{l.goal}</p></article>)}
        {noteErrors.length > 0 && <section><h2>{t('Traceback notebook')}</h2>{noteErrors.map(entry =>
          <article className="list-item" key={entry.id}><h3><a href={errorURL(entry.id)}>{entry.id}</a></h3><p>{entry[language]}</p></article>
        )}</section>}
        {!matchingNotes.length && !noteErrors.length && !matchingExtraNotes.length && <p>{t('No notes match that search.')}</p>}
      </>}
    </main>}

    {page === 'projects' && <main className="container inner-page"><h1>{t('Projects')}</h1><p className="lede">{t('Build a small program with sample data and check your results at each step.')}</p>
      <div className="project-grid">{projectList.map(p => <a className="desk-card" key={p.id} href={'#project/' + p.id}><span className="tile"><Code2 size={20} /></span><h2>{p.title}</h2><p>{p.summary}</p><span className="text-link">{t('Open project')} <ChevronRight size={16} /></span></a>)}</div>
    </main>}

    {project && <main className="container inner-page narrow"><a href="#projects">{t('All projects')}</a><h1>{project.title}</h1><p className="lede">{project.summary}</p>
      <h2>{t('Before you start')}</h2><ul>{project.prerequisites.map(key => <li key={key}><a href={lessonURL(key)}>{lessons.find(l => l.id === key)?.title}</a></li>)}</ul>
      <h2>{t('Files and setup')}</h2><p>{t('Download the files into the same folder, then open that folder in your terminal.')}</p><ul>
        <li><a download href={'/projects/' + project.id + '/starter.py'}>starter.py</a></li>
        <li><a download href={'/projects/' + project.id + '/' + project.data}>{project.data}</a></li>
      </ul><pre>{project.commands}</pre>
      {project.id === 'attendance' && <CsvPicture language={language} />}
      <h2>{t('Milestones')}</h2><ol className="project-steps">{project.steps.map(([action, result]) => <li key={action}><p>{action}</p><p><strong>{t('Check.')}</strong> {result}</p></li>)}</ol>
      {projectConnections.filter(connection => connection.project === project.id).map(connection => <section
        id={connection.anchor} key={connection.anchor} tabIndex={-1}>
        <h2>{connection[language].title}</h2><p>{connection[language].explanation}</p><pre>{connection.code}</pre>
        <p><a href={lessonURL(connection.lesson, 'explain')}>{t('Return to the lesson')}</a></p>
      </section>)}
      <h2>{t('Expected result')}</h2><pre>{project.output}</pre>
      {projectWalkthroughs.filter(example => example.project === project.id).map(example => <section id={example.id} key={example.id}>
        <h2>{example[language].title}</h2><p>{example[language].explanation}</p>
        <ul>{example.files.map(file => <li key={file}><a download href={'/projects/' + project.id + '/' + file}>{file}</a></li>)}</ul>
        <pre>{example.commands}</pre><pre>{example.output}</pre><p>{example[language].result}</p>
      </section>)}
      {project.id === 'capstone' ? <Capstone language={language} /> : <details className="reveal"><summary>{t('Reveal reference solution')}</summary><p><a download href={'/projects/' + project.id + '/solution.py'}>{t('Download solution.py')}</a></p><pre>{project.commands.replaceAll('starter.py', 'solution.py')}</pre>{project.id === 'spending' && <><p><a download href="/projects/spending/test_report.py">{t('Download test_report.py')}</a></p><pre>python3 -m unittest test_report</pre></>}</details>}
    </main>}

    <footer className="site-footer"><div className="container footer-inner"><span>PyFlow</span><div><button onClick={exportStudy}>{t('Export study history')}</button><label className="import-control">{t('Import study history')}<input type="file" accept="application/json,.json" onChange={async e => {
      const file = e.target.files?.[0]; e.target.value = '';
      if (!file) return;
      try {
        const data = readStudy(JSON.parse(await file.text()), lessonIds, sections);
        if (!data) throw new Error();
        if (!window.confirm(t('Replace your current browser study history with this file?'))) return;
        setMessage('Study history imported.');
        save({ ...data, last: data.last, project: data.project });
      } catch { setMessage('This file is not a valid study history export.'); }
    }} /></label></div>{message && <p role="status">{t(message)}</p>}</div></footer>

    <dialog ref={dialog} className="search-dialog" aria-label={t('Search lessons and notes')} onClose={() => setSearch(false)} onClick={e => { if (e.target === e.currentTarget) setSearch(false); }}>
      <div className="search-field"><Search size={18} /><input aria-label={t('Search lessons and notes')} autoFocus placeholder={t('Search lessons and notes')} value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => {
        if (e.key === 'Enter' && query.trim() && (searchErrors[0] || searchLessons[0])) {
          location.hash = searchErrors[0] ? errorURL(searchErrors[0].id) : lookup(searchLessons[0].id); setSearch(false);
        }
      }} /><button aria-label={t('Close search')} onClick={() => setSearch(false)}><X size={19} /></button></div>
      <div className="search-results">{searchErrors.map(entry => <div key={entry.id}><a href={errorURL(entry.id)} onClick={() => setSearch(false)}>{entry.id}</a></div>)}{searchLessons.map(l => <div key={l.id}><a href={lookup(l.id)} onClick={() => setSearch(false)}>{l.title}</a><a href={notebookURL(l.id)} onClick={() => setSearch(false)}>{t('Notes')} · {l.topic}</a></div>)}
      {searchWatch.map(item => <div key={item.id}><a href={'#watch/' + item.id} onClick={() => setSearch(false)}>{language === 'ru' ? 'Смотреть по шагам' : 'Watch it run'} · {item.title[language]}</a></div>)}
      {searchExtraNotes.map(entry => <div key={entry.id}><a href={notebookURL(entry.id)} onClick={() => setSearch(false)}>{t('Notes')} · {entry.title[language]}</a></div>)}
      {searchProjects.map(p => <div key={p.id}><a href={'#project/' + p.id} onClick={() => setSearch(false)}>{p.title}</a></div>)}
      {searchVideos.map(v => <div key={v.code}><a href={lessonURL(v.lesson, 'watch') + '/lookup'} onClick={() => setSearch(false)}>{v.title}</a></div>)}
      {!searchLessons.length && !searchProjects.length && !searchVideos.length && !searchErrors.length && !searchExtraNotes.length && !searchWatch.length && <p>{t('No matches found.')}</p>}</div>
    </dialog>
  </>;
}
