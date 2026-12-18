import NotebookLeaf from './NotebookLeaf';
import { paperCurlFrame } from '../../../utils/notebookCurl.js';

const coordinates = point => point.map(value => value.toFixed(2));
const polygonStyle = polygon => polygon.map(point => coordinates(point).map(value => `${value}px`).join(' ')).join(', ');
const polygonPath = polygon => `M${polygon.map(point => coordinates(point).join(',')).join('L')}Z`;

function PaperPrint({ face, pageNumbers, coverPrint }) {
  if (face.cover) return <div className="notebook-cover-print">{coverPrint}</div>;
  return <>
    <div className="notebook-entry"><NotebookLeaf page={face.page} chapter={face.chapter} /></div>
    {face.page && <span className="notebook-folio">{String(pageNumbers.get(face.page.id)).padStart(2, '0')}</span>}
  </>;
}

export function SheetPrint({ face, left, pageNumbers, coverPrint, className = '' }) {
  return <div className={`notebook-face-print ${className}`} data-left={left} data-cover={Boolean(face.cover)}>
    <PaperPrint face={face} pageNumbers={pageNumbers} coverPrint={coverPrint} />
  </div>;
}

export default function NotebookPageTurn({ leaf, pageNumbers, coverPrint, stripCount }) {
  return <>
    <svg className="notebook-turn-shadow" aria-hidden="true"><path /></svg>
    <div className="notebook-turn" aria-hidden="true">
      {Array.from({ length: stripCount }, (_, index) => (
        <div className="notebook-curl-strip" key={index} hidden>
          <SheetPrint face={leaf.front} left={false} pageNumbers={pageNumbers} coverPrint={coverPrint} className="notebook-front-print" />
          <SheetPrint face={leaf.back} left pageNumbers={pageNumbers} coverPrint={coverPrint} className="notebook-back-print" />
        </div>
      ))}
    </div>
  </>;
}

export function createSheetPainter(element, frontScroll, backScroll) {
  const motion = element.querySelector('.notebook-turn');
  const shadow = element.querySelector('.notebook-turn-shadow path');
  const strips = motion ? Array.from(motion.children) : [];
  return function paint(width, height, progress, flex, direction) {
    if (!strips.length) return;
    const { strips: visible, shadowOpacity } = paperCurlFrame(width, height, progress, false, { flex, stripCount: strips.length });
    let next = 0;
    motion.dataset.direction = direction;
    for (const [index, strip] of strips.entries()) {
      const band = visible[next];
      if (band?.i !== index) {
        if (!strip.hidden) strip.hidden = true;
        continue;
      }
      next++;
      if (strip.hidden) {
        strip.hidden = false;
        if (frontScroll) strip.querySelector('.notebook-front-print .notebook-entry').scrollTop = frontScroll;
        if (backScroll) strip.querySelector('.notebook-back-print .notebook-entry').scrollTop = backScroll;
      }
      strip.style.clipPath = `polygon(${polygonStyle(band.polygon)})`;
      strip.style.transform = `matrix3d(${band.matrix.map(value => value.toFixed(6)).join(',')})`;
      strip.style.setProperty('--paper-shade', band.shade);
      strip.toggleAttribute('data-back', band.back);
    }
    shadow.setAttribute('d', visible.map(band => polygonPath(band.shadow)).join(' '));
    shadow.style.opacity = shadowOpacity;
  };
}
