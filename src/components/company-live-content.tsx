"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getPublicCompanyContent } from "@/app/(public)/company-content-actions";

type TeamMember = { name: string; role: string; bio: string; image?: string; linkedin?: string; department?: string; status?: string; display_order?: number };
type Opening = { title: string; location: string; type: string; department?: string; description: string; apply_url: string; status?: string };

export function CompanyTeamMembers() {
  const [members, setMembers] = useState<TeamMember[] | null>(null);
  useEffect(() => {
    let active = true;
    getPublicCompanyContent("team").then((data) => {
      if (!active || !Array.isArray(data)) return;
      setMembers((data as unknown as TeamMember[]).filter((member) => !member.status || member.status === "Active").sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)));
    }).catch(() => { if (active) setMembers([]); });
    return () => { active = false; };
  }, []);

  if (members === null) return <>{[0, 1, 2].map((item) => <article className="company-member-skeleton" key={item} aria-hidden="true"><div /><span /><span /><span /></article>)}</>;

  return <>{members.map((member, index) => <article key={`${member.name}-${index}`} className="group max-w-xs overflow-hidden rounded-md border border-outline-variant bg-surface-container transition-colors hover:border-primary/50">
    <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-[#24202e]">{member.image ? <Image src={member.image} alt={member.name} fill unoptimized sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px" className="object-cover" /> : <div aria-hidden="true" className="absolute bottom-0 left-1/2 h-[62%] w-[70%] -translate-x-1/2 rounded-t-[48%] border border-primary/20 bg-gradient-to-b from-primary/15 to-transparent" />}<span className="absolute bottom-gutter-md left-gutter-md rounded-full border border-white/10 bg-[#14121b]/75 px-gutter-sm py-1 font-label text-label-sm text-white backdrop-blur">{member.name}</span></div>
    <div className="p-gutter-md"><h3 className="font-title text-title-lg">{member.name}</h3><p className="mt-1 font-label text-label-sm text-primary">{member.role}{member.department ? ` · ${member.department}` : ""}</p><p className="mt-gutter-md font-body text-body-md leading-relaxed text-on-surface-variant">{member.bio}</p>{member.linkedin && <a href={member.linkedin} target="_blank" rel="noreferrer" className="mt-gutter-md inline-flex font-label text-label-sm text-primary">LinkedIn ↗</a>}</div>
  </article>)}</>;
}

export function CareerOpenings() {
  const [openings, setOpenings] = useState<Opening[] | null>(null);
  useEffect(() => {
    let active = true;
    getPublicCompanyContent("careers").then((data) => {
      if (!active) return;
      setOpenings(Array.isArray(data) ? (data as unknown as Opening[]).filter((opening) => !opening.status || opening.status === "Published") : []);
    }).catch(() => { if (active) setOpenings([]); });
    return () => { active = false; };
  }, []);

  return <section id="opportunities" aria-labelledby="opportunities-title" className="scroll-mt-20 border-y border-outline-variant bg-surface-dim">
    <div className="mx-auto max-w-7xl px-page-margin py-section-lg">
      <div className="mb-section flex flex-col gap-gutter-md sm:flex-row sm:items-end sm:justify-between"><div><p className="mb-gutter-sm font-label text-label-sm uppercase tracking-[0.16em] text-primary">Open positions</p><h2 id="opportunities-title" className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">Find your next opportunity.</h2></div><p className="font-label text-label-sm text-outline">{openings === null ? "Loading openings…" : `${openings.length} current opening${openings.length === 1 ? "" : "s"}`}</p></div>
      {openings === null ? <div className="grid gap-gutter-md md:grid-cols-2" aria-hidden="true">{[0, 1].map((item) => <div className="company-job-skeleton" key={item}><span /><span /><span /><span /></div>)}</div> : openings.length ? <div className="grid gap-gutter-md md:grid-cols-2">{openings.map((job, index) => <article key={`${job.title}-${index}`} className="rounded-md border border-outline-variant bg-surface-container p-gutter-xl"><p className="font-label text-label-sm text-primary">{[job.department, job.location, job.type].filter(Boolean).join(" · ")}</p><h3 className="mt-gutter-sm font-title text-title-lg md:text-headline-md">{job.title}</h3><p className="mt-gutter-md font-body text-body-md leading-relaxed text-on-surface-variant">{job.description}</p>{job.apply_url && ["mailto:", "https://", "http://"].some((scheme) => job.apply_url.toLowerCase().startsWith(scheme)) && <a href={job.apply_url} className="mt-gutter-lg inline-flex min-h-11 items-center rounded bg-primary-container px-gutter-lg font-label text-label-lg text-on-primary-container">Apply for this role <span className="ml-gutter-sm" aria-hidden="true">↗</span></a>}</article>)}</div>
        : <div className="rounded-md border border-outline-variant bg-surface-container p-gutter-xl md:p-section"><span aria-hidden="true" className="mb-gutter-lg inline-flex size-12 items-center justify-center rounded-full border border-outline-variant bg-surface-container-high text-primary"><svg viewBox="0 0 24 24" fill="none" className="size-6"><path d="M4 19.5h16M6 16V9.5l6-5 6 5V16M9.5 16v-4h5v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></span><h3 className="max-w-2xl font-title text-title-lg text-on-surface md:text-headline-md">We&apos;re not actively hiring right now, but we&apos;re always interested in meeting talented people.</h3><p className="mt-gutter-sm max-w-2xl font-body text-body-md leading-relaxed text-on-surface-variant">There are no open positions at the moment. If you care about thoughtful digital products and have work you&apos;re proud of, we&apos;d still like to hear from you.</p><Link href="#general-application" className="mt-gutter-lg inline-flex min-h-11 items-center rounded border border-outline-variant px-gutter-lg font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container-high focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">Make a general application <span className="ml-gutter-sm" aria-hidden="true">↗</span></Link></div>}
    </div>
  </section>;
}
