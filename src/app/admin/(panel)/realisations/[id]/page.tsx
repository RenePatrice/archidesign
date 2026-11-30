import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { deleteProject } from "@/lib/actions/admin";
import { AdminHeader } from "@/components/admin/ui";
import { ProjectForm, type ProjectRecord } from "@/components/admin/project-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";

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
      <AdminHeader
        back={{ href: "/admin/realisations", label: "Réalisations" }}
        title={project.title}
        action={
          project.published ? (
            <Link href={`/realisations/${project.slug}`} target="_blank" className="text-sm underline underline-offset-4">
              Voir sur le site
            </Link>
          ) : undefined
        }
      />
      <ProjectForm project={project} created={created} />
      <form action={deleteProject} className="mt-12 border-t border-charbon/10 pt-6">
        <input type="hidden" name="id" value={project.id} />
        <ConfirmSubmit message="Supprimer définitivement cette réalisation ?">Supprimer la réalisation</ConfirmSubmit>
      </form>
    </>
  );
}
