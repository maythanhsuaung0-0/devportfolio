import { storyPages, studyFallback, workFallback } from './notebookFallback.js';

export const notebookChapters = [
  { id: 'story', label: 'Story' },
  { id: 'work', label: 'Work' },
  { id: 'study', label: 'Study' },
];

const clean = value => typeof value === 'string' ? value.trim() : '';
const list = value => (Array.isArray(value) ? value : clean(value).split(/[,\n]+/)).map(clean).filter(Boolean);
const month = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });

function formatDate(date) {
  return /^\d{4}-\d{2}(?:-\d{2})?$/.test(date) && Number.isFinite(Date.parse(date))
    ? month.format(new Date(date))
    : clean(date);
}

function datesFor(record) {
  const start = formatDate(record.startDate);
  const end = record.isCurrentJob ? 'Present' : formatDate(record.endDate);
  return [start, end].filter(Boolean).join(' – ') || clean(record.year);
}

function achievements(record) {
  const [first, second, ...rest] = (record?.responsibilities || []).map(clean).filter(Boolean);
  // Keep every source line and metric while grouping longer lists into three bullets.
  return [first, second, rest.join(' ')].filter(Boolean);
}

function educationCopy(value) {
  return value.replaceAll(' - ', ' – ')
    .replace(/\bObject Oriented\b/i, 'Object-Oriented')
    .replace(/^Data Structure and Algorithm$/i, 'Data Structures and Algorithms')
    .replace(/^AI Research and interdisciplinary Club$/i, 'AI Research and Interdisciplinary Club')
    .replace(/^Girls who Code$/i, 'Girls Who Code')
    .replace(/school of Information Technology Club/i, 'School of Information Technology Club');
}

export function buildNotebookPages({ experience = [], education = [] }, { legacyFallback = false } = {}) {
  const availableWork = legacyFallback ? [] : experience.filter(record => clean(record?.role));
  const usedWork = new Set();
  const work = workFallback.map(({ match, role, start, ...entry }) => {
    const record = availableWork.find(item => !usedWork.has(item) && match.test(item.company || '') && (!role || role.test(item.role)));
    if (record) usedWork.add(record);
    return {
      ...entry,
      title: clean(record?.role) || entry.title,
      organization: clean(record?.company).replaceAll(' - ', ' – ') || entry.organization,
      dates: (record && datesFor(record)) || entry.dates,
      order: clean(record?.startDate) || start,
      bullets: achievements(record),
    };
  });
  for (const [index, record] of availableWork.entries()) {
    if (usedWork.has(record)) continue;
    work.push({
      id: `work-${record.id ?? index}`, title: record.role, organization: clean(record.company),
      order: clean(record.startDate), dates: datesFor(record), bullets: achievements(record),
    });
  }
  work.sort((a, b) => b.order.localeCompare(a.order));

  const availableStudy = legacyFallback ? [] : education.filter(record => clean(record?.degree));
  const usedStudy = new Set();
  const study = studyFallback.map(({ match, ...entry }) => {
    const record = availableStudy.find(item => !usedStudy.has(item) && match.test(item.school || ''));
    if (record) usedStudy.add(record);
    const title = clean(record?.degree).replace(/^Bachelor['’]s$/i, 'Bachelor’s Degree');
    const organization = clean(record?.school).replaceAll(' - ', ' – ').replace(/^Nanyang Polytechnics$/i, 'Nanyang Polytechnic');
    const courses = list(record?.courseWork).map(educationCopy);
    const activities = list(record?.cca).map(educationCopy);
    return {
      ...entry,
      title: title || entry.title,
      organization: organization || entry.organization,
      major: clean(record?.major) || entry.major,
      gpa: clean(record?.cgpa) || entry.gpa,
      year: clean(record?.year),
      courses: courses.length ? courses : entry.courses,
      activities: activities.length ? activities : entry.activities,
    };
  });
  for (const [index, record] of availableStudy.entries()) {
    if (usedStudy.has(record)) continue;
    study.push({
      id: `study-${record.id ?? index}`, title: record.degree, organization: clean(record.school),
      major: clean(record.major), year: clean(record.year), gpa: clean(record.cgpa),
      courses: list(record.courseWork), activities: list(record.cca),
    });
  }

  return [storyPages, work, study].flatMap((entries, chapterIndex) => entries.map((entry, index) => {
    const { order, ...content } = entry;
    return { ...content, chapter: notebookChapters[chapterIndex].id, entry: index + 1, chapterTotal: entries.length };
  }));
}

export function buildNotebookSpreads(pages) {
  return notebookChapters.flatMap(chapter => {
    const entries = pages.filter(page => page.chapter === chapter.id);
    const spreads = [];
    for (let index = 0; index < entries.length; index += 2) {
      spreads.push({ id: entries[index].id, chapter: chapter.id, left: entries[index], right: entries[index + 1] || null });
    }
    return spreads;
  });
}
