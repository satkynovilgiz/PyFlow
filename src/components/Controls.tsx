import type { ReactNode } from 'react';

export const speeds = [0.5, 1, 2] as const;
export type Speed = (typeof speeds)[number];

const speedKey = 'pyflow-speed';

export function loadSpeed(): Speed {
  try {
    const saved = Number(localStorage.getItem(speedKey));
    return speeds.find((speed) => speed === saved) ?? 1;
  } catch {
    return 1;
  }
}

export function saveSpeed(speed: Speed) {
  try {
    localStorage.setItem(speedKey, String(speed));
  } catch {
    // Storage is blocked, so the choice lasts for this lesson only.
  }
}

type Props = {
  playing: boolean;
  atStart: boolean;
  atEnd: boolean;
  speed: Speed;
  onRestart: () => void;
  onPrev: () => void;
  onToggle: () => void;
  onNext: () => void;
  onSpeed: (speed: Speed) => void;
};

const icons = {
  restart: 'M6 5h2v14H6zM19 5v14L9 12z',
  prev: 'M16 5v14L6 12z',
  play: 'M8 5v14l11-7z',
  pause: 'M7 5h4v14H7zM13 5h4v14h-4z',
  next: 'M8 5v14l10-7z',
};

const Icon = ({ name }: { name: keyof typeof icons }) => (
  <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden><path d={icons[name]} /></svg>
);

function Button({ onClick, disabled, primary, children }: { onClick: () => void; disabled?: boolean; primary?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex h-11 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors disabled:opacity-40 ${
        primary ? 'w-24 border-dot bg-dot text-page enabled:hover:bg-call' : 'border-line bg-panel text-ink enabled:hover:border-box-line enabled:hover:bg-box'}`}
    >
      {children}
    </button>
  );
}

export function Controls(props: Props) {
  return (
    // A mouse click must not move focus to a button, or Space would press it again instead of playing.
    <div className="mt-4 flex flex-wrap items-center justify-center gap-2" onMouseDown={(event) => event.preventDefault()}>
      <Button onClick={props.onRestart} disabled={props.atStart}>
        <Icon name="restart" /><span className="sr-only sm:not-sr-only">Restart</span>
      </Button>
      <Button onClick={props.onPrev} disabled={props.atStart}><Icon name="prev" />Prev</Button>
      <Button onClick={props.onToggle} primary>
        <Icon name={props.playing ? 'pause' : 'play'} />{props.playing ? 'Pause' : 'Play'}
      </Button>
      <Button onClick={props.onNext} disabled={props.atEnd}>Next<Icon name="next" /></Button>
      <div role="group" aria-label="Speed" className="flex h-11 rounded-lg border border-line bg-panel p-1">
        {speeds.map((speed) => (
          <button
            key={speed}
            type="button"
            aria-pressed={speed === props.speed}
            onClick={() => props.onSpeed(speed)}
            className={`w-12 rounded-md font-mono text-xs transition-colors ${speed === props.speed ? 'bg-box-line text-ink' : 'text-muted hover:text-ink'}`}
          >
            {speed}x
          </button>
        ))}
      </div>
    </div>
  );
}
