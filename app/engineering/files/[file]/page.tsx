import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import WorkDocument from "@/components/work-document";
import { loadPortfolioDataServer } from "@/lib/portfolio-data-server";
import { selectWorkContent, workFiles } from "@/lib/work-content";
import { workKeyFromPath } from "@/lib/work-tabs";

type Props = { params: Promise<{ file: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { file } = await params;
  const url = `/engineering/files/${file}`;
  const entry = workFiles(selectWorkContent(await loadPortfolioDataServer())).find(item => item.key === workKeyFromPath(url));
  return { title: `${entry?.label ?? "Workspace"} | DevyFlow Engineering`, alternates: { canonical: url }, ...(!entry && { robots: { index: false } }) };
}

export default async function EngineeringFile({ params }: Props) {
  const { file } = await params;
  if (file === "empty") return <WorkDocument file={null} />;
  const key = workKeyFromPath(`/engineering/files/${file}`);
  if (!key) notFound();
  if (key.startsWith("tool:")) {
    const content = selectWorkContent(await loadPortfolioDataServer());
    if (key === "tool:piksy" && content.tools.some(t => t.id === "piksy") && content.projects.some(p => p.slug === "piksy")) redirect("/engineering/piksy");
    if (process.env.NODE_ENV === "production" && !content.tools.some(t => key === `tool:${t.id}`)) notFound();
  }
  return <WorkDocument file={key} />;
}
