import { Component, type ReactNode } from 'react';

/** Shown when a page crashes or its files cannot be downloaded, for example after going offline. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="mx-auto max-w-[1040px] px-3 pt-16 sm:px-6">
        <h1 className="text-3xl font-bold">This page could not load</h1>
        <p className="mt-3 text-muted">Check your internet connection, then reload. Your progress is saved.</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-6 h-11 rounded-lg bg-dot px-5 font-semibold text-page hover:bg-call">Reload</button>
      </main>
    );
  }
}
