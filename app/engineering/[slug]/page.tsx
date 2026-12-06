import type { Metadata } from "next";
import { notFound } from "next/navigation";
import WorkDocument from "@/components/work-document";
import { initialEngineerProjects } from "@/lib/engineer-project-store";
import { loadPortfolioDataServer } from "@/lib/portfolio-data-server";
import { projectScreenshots } from "@/lib/work-media";

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadPortfolioDataServer();
  const project = (data.engineerProjects ?? initialEngineerProjects()).find((item) => item.slug === slug && item.visible);
  if (!project) return { title: "Project unavailable | DevyFlow", robots: { index: false, follow: true } };
  const shot = projectScreenshots.get(project.slug)?.[0];
  const image = shot ? { url: shot.src, width: shot.width, height: shot.height, alt: shot.alt }
    : { url: "/camera-preview/portfolio-home.png", width: 1200, height: 630, alt: `${project.name} case study` };
  return { title: `${project.name} | DevyFlow`, description: project.summary, alternates: { canonical: `/engineering/${project.slug}` }, openGraph: { title: `${project.name} | DevyFlow`, description: project.summary, url: `/engineering/${project.slug}`, images: [image] } };
}

export default async function EngineeringProjectPage({ params }: Props) {
  const { slug } = await params;
  const data = await loadPortfolioDataServer();
  const project = (data.engineerProjects ?? initialEngineerProjects()).find(item => item.slug === slug && item.visible);
  if (!project && process.env.NODE_ENV === "production") notFound();
  return <WorkDocument file={`project:${slug}`} />;
}
