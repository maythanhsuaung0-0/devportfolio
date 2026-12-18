'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { buildNotebookSpreads, notebookChapters } from '../../../utils/notebookPages.js';
import NotebookPage from './NotebookPage';
import NotebookLeaf from './NotebookLeaf';
import NotebookBook from './NotebookBook';
import NotebookRobot from './NotebookRobot';
import useNotebookPages from './useNotebookPages';

const number = value => String(value).padStart(2, '0');

export function StaticNotebook({ pages }) {
  return <section className="notebook-static" id="about">
    <h2>About me</h2>
    {pages.map(page => <article key={page.id} id={page.chapter === 'work' && page.entry === 1 ? 'journey' : undefined}><NotebookPage page={page} /></article>)}
  </section>;
}

function ChapterLinks({ chapter, disabled, select }) {
  return <nav className="notebook-chapters" aria-label="Notebook chapters">
    {notebookChapters.map((item, index) => <button key={item.id} type="button"
      aria-current={chapter === item.id ? 'page' : undefined} aria-disabled={disabled}
      onClick={() => select(item.id)}>
      <span className="notebook-bookmark" data-chapter={item.id} aria-hidden="true" />
      <span className="notebook-chapter-number" aria-hidden="true">{number(index + 1)}</span>
      <span className="notebook-chapter-name">{item.label}</span>
    </button>)}
  </nav>;
}

export default function AboutNotebook({ pages, active, arrived, actor }) {
  const spreads = useMemo(() => buildNotebookSpreads(pages), [pages]);
  const { index, turn, request, complete } = useNotebookPages(spreads, active);
  const touch = useRef(null);
  const leftEntry = useRef(null);
  const rightEntry = useRef(null);
  const cover = useRef(null);
  const previousIndex = useRef(index);
  const closed = index === -1;
  const coverTurn = Boolean(turn?.cover);
  const shown = spreads[closed ? (turn?.to ?? 0) : index];
  const pageNumbers = new Map(pages.map((page, i) => [page.id, i + 1]));
  const select = chapter => request(spreads.findIndex(spread => spread.chapter === chapter));

  useLayoutEffect(() => {
    leftEntry.current.scrollTop = 0;
    rightEntry.current.scrollTop = 0;
    const previous = previousIndex.current;
    previousIndex.current = index;
    if (!active || previous === index || document.activeElement !== document.body) return;
    if (index === -1) cover.current?.querySelector('button')?.focus({ preventScroll: true });
    else if (previous === -1) leftEntry.current.focus({ preventScroll: true });
  }, [active, index]);

  function onKeys(event) {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const destination = {
      ArrowLeft: index - 1, ArrowRight: index + 1, Home: -1, End: spreads.length - 1,
    }[event.key];
    if (destination !== undefined) {
      event.preventDefault();
      event.stopPropagation();
      request(destination);
      return;
    }
    const entry = event.target.closest('.notebook-current');
    if (!entry || entry.scrollHeight <= entry.clientHeight) return;
    const distance = { ArrowUp: -36, ArrowDown: 36, PageUp: -entry.clientHeight, PageDown: entry.clientHeight }[event.key];
    if (!distance) return;
    event.preventDefault();
    event.stopPropagation();
    entry.scrollTop += distance;
  }

  function onTouchStart(event) {
    touch.current = null;
    if (event.touches.length !== 1 || event.target.closest('button')) return;
    const point = event.touches[0];
    touch.current = { x: point.clientX, y: point.clientY, time: performance.now() };
  }

  function onTouchEnd(event) {
    const start = touch.current;
    touch.current = null;
    if (!start || event.touches.length || !matchMedia('(max-width: 700px)').matches) return;
    const point = event.changedTouches[0];
    const x = point.clientX - start.x;
    const y = point.clientY - start.y;
    if (Math.abs(x) < 48 || Math.abs(x) < Math.abs(y) * 1.6 || performance.now() - start.time > 700) return;
    request(index + (x < 0 ? 1 : -1));
  }

  const displayCover = closed && !turn;
  const displaySpread = !closed && !coverTurn;
  const last = index === spreads.length - 1;
  const coverPrint = <>
    <p className="notebook-label">About me</p>
    <h2>May&apos;s<br />notebook<span>.</span></h2>
    <ChapterLinks disabled={Boolean(turn)} select={select} />
  </>;

  return <section className="about-notebook" aria-label="About me notebook" tabIndex={0}
    data-open={arrived} data-closed={closed && !coverTurn} data-doodle={!shown.right && !closed}
    onKeyDown={onKeys} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
    onTouchCancel={() => { touch.current = null; }}>
    <div className="notebook-spread" data-visible={displaySpread} data-animating={Boolean(turn)} inert={!displaySpread} aria-hidden={!displaySpread}>
      <div className="notebook-left">
        <article className="notebook-entry notebook-current" ref={leftEntry} tabIndex={0}
          aria-label={shown.left.title}>
          <NotebookLeaf page={shown.left} chapter={shown.chapter} />
        </article>
        <span className="notebook-folio">{number(pageNumbers.get(shown.left.id))}</span>
        <button type="button" className="notebook-corner notebook-corner-previous" aria-label="Turn to previous notebook page"
          aria-disabled={Boolean(turn)} onClick={() => request(index - 1)} />
      </div>
      <div className="notebook-reader">
        <article className="notebook-entry notebook-current" ref={rightEntry} tabIndex={0}
          aria-label={shown.right?.title || 'Illustrated page'}>
          <NotebookLeaf page={shown.right} chapter={shown.chapter} />
        </article>
        {shown.right && <span className="notebook-folio">{number(pageNumbers.get(shown.right.id))}</span>}
        {!last && <button type="button" className="notebook-corner notebook-corner-next" aria-label="Turn notebook page"
          aria-disabled={Boolean(turn)} onClick={() => request(index + 1)} />}
      </div>
      <nav className="notebook-controls" aria-label="Notebook pages">
        <button type="button" aria-label="Previous notebook page" aria-disabled={Boolean(turn)} onClick={() => request(index - 1)}>←</button>
        {last
          ? <button type="button" className="notebook-close" aria-disabled={Boolean(turn)} onClick={() => request(-1)}>Close book</button>
          : <button type="button" aria-label="Next notebook page" aria-disabled={Boolean(turn)} onClick={() => request(index + 1)}>→</button>}
      </nav>
      {!closed && <div className="notebook-open-chapters"><ChapterLinks chapter={shown.chapter} disabled={Boolean(turn)} select={select} /></div>}
    </div>
    {displayCover && <div ref={cover} className="notebook-cover">
      <div className="notebook-cover-front">{coverPrint}</div>
    </div>}
    <NotebookBook spreads={spreads} index={index} turn={turn} pageNumbers={pageNumbers}
      coverPrint={coverPrint} leftEntry={leftEntry} rightEntry={rightEntry} onComplete={complete} />
    <NotebookRobot actor={actor} arrived={arrived} page={shown.left} last={last} />
    <span className="sr-only" role="status" aria-live="polite">{closed ? 'Notebook cover' : `${shown.left.title}${shown.right ? ' and ' + shown.right.title : ''}`}</span>
  </section>;
}
