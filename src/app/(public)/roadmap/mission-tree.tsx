"use client";

import { useEffect, useState } from "react";
import { getPublicCompanyContent } from "@/app/(public)/company-content-actions";

export type Phase = {
  number: string;
  year: string;
  title: string;
  status: string;
  current?: boolean;
  side: "left" | "right";
  milestones: string[];
};

function RoadmapSpine() {
  return (
    <>
      <svg
        aria-hidden="true"
        className="mission-spine mission-spine-desktop"
        viewBox="0 0 100 1000"
        preserveAspectRatio="none"
      >
        <path d="M50 0V1000" pathLength="1" className="mission-spine-base" />
        <path d="M50 0V1000" pathLength="1" className="mission-spine-draw" />
        <path d="M50 0V1000" pathLength="1000" className="mission-spine-flow" />
      </svg>
      <svg
        aria-hidden="true"
        className="mission-spine mission-spine-mobile"
        viewBox="0 0 40 1000"
        preserveAspectRatio="none"
      >
        <path d="M20 0V1000" pathLength="1" className="mission-spine-base" />
        <path d="M20 0V1000" pathLength="1" className="mission-spine-draw" />
        <path d="M20 0V1000" pathLength="1000" className="mission-spine-flow" />
      </svg>
    </>
  );
}

export default function MissionTree() {
  const [phases, setPhases] = useState<Phase[] | null>(null);
  const [expandedPhase, setExpandedPhase] = useState("");
  const [selectedMilestone, setSelectedMilestone] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    let active = true;
    getPublicCompanyContent("roadmap").then((data) => {
      if (!active) return;
      const loaded = Array.isArray(data) ? data as unknown as Phase[] : [];
      setPhases(loaded);
      setExpandedPhase(loaded[0]?.number || "");
      setRevealed(new Set(loaded[0]?.number ? [loaded[0].number] : []));
    }).catch(() => { if (active) setPhases([]); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!phases?.length) return;
    const elements = document.querySelectorAll<HTMLElement>("[data-mission-phase]");
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entering = entries.filter((entry) => entry.isIntersecting);
        if (!entering.length) return;
        const numbers = entering
          .map((entry) => (entry.target as HTMLElement).dataset.phaseNumber)
          .filter((number): number is string => Boolean(number));
        entering.forEach((entry) => observer.unobserve(entry.target));
        setRevealed((current) => {
          const next = new Set(current);
          numbers.forEach((number) => next.add(number));
          return next;
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -6% 0px" },
    );

    elements.forEach((element) => {
      if (element.dataset.phaseNumber !== phases[0]?.number) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [phases]);

  if (phases === null) return <RoadmapSkeleton />;
  if (!phases.length) return <p className="mission-empty-state" role="status">The roadmap is being prepared. Please check back soon.</p>;

  return (
    <div className="mission-tree-shell">
      <RoadmapSpine />
      <ol className="mission-tree" aria-label="Supacraft roadmap phases">
        {phases.map((phase) => {
        const expanded = expandedPhase === phase.number;
        const phaseId = `roadmap-phase-${phase.number}`;
        const branchId = `roadmap-branches-${phase.number}`;

        return (
          <li
            key={phase.number}
            id={phaseId}
            data-mission-phase
            data-phase-number={phase.number}
            className={`mission-phase side-${phase.side} ${phase.current ? "is-current" : ""} ${revealed.has(phase.number) ? "is-revealed" : ""}`}
          >
            <div className="mission-phase-content">
              <p className={`mission-phase-status ${phase.current ? "is-current-status" : ""}`}>
                {phase.status}
              </p>
              <div className="mission-phase-heading">
                <h2>{phase.title}</h2>
                <span className="mission-phase-year">{phase.year}</span>
              </div>

              <div className={`mission-branch-wrap ${expanded ? "is-open" : ""}`}>
                <div className="mission-branch-clip">
                  <ul
                    id={branchId}
                    aria-label={`${phase.title} milestones`}
                    aria-hidden={!expanded}
                    className={`mission-branches ${phase.side}`}
                  >
                    {phase.milestones.map((milestone, index) => {
                      const milestoneId = `${phase.number}-${index}`;
                      const detailId = `milestone-detail-${milestoneId}`;
                      const selected = selectedMilestone === milestoneId;
                      const description = phase.current
                        ? `${milestone} is part of the ${phase.year} digital foundation stage.`
                        : `${milestone} is a planned milestone for the ${phase.year} vision.`;

                      return (
                        <li
                          key={milestone}
                          className="mission-branch"
                        >
                          <button
                            type="button"
                            aria-expanded={selected}
                            aria-controls={detailId}
                            tabIndex={expanded ? 0 : -1}
                            onClick={() => setSelectedMilestone(selected ? null : milestoneId)}
                            className={`mission-milestone ${selected ? "is-selected" : ""}`}
                          >
                            <span className="mission-milestone-dot" aria-hidden="true" />
                            <span>{milestone}</span>
                          </button>
                          <div id={detailId} className="mission-milestone-detail" hidden={!selected}>
                            {description}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>

            <button
              type="button"
              className={`mission-phase-node ${phase.current ? "is-current-node" : ""} ${expanded ? "is-expanded" : ""}`}
              aria-label={`${expanded ? "Collapse" : "Expand"} phase ${phase.number}: ${phase.title}`}
              aria-expanded={expanded}
              aria-controls={branchId}
              onClick={() => {
                setExpandedPhase(expanded ? "" : phase.number);
                setSelectedMilestone(null);
              }}
            >
              <span>{phase.number}</span>
              <svg aria-hidden="true" viewBox="0 0 12 12" fill="none" className="mission-node-chevron">
                <path d="m3 4.5 3 3 3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </li>
        );
        })}
      </ol>
    </div>
  );
}

function RoadmapSkeleton() {
  return <ol className="mission-tree-skeleton" aria-label="Loading roadmap stages" aria-busy="true">{[0, 1, 2, 3, 4, 5].map((item) => <li key={item} aria-hidden="true"><span /><div><i /><b /><em /><em /><em /></div></li>)}</ol>;
}
