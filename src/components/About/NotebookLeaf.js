import NotebookPage from './NotebookPage';

export default function NotebookLeaf({ page, chapter }) {
  if (page) return <NotebookPage page={page} />;
  return <figure className="notebook-doodles" data-chapter={chapter}>
    <div role="img" aria-label="Hand-drawn stars and sparkles" />
    <figcaption>Doodles by Freepik</figcaption>
  </figure>;
}
