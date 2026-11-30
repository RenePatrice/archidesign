import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ExternalLink } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { deleteProject } from "@/lib/actions/admin";
import { ProjectForm, type ProjectRecord } from "@/components/admin/forms";
import { ConfirmSubmit } from "@/components/admin/buttons";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Modifier la réalisation" };
export const instant = false; // session-bound back-office page

export default async function EditProjectPage({ params, searchParams }: PageProps<"/admin/realisations/[id]">) {
  await requirePermission("content.manage");
  const { id } = await params;
  const created = (await searchParams).created === "1";
  if (!z.uuid().safeParse(id).success) notFound();
  const project: ProjectRecord | null = await repo.getProject(id);
  if (!project) notFound();

  return (
    <>
      <PageHeader
        back={{ href: "/admin/realisations", label: "Réalisations" }}
        title={project.title}
        actions={
          project.published ? (
            <Link href={`/realisations/${project.slug}`} target="_blank" className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1">
              Voir sur le site <ExternalLink size={14} />
            </Link>
          ) : undefined
        }
      />
      <ProjectForm project={project} created={created} />
      <form action={deleteProject} className="mt-4 pt-4 border-top">
        <input type="hidden" name="id" value={project.id} />
        <ConfirmSubmit message="Supprimer définitivement cette réalisation ?">Supprimer la réalisation</ConfirmSubmit>
      </form>
    </>
  );
}
