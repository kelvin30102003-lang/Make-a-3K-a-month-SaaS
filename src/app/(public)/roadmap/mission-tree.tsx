"use client";

import { useEffect, useState } from "react";

type Milestone = {
  title: string;
};

type Phase = {
  number: string;
  year: string;
  title: string;
  status: string;
  current?: boolean;
  side: "left" | "right";
  milestones: Milestone[];
};

const phases: Phase[] = [
  {
    number: "01",
    year: "2026",
    title: "Digital Foundation",
    status: "Current foundation stage",
    current: true,
    side: "left",
    milestones: [
      { title: "Website Marketplace" },
      { title: "Customer Dashboard" },
      { title: "E-Commerce Solutions" },
      { title: "Client Management System" },
      { title: "Recurring Revenue" },
    ],
  },
  {
    number: "02",
    year: "2027",
    title: "Visual Builder Ecosystem",
    status: "Planned vision",
    side: "right",
    milestones: [
      { title: "Drag & Drop Editor" },
      { title: "Template Engine" },
      { title: "AI Website Generation" },
      { title: "Component Library" },
      { title: "Website Customization" },
    ],
  },
  {
    number: "03",
    year: "2028",
    title: "Cloud Deployment Platform",
    status: "Planned vision",
    side: "left",
    milestones: [
      { title: "Automated Deployment" },
      { title: "Domain Management" },
      { title: "SSL Automation" },
      { title: "Build & Runtime Logs" },
      { title: "Hosting Management" },
    ],
  },
  {
    number: "04",
    year: "2029–2030",
    title: "Private Infrastructure",
    status: "Planned vision",
    side: "right",
    milestones: [
      { title: "Dedicated Server Infrastructure" },
      { title: "Container Orchestration" },
      { title: "Private Cloud Network" },
      { title: "Managed Database" },
      { title: "Storage Infrastructure" },
    ],
  },
  {
    number: "05",
    year: "2031–2033",
    title: "Developer Cloud Platform",
    status: "Planned vision",
    side: "left",
    milestones: [
      { title: "NexGen Compute" },
      { title: "NexGen Database" },
      { title: "NexGen Storage" },
      { title: "NexGen Deploy" },
      { title: "Developer API & CLI" },
    ],
  },
  {
    number: "06",
    year: "2033+",
    title: "Global Data Center Network",
    status: "Planned vision",
    side: "right",
    milestones: [
      { title: "Own Data Center" },
      { title: "Enterprise Infrastructure" },
      { title: "High Availability Network" },
      { title: "Disaster Recovery" },
      { title: "Global Cloud Expansion" },
    ],
  },
];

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
  const [expandedPhase, setExpandedPhase] = useState("01");
  const [selectedMilestone, setSelectedMilestone] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set(["01"]));

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>("[data-mission-phase]");
    if (!("IntersectionObserver" in window)) {
      setRevealed(new Set(phases.map((phase) => phase.number)));
      return;
    }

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
      if (element.dataset.phaseNumber !== "01") observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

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
                        ? `${milestone.title} is part of the 2026 digital foundation stage.`
                        : `${milestone.title} is a planned milestone for the ${phase.year} vision.`;

                      return (
                        <li
                          key={milestone.title}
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
                            <span>{milestone.title}</span>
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
