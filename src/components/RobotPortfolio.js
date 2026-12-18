'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import RobotGuide from './RobotGuide';
import AboutNotebook, { StaticNotebook } from './About/AboutNotebook';
import CoffeeScene from './CoffeeScene';
import useRobotJourney from './useRobotJourney';
import { expandProject } from './projectViewTransition';
import { projectRoute, projectTone } from '../../utils/projectRoutes';

const names = ['Home', 'Work', 'About', 'Contact'];
const colors = ['#cfc3f5', '#dce8b6', '#ffbda5', '#cfc3f5'];

export default function RobotPortfolio({ projects, notebook }) {
  const scroll = useRef(null);
  const stage = useRef(null);
  const actor = useRef(null);
  const router = useRouter();
  const { scene, settled, go } = useRobotJourney(scroll, stage);
  const coffeeActive = scene === 3 && settled;
  const projectList = useRef(null);
  const [moreProjects, setMoreProjects] = useState(false);
  useEffect(() => {
    const list = projectList.current;
    if (!list) return;
    const update = () => setMoreProjects(list.scrollHeight - list.clientHeight - list.scrollTop > 1);
    const observer = new ResizeObserver(update);
    observer.observe(list);
    Array.from(list.children).forEach(child => observer.observe(child));
    list.addEventListener('scroll', update, { passive: true });
    update();
    return () => { observer.disconnect(); list.removeEventListener('scroll', update); };
  }, [projects]);
  const onKeys = (event) => {
    if (event.target.closest('input, textarea, select')) return;
    const destinations = {
      ArrowRight: scene + 1, ArrowDown: scene + 1, PageDown: scene + 1,
      ArrowLeft: scene - 1, ArrowUp: scene - 1, PageUp: scene - 1,
      Home: 0, End: names.length - 1,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    go(destinations[event.key]);
  };
  return <main className="robot-portfolio" id="top" tabIndex={0} onKeyDown={onKeys}>
    <noscript><div className="robot-noscript"><h1>May Than Hsu Aung — Software Engineer</h1><p>I build responsive websites and web applications.</p><h2>Selected work</h2><ul>{projects.map((project, index) => <li key={project.id || index}><a href={`/work/${projectRoute(project, index, projects)}`}>{project.projectName}</a></li>)}</ul><p><a href="mailto:maythanhsuag@gmail.com">Email</a> · <a href="/resume">Résumé</a></p><StaticNotebook pages={notebook} /><style>{`.robot-scroll { display:none!important }`}</style></div></noscript><div className="robot-scroll" ref={scroll}><div className="robot-runway"><div className="robot-stage" ref={stage}>
      <header className="robot-header"><Link href="/" className="robot-brand">May Aung</Link><nav aria-label="Main navigation">{names.map((name, i) => <button key={name} type="button" className={scene === i ? 'active' : ''} onClick={() => go(i)}>{name}</button>)}</nav></header>
      {names.map((name, i) => <div key={name} className={`robot-scene scene-${i} ${scene === i ? 'is-active' : ''}`} aria-hidden={scene !== i} inert={scene !== i ? true : undefined}>
        {i === 2 ? <AboutNotebook pages={notebook} active={scene === i} arrived={scene === i && settled} actor={actor} /> : <>
        <div className="robot-scene-copy">
          {i === 0 && <><p className="robot-kicker">● &nbsp; SOFTWARE ENGINEER · NEW YORK</p><h1>May she<br/><em>codes.</em></h1><p>I build responsive websites and web applications, from thoughtful interfaces to the APIs and databases behind them.</p><button className="robot-button" onClick={() => go(1)}>Follow my little robot →</button></>}
          {i === 1 && <>
            <p className="robot-kicker">02 / SELECTED WORK</p><h2>Things I&apos;ve<br/>built<span>.</span></h2>
            <div className="robot-project-list" id="project-list" ref={projectList}>
              {projects.map((project, index) => {
                const href = `/work/${projectRoute(project, index, projects)}`;
                return <Link href={href} key={project.id || project.slug || index} data-project-tone={projectTone(index)} onClick={event => expandProject(event, href, router.push)}>
                  <b>{project.projectName}</b><small>{project.category || project.name || project.year || 'Project'}</small><span aria-hidden="true">↗</span>
                </Link>;
              })}
            </div>
          </>}
          {i === 3 && <><p className="robot-kicker">04 / UNTIL NEXT TIME</p><h2>Let&apos;s<br/>build<span>.</span></h2><p>Have a project in mind? I&apos;d love to hear about it.</p><a className="robot-button" href="mailto:maythanhsuag@gmail.com">Get in touch ↗</a><div className="robot-social"><a href="https://github.com/maythanhsuaung0-0">GitHub ↗</a><a href="https://www.linkedin.com/in/maythanhsu/">LinkedIn ↗</a><a href="/resume">Résumé ↗</a></div></>}
        </div><div className="robot-orbit" style={{ backgroundColor: colors[i] }}><span /></div>{i === 1 && <button className="robot-scroll-cue" type="button" aria-label={moreProjects ? 'Scroll to more projects' : 'Continue to About'} aria-controls={moreProjects ? 'project-list' : undefined} onClick={() => { if (moreProjects) projectList.current?.scrollBy({ top: projectList.current.clientHeight * .8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); else go(2); }}><svg viewBox="0 0 20 44" aria-hidden="true"><path d="M10 2v36 M4 32l6 6 6-6" /></svg></button>}
        </>}
      </div>)}
      <div className={`robot-coffee ${coffeeActive ? 'is-seated' : ''}`} aria-hidden="true"><CoffeeScene active={coffeeActive} /></div>
      <div ref={actor} className={`robot-actor ${coffeeActive ? 'at-contact' : ''} ${scene !== 3 && settled ? 'arrived' : ''}`} data-facing="front"><span className="robot-bubble">{['Hi, human! ✳', 'Look what May made!', 'Always learning!', 'See you around!'][scene]}</span><div className="notebook-guide-motion"><RobotGuide /></div></div>
    </div></div></div>
  </main>;
}
