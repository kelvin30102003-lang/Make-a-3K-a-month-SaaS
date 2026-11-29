import { Suspense } from "react";
import DashboardLoading from "@/app/dashboard/loading";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { DataError, EmptyState, PageIntro, StatusLabel, formatDate } from "@/components/dashboard/dashboard-ui";
import type { Database } from "@/types/database.types";
import { createClient } from "@/utils/supabase/server";

type ProjectUpdate = Database["public"]["Tables"]["project_updates"]["Row"];

export default function ProjectsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ProjectsPageContent />
    </Suspense>
  );
}

async function ProjectsPageContent() {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: projects, error } = await supabase
    .from("projects")
    .select("id,title,project_type,description,status,start_date,estimated_completion,completed_at,created_at,updated_at,order_id")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  const projectIds = (projects ?? []).map((project) => project.id);
  const updatesResult = projectIds.length
    ? await supabase.from("project_updates").select("id,project_id,title,description,status,created_by,created_at").in("project_id", projectIds).order("created_at", { ascending: false })
    : { data: [], error: null };
  const updatesByProject = new Map<string, ProjectUpdate[]>();
  for (const update of updatesResult.data ?? []) {
    const items = updatesByProject.get(update.project_id) ?? [];
    items.push(update);
    updatesByProject.set(update.project_id, items);
  }

  return (
    <div className="dashboard-stack">
      <PageIntro title="My projects" description="Project stages, target dates, and updates shared with your account." actionHref="/dashboard/support" actionLabel="Request a project" />
      {error && <DataError />}
      {updatesResult.error && <DataError message="Project updates couldn't be loaded." />}
      {!error && projects?.length === 0 ? (
        <EmptyState title="No projects yet" description="Projects linked to your account will appear here once they're started." href="/dashboard/support" action="Contact support" />
      ) : (
        <div className="dashboard-project-list">
          {(projects ?? []).map((project) => {
            const updates = updatesByProject.get(project.id) ?? [];
            return (
              <article className="dashboard-project-card" id={`project-${project.id}`} key={project.id}>
                <div className="dashboard-project-card-head">
                  <div><p className="dashboard-project-type">{project.project_type || "Project"}</p><h3>{project.title}</h3></div>
                  <StatusLabel status={project.status} />
                </div>
                {project.description && <p className="dashboard-project-description">{project.description}</p>}
                <dl className="dashboard-project-dates">
                  <div><dt>Started</dt><dd>{formatDate(project.start_date)}</dd></div>
                  <div><dt>Estimated completion</dt><dd>{formatDate(project.estimated_completion)}</dd></div>
                  <div><dt>Last update</dt><dd>{formatDate(project.updated_at)}</dd></div>
                </dl>
                {updates.length > 0 ? (
                  <details className="dashboard-project-history">
                    <summary>Progress history <span>{updates.length} {updates.length === 1 ? "update" : "updates"}</span></summary>
                    <ol>
                      {updates.map((update) => (
                        <li key={update.id}>
                          <div className="dashboard-history-marker" aria-hidden="true" />
                          <div><p>{update.title}</p>{update.description && <span>{update.description}</span>}<time dateTime={update.created_at ?? undefined}>{formatDate(update.created_at)}</time></div>
                          {update.status && <StatusLabel status={update.status} />}
                        </li>
                      ))}
                    </ol>
                  </details>
                ) : (
                  <p className="dashboard-no-updates">No progress updates have been shared yet.</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
