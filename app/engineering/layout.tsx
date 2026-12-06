import type { Metadata } from "next";
import EntryExperienceShell from "@/components/entry-experience-shell";
import EngineeringWorkspace from "@/components/engineering-workspace";
import { selectWorkContent } from "@/lib/work-content";
import { loadPortfolioDataServer } from "@/lib/portfolio-data-server";

export const metadata: Metadata = {
  title: "Software Engineer | Devyanshu Agrawal",
  description: "Backend systems, APIs, real-time applications, and practical engineering work by Devyanshu Agrawal.",
  alternates: { canonical: "/engineering" },
  openGraph: { title: "Software Engineer | Devyanshu Agrawal", description: "Backend systems, APIs, real-time applications, and practical engineering work by Devyanshu Agrawal.", url: "/engineering", images: [{ url: "/photography/blue-canopy.jpg", width: 2592, height: 1728, alt: "Electric Blue, a photograph by Devyanshu Agrawal" }] }
};

export default async function EngineeringLayout({ children }: { children: React.ReactNode }) {
  const content = selectWorkContent(await loadPortfolioDataServer());
  return <EntryExperienceShell area="engineering" defaultTheme={content.defaultTheme} showSettingsDock={false}>
    <EngineeringWorkspace initialContent={content}>{children}</EngineeringWorkspace>
  </EntryExperienceShell>;
}
