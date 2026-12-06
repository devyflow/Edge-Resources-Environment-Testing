import type { Metadata } from "next";
import { redirect } from "next/navigation";
import EntryExperienceShell from "@/components/entry-experience-shell";
import EntryWelcome from "@/components/entry-welcome";
import { initialHomeExperience, shutterEntryEnabled } from "@/lib/home-content";
import { loadPortfolioDataServer } from "@/lib/portfolio-data-server";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Devyanshu Agrawal | Software Engineer",
  description: "Software engineer building backend APIs, data systems, useful tools, and carefully documented project case studies.",
  alternates: { canonical: "/" },
  openGraph: { title: "Devyanshu Agrawal | Software Engineer", description: "Backend APIs, data systems, useful tools, and photography.", url: "/", images: [{ url: "/photography/golden-street.jpg", width: 1200, height: 800, alt: "DevyFlow portfolio" }] }
};

export default async function HomePage({ searchParams }: { searchParams: Promise<{ view?: string | string[] }> }) {
  const data = await loadPortfolioDataServer();
  if (!shutterEntryEnabled(data.homeExperience)) {
    const { view } = await searchParams;
    redirect(view === "ide" || view === "reading" ? `/engineering?view=${view}` : "/engineering");
  }
  return <EntryExperienceShell area="home" defaultTheme="dark"><EntryWelcome initialContent={data.homeExperience ?? initialHomeExperience()} /></EntryExperienceShell>;
}
