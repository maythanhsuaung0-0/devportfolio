"use client";
import { useState } from "react";

export default function Journey({ entries }) {
  const [selected, setSelected] = useState(entries.length - 1);
  if (!entries.length) return <p>More journey details coming soon.</p>;
  const active = entries[selected];
  return <><div className="journey-board max-[700px]:px-3 max-[700px]:py-[22px] rounded-[28px] bg-[#fae2ea] bg-[radial-gradient(#efc6d5_1.5px,transparent_1.5px)] bg-[size:20px_20px] p-[30px] text-[#3b1726]"><p className="journey-scribble font-[cursive] text-[22px] italic text-[#b70e4c]">my little journey ♡</p><div className="polaroid-list max-[700px]:gap-3 max-[700px]:pt-6 flex flex-wrap justify-center gap-6 pb-5 pt-2.5">{entries.map((entry, index) => <button type="button" className={`polaroid ${selected === index ? "is-selected" : ""}`} onClick={() => setSelected(index)} aria-pressed={selected === index} key={`${entry.title}-${index}`}><span className="polaroid-year max-[700px]:h-[120px] max-[700px]:text-[42px] grid h-[155px] place-items-center bg-[#c7b8ea] font-[var(--font-heading)] text-[54px] tracking-[-.06em]">{entry.shortYear}</span><span className="polaroid-name max-[700px]:text-base mt-3 font-[var(--font-heading)] text-lg italic">{entry.place}</span><span className="polaroid-date mt-1.5 text-[13px] text-[#a14d6b]">{entry.date}</span></button>)}</div></div><article className="journey-detail mt-5" aria-live="polite"><p className="journey-detail__meta text-sm text-[var(--secondary)]">Stop {selected + 1} of {entries.length} <span>{active.type}</span> {active.date}</p><h3>{active.title}</h3><p className="journey-place text-[var(--secondary)]">{active.place}</p>{active.details?.length > 0 && <ul>{active.details.map((detail, index) => <li key={index}>{detail}</li>)}</ul>}</article></>;
}
