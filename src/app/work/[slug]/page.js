import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPortfolioData } from '../../../../utils/portfolio';
import { projectRoute, findProject, projectTone } from '../../../../utils/projectRoutes';
import ProjectBackLink from '@/components/ProjectBackLink';
import ProjectDelivery from '@/components/ProjectDelivery';
import '../../../styles/robot-portfolio.css';

export const revalidate = 60;
export async function generateStaticParams() {
  const { projects = [] } = await getPortfolioData();
  return projects.map((project, index) => ({ slug: projectRoute(project, index, projects) }));
}
export async function generateMetadata({ params }) {
  const { projects = [] } = await getPortfolioData();
  const { slug } = await params;
  const project = findProject(projects, slug);
  if (!project) return { title: 'Experiment not found — May Than Hsu' };
  const description = project.summary || project.details || 'A project case study by May Than Hsu.';
  return { title: `${project.projectName} — May Than Hsu`, description, openGraph: { title: project.projectName, description, type: 'article' } };
}
function Section({ title, children }) {
  if (!children) return null;
  return <section className="detail-section"><h2>{title}</h2><p>{children}</p></section>;
}
export default async function CaseStudy({ params }) {
  const { projects = [] } = await getPortfolioData();
  const { slug } = await params;
  const project = findProject(projects, slug);
  if (!project) notFound();
  const index = projects.indexOf(project);
  const projectHref = `/work/${projectRoute(project, index, projects)}`;
  const tools = project.tools || [];
  const photos = (project.photos || []).filter(photo => photo.url);
  const links = (project.links || []).filter(link => link.url);
  const jsonLd = { '@context': 'https://schema.org', '@type': 'CreativeWork', name: project.projectName, description: project.summary || project.details, creator: { '@type': 'Person', name: 'May Than Hsu' }, dateCreated: project.year };
  return <main className="robot-detail" data-project-tone={projectTone(index)}>
    <div className="project-case-surface" aria-hidden="true" />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    <header className="detail-header"><ProjectBackLink projectHref={projectHref} /><Link href="/" className="robot-brand">May Aung</Link><span>{String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span></header>
    <div className="detail-layout"><ProjectDelivery key={slug} tools={tools} /><article className="detail-copy"><p className="robot-kicker">{String(index + 1).padStart(2, '0')} / {project.category || 'PROJECT'}</p><h1>{project.projectName}</h1><p className="detail-description">{project.summary || project.details}</p>{project.summary && project.details && project.summary !== project.details && <p className="detail-description">{project.details}</p>}
      {(project.role || project.name || project.year || project.status) && <p className="detail-meta">{[project.role, project.name, project.year, project.status].filter(Boolean).join(' · ')}</p>}
      {links.length > 0 && <div className="detail-links">{links.map((link, i) => <a key={link.id || i} href={link.url} target="_blank" rel="noreferrer">{link.label || 'Visit project'} ↗</a>)}</div>}
      {tools.length > 0 && <div className="detail-stack"><p className="robot-kicker">BUILT WITH / TECH STACK</p><div>{tools.map((tool, i) => <span key={`${tool}-${i}`} data-delivery-target>{tool}</span>)}</div></div>}
      <noscript><style>{'.detail-stack [data-delivery-target]:not([data-landed]) { opacity:1 }'}</style></noscript>
      <Section title="The problem">{project.problem}</Section><Section title="The solution">{project.solution}</Section><Section title="Technical decisions">{project.technicalDecisions}</Section><Section title="Challenges and tradeoffs">{project.challenges}</Section><Section title="Outcome">{project.outcome}</Section>
      {project.diagram?.url && <figure><Image src={project.diagram.url} alt={project.diagram.alt || `${project.projectName} architecture diagram`} width={900} height={600} sizes="(max-width: 700px) 90vw, 50vw" /></figure>}
      {photos.map((photo, i) => <figure key={photo.id || i}><Image src={photo.url} alt={photo.alt || ''} width={photo.width || 900} height={photo.height || 600} sizes="(max-width: 700px) 90vw, 50vw" />{photo.caption && <figcaption>{photo.caption}</figcaption>}</figure>)}
    </article></div><footer className="detail-footer"><ProjectBackLink projectHref={projectHref} /></footer>
  </main>;
}
