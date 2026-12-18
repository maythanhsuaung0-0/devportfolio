function EducationList({ title, items }) {
  if (!items.length) return null;
  return <div className="notebook-education">
    <h4>{title}</h4>
    <ul>{items.map((item, index) => <li key={index}>{item}</li>)}</ul>
  </div>;
}

export default function NotebookPage({ page }) {
  const chapter = page.chapter[0].toUpperCase() + page.chapter.slice(1);
  return <>
    <div className="notebook-entry-meta">
      <span>{chapter} / {String(page.entry).padStart(2, '0')}</span>
      {page.chapter === 'work' && <span className="notebook-entry-progress" aria-label={`Experience ${page.entry} of ${page.chapterTotal}`}>
        {Array.from({ length: page.chapterTotal }, (_, index) => <i key={index} data-current={index === page.entry - 1} />)}
      </span>}
    </div>
    {page.dates && <p className="notebook-dates">{page.dates}</p>}
    <h3>{page.title}</h3>
    {page.organization && <p className="notebook-organization">{page.organization}</p>}
    {page.body && <p className="notebook-story">{page.body}</p>}
    {page.bullets?.length > 0 && <ul className="notebook-achievements">
      {page.bullets.map((bullet, index) => <li key={index}>{bullet}</li>)}
    </ul>}
    {page.chapter === 'study' && <>
      <p className="notebook-degree">{[page.major, page.gpa && `GPA ${page.gpa}`, page.year].filter(Boolean).join(' · ')}</p>
      <div className="notebook-study-groups">
        <EducationList title="Relevant coursework" items={page.courses} />
        <EducationList title="Activities" items={page.activities} />
      </div>
    </>}
  </>;
}
