import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { notes } from './notes';

const LessonPage = lazy(() => import('./pages/Lesson').then((page) => ({ default: page.LessonPage })));
const NotesPage = lazy(() => import('./pages/Notes').then((page) => ({ default: page.NotesPage })));
const PracticeListPage = lazy(() => import('./pages/PracticeList').then((page) => ({ default: page.PracticeListPage })));
const PracticePage = lazy(() => import('./pages/Practice').then((page) => ({ default: page.PracticePage })));

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>
    <BrowserRouter>
      <Suspense fallback={<p role="status" className="p-6 text-muted">Loading...</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/lesson/:id" element={<LessonPage />} />
          <Route path="/notes" element={<Navigate to={`/notes/${notes[0]?.id}`} replace />} />
          <Route path="/notes/:topic" element={<NotesPage />} />
          <Route path="/practice" element={<PracticeListPage />} />
          <Route path="/practice/:id" element={<PracticePage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);
