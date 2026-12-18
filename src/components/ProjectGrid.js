"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ProjectArtwork from "./ProjectArtwork";
import { projectRoute } from "../../utils/projectRoutes";

const cardColors = ["#c7b8ea", "#e895a3", "#ffc2d2", "#b8a7df"];

export default function ProjectGrid({ projects = [] }) {
  const [selected, setSelected] = useState(0);
  if (!projects.length) return <p>No projects published yet.</p>;

  const index = selected % projects.length;
  const project = projects[index];
  const photo = project.photos?.find((item) => item.url);
  const slug = projectRoute(project, index, projects);
  const advance = (direction) => setSelected((current) => (current + direction + projects.length) % projects.length);
  const layers = Math.min(projects.length - 1, 3);

  return <div className="work-deck max-[700px]:grid-cols-1 max-[700px]:gap-[55px] max-[700px]:pr-[22px] grid grid-cols-[minmax(0,1.05fr)_minmax(0,.9fr)] items-center gap-[clamp(65px,8vw,110px)] pb-[65px] pt-[5px]">
    <div className="work-deck__stack relative isolate">
      {Array.from({ length: layers }, (_, layer) => {
        const targetIndex = (index + layer + 1) % projects.length;
        return <button className={`work-deck__layer work-deck__layer--${layer + 1}`} type="button" style={{ backgroundColor: cardColors[targetIndex % cardColors.length] }} onClick={() => setSelected(targetIndex)} aria-label={`Show ${projects[targetIndex].projectName}`} key={targetIndex} />;
      })}
      <div className="work-deck__card max-[700px]:p-4 relative z-[4] flex w-full flex-col items-stretch p-[22px] text-left text-[#3b1726] shadow-[0_12px_20px_#3b172625]" style={{ backgroundColor: cardColors[index % cardColors.length] }}>
        <span className="work-deck__card-meta flex min-h-[42px] items-center justify-between text-[13px] font-bold"><span>{project.year || "Project"} · No. {index + 1}</span><ProjectArtwork index={index} /></span>
        <span className="work-deck__visual max-[700px]:min-h-[175px] relative my-3 flex min-h-[200px] items-center justify-center gap-3.5 overflow-hidden rounded-[15px] border-2 border-dashed border-[#3b17264a] bg-[#ffffff55] text-sm">{photo ? <Image src={photo.url} alt="" fill sizes="(max-width: 700px) 85vw, 520px" /> : <><ProjectArtwork index={index} /><span>{project.category || "Selected work"}</span></>}</span>
        <span className="work-deck__card-title font-[var(--font-heading)] text-[clamp(25px,2.3vw,34px)] font-normal leading-[1.1] tracking-[-.04em]">{project.projectName}</span>
      </div>
    </div>
    <div className="work-deck__details" aria-live="polite">
      <p className="work-deck__count text-[13px] font-bold text-[var(--secondary)]">Card {index + 1} of {projects.length}</p>
      <h3>{project.projectName}</h3>
      <p className="work-deck__summary text-lg leading-[1.5]">{project.summary || project.details}</p>
      <div className="work-deck__tags">{(project.tools || []).slice(0, 3).map((tool) => <span key={tool}>{tool}</span>)}</div>
      <div className="work-deck__links">{(project.links || []).filter((link) => link.url).map((link, i) => <a className={i === 0 ? "work-deck__primary" : "work-deck__external"} href={link.url} target="_blank" rel="noreferrer" key={link.id ?? i}>{link.label || "Visit project"} ↗</a>)}<Link className="work-deck__case ml-1" href={`/work/${slug}`}>Read case study →</Link></div>
      {projects.length > 1 && <><div className="work-deck__controls"><button type="button" onClick={() => advance(-1)}>← Back</button><button type="button" onClick={() => advance(1)}>Shuffle →</button></div><p className="work-deck__hint max-[700px]:max-w-[35ch] mt-3 text-[13px] text-[var(--secondary)]">Hover the deck to fan it out. Select a card to bring it forward.</p></>}
    </div>
  </div>;
}
