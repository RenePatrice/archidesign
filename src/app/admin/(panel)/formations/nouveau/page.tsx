import { requirePermission } from "@/lib/auth/session";
import { trainings as catalogue } from "@/content/trainings";
import { imageSrc } from "@/content/imagery";
import { TrainingForm, type TrainingRecord } from "@/components/admin/commerce-forms";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Nouvelle formation" };
export const instant = false; // session-bound back-office page

export default async function NewTrainingPage({ searchParams }: PageProps<"/admin/formations/nouveau">) {
  await requirePermission("trainings.manage");
  const modele = (await searchParams).modele;
  const base = catalogue.find((c) => c.slug === modele);
  const defaults: Partial<TrainingRecord> | undefined = base
    ? {
        title: base.title,
        slug: base.slug,
        theme: base.theme,
        summary: base.summary,
        description: base.description,
        program: base.modules,
        outcomes: base.outcomes,
        requirements: base.requirements,
        audience: base.audience,
        image_url: base.image ? imageSrc(base.image) : null,
      }
    : undefined;
  return (
    <>
      <PageHeader
        back={{ href: "/admin/formations", label: "Formations" }}
        title="Nouvelle formation"
        subtitle={base ? "Pré-remplie depuis le catalogue du site : complétez durée, tarif et format avant de publier." : undefined}
      />
      <TrainingForm defaults={defaults} />
    </>
  );
}
