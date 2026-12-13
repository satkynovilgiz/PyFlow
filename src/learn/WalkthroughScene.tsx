import type { CSSProperties } from 'react';
import type { Cell, SceneItem } from '../../content/walkthroughs/types';
import type { Language } from '../../content/i18n';

type Columns = CSSProperties & { '--columns': number; '--cell': string };
// Cells in a row share one width that fits the longest value.
const columns = (values: string[], smallest = 54): Columns => ({
  '--columns': Math.max(values.length, 1), '--cell': Math.max(smallest, ...values.map(value => value.length * 11 + 16)) + 'px',
});

function SliceTitle({ code, legend }: { code: string; legend?: boolean }) {
  const slice = code.match(/^(\w+\[)([^:\]]*)(?:(:)([^:\]]*))?(?:(:)([^\]]*))?(\])$/);
  return <div className="wt-title">
    <code>{slice ? <>{slice[1]}<b data-part="start">{slice[2]}</b>{slice[3]}<b data-part="end">{slice[4]}</b>{slice[5]}<b data-part="step">{slice[6]}</b>{slice[7]}</> : code}</code>
    {legend && <small><b data-part="start">start</b> : <b data-part="end">stop</b> : <b data-part="step">step</b></small>}
  </div>;
}

function CellBox({ cell }: { cell: Cell }) {
  return <span className="wt-cell-column">
    {cell.top !== undefined && <small>{cell.top}</small>}
    <code className="wt-cell" data-state={cell.value ? cell.state ?? 'idle' : 'empty'} data-flip={cell.id}>{cell.value}</code>
    {cell.bottom !== undefined && <small>{cell.bottom}</small>}
  </span>;
}

function Item({ item, language }: { item: SceneItem; language: Language }) {
  switch (item.kind) {
    case 'title': return <SliceTitle code={item.code} legend={item.legend} />;
    case 'row': return <div className="wt-row">
      {item.label && <span className="wt-label">{item.label}</span>}
      <div className="wt-cells" style={columns(item.cells.map(cell => cell.value))}>
        {item.cells.map((cell, index) => <CellBox key={cell.id ?? index} cell={cell} />)}
        {!item.cells.length && <span className="wt-empty">{language === 'ru' ? 'пусто' : 'empty'}</span>}
        {item.markers?.map(marker => <span key={marker.color} className="wt-marker" data-part={marker.color}
          style={{ left: `calc(${marker.before} * (100% + var(--wt-gap)) / ${item.cells.length} - var(--wt-gap) / 2)` }}>
          <small>{marker.label?.[language] ?? (marker.color === 'start' ? 'start' : 'stop')}</small>
        </span>)}
      </div>
    </div>;
    case 'pairs': {
      const count = item.rows[0].values.length;
      return <div className="wt-pairs">
        <div className="wt-pair-labels" aria-hidden="true">{item.rows.map((row, index) => <span key={index} className="wt-label" data-small={row.small}>{row.label}</span>)}</div>
        <div className="wt-cells" style={{ ...columns(item.rows.flatMap(row => row.values), 84), '--columns': count } as Columns}>
          {item.rows[0].values.map((_, column) => <span key={column} className="wt-pair" data-state={column === item.active ? 'active' : column < (item.done ?? 0) ? 'dim' : 'idle'}>
            {item.rows.map((row, index) => <code key={index} className="wt-cell" data-small={row.small}>{row.values[column]}</code>)}
          </span>)}
          {item.active !== null && <span className="wt-pair-frame" style={{ left: `calc(${item.active} * (100% + var(--wt-gap)) / ${count})` }} />}
        </div>
      </div>;
    }
    case 'box': return <code className="wt-box" data-tone={item.tone} data-result={item.result}>{item.code}</code>;
    case 'assign': return <p className="wt-assign" data-fresh={item.fresh}><code>{item.name} = <span>{item.value}</span></code></p>;
    case 'print': return <div className="wt-print" data-stacked={item.stacked}><span className="wt-label">print</span>
      <span>{item.items.map((line, index) => <code key={index} data-active={line.active}>{line.text}</code>)}</span></div>;
    case 'scope': return <p className="wt-scope">{language === 'ru' ? 'внутри ' : 'inside '}<code>{item.name}()</code></p>;
  }
}

function itemKey(item: SceneItem, index: number) {
  if (item.kind === 'row') return 'row-' + (item.label ?? index);
  if (item.kind === 'assign') return 'assign-' + item.name;
  if (item.kind === 'box' || item.kind === 'title') return `${item.kind}-${index}-${item.code}`;
  return item.kind + '-' + index;
}

export function Scene({ items, language }: { items: SceneItem[]; language: Language }) {
  return <>{items.map((item, index) => <div className="wt-item" key={itemKey(item, index)}><Item item={item} language={language} /></div>)}</>;
}
