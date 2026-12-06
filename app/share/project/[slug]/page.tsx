import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import ProjectShareCard from "@/components/project-share-card";
import ProjectShareActions from "@/components/project-share-actions";
import s from "@/components/project-share.module.css";
import { initialEngineerProjects } from "@/lib/engineer-project-store";
import { loadPortfolioDataServer } from "@/lib/portfolio-data-server";
import { projectCardData, projectSharePath } from "@/lib/project-share";

type Props = { params: Promise<{ slug: string }> };

const loadCard = cache(async (slug: string) => {
  const data = await loadPortfolioDataServer();
  const project = (data.engineerProjects ?? initialEngineerProjects()).find(item => item.slug === slug && item.visible);
  return project ? projectCardData(project, data.profile.name) : null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const card = await loadCard(slug);
  if (!card) return { title: "Project unavailable | DevyFlow", robots: { index: false } };
  const title = `${card.title} | DevyFlow`;
  return {
    title, description: card.summary, alternates: { canonical: `/engineering/${slug}` },
    openGraph: { title, description: card.summary, url: projectSharePath(slug),
      ...(card.shot ? { images: [{ url: card.shot.src, width: card.shot.width, height: card.shot.height, alt: card.shot.alt }] } : {}) },
  };
}

export default async function SharedProjectPage({ params }: Props) {
  const card = await loadCard((await params).slug);
  if (!card) notFound();
  return <main className={s.page}><div className={s.pageInner}>
    <ProjectShareCard card={card} caseStudy />
    <ProjectShareActions card={card} />
  </div></main>;
}
