import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildNotebookPages } from '../utils/notebookPages.js';

test('the owner-supplied notebook has ten pages across exactly three chapters', () => {
  const pages = buildNotebookPages({ experience: [], education: [] });
  assert.equal(pages.length, 10);
  assert.deepEqual([...new Set(pages.map(page => page.chapter))], ['story', 'work', 'study']);
  assert.equal(pages[3].title, 'Programming Tutor');
  assert.equal(pages[7].title, 'Software Engineer Intern');
  assert.equal(pages[8].gpa, '3.93/4.0');
  assert.equal(pages[9].gpa, '3.89/4.0');
  assert.ok(pages.slice(3, 8).every(page => page.bullets.length === 0), 'missing achievements stay absent');
});

test('the adapter keeps published metrics, formats dates, and orders additional experience', () => {
  const source = {
    experience: [
      { id: 'older', role: 'Developer', company: 'Another team', startDate: '2019-07-15', responsibilities: ['Shipped a release'] },
      { id: 'tutor', role: 'Programming Tutor', company: 'CUNY - New York City College of Technology', startDate: '2026-09-14', isCurrentJob: true,
        responsibilities: ['Supported 20 students', 'Prepared 4 lessons', 'Led 3 reviews', 'Wrote 2 exercises'] },
    ],
    education: [
      { id: 'diploma', degree: 'Diploma in Information Technology', school: 'Nanyang Polytechnics', cgpa: '3.89/4.0',
        courseWork: 'Data Structure and Algorithm\nProgramming Fundamentals', cca: 'SIT - school of Information Technology Club' },
    ],
  };

  const pages = buildNotebookPages(source);
  assert.equal(pages.length, 11);
  assert.equal(pages[3].dates, 'September 2026 – Present');
  assert.deepEqual(pages[3].bullets, ['Supported 20 students', 'Prepared 4 lessons', 'Led 3 reviews Wrote 2 exercises']);
  assert.equal(pages[8].title, 'Developer');
  assert.equal(pages[8].chapterTotal, 6);
  assert.deepEqual(pages[10].courses, ['Data Structures and Algorithms', 'Programming Fundamentals']);
  assert.deepEqual(pages[10].activities, ['SIT – School of Information Technology Club']);
  assert.equal(pages[10].school, undefined);
  assert.equal(pages[10].organization, 'Nanyang Polytechnic');
});

test('spreads pair chapters independently and reserve extra paper only for odd counts', async () => {
  const { buildNotebookSpreads } = await import('../utils/notebookPages.js');
  const spreads = buildNotebookSpreads(buildNotebookPages({}));
  assert.equal(spreads.length, 6);
  assert.deepEqual(spreads.map(spread => spread.chapter), ['story', 'story', 'work', 'work', 'work', 'study']);
  assert.deepEqual(spreads.map(spread => Boolean(spread.right)), [true, false, true, true, false, true]);
  assert.equal(spreads.flatMap(spread => [spread.left, spread.right]).filter(Boolean).length, 10);
});
