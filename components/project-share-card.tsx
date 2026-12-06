import Link from "next/link";
import { ArrowUpRight, CodeXml, ExternalLink, Github } from "lucide-react";
import type { ProjectCardData } from "@/lib/project-share";
import ResponsivePhoto from "./responsive-photo";
import s from "./project-share.module.css";

export default function ProjectShareCard({ card, caseStudy = false }: { card: ProjectCardData; caseStudy?: boolean }) {
  const Title = caseStudy ? "h1" : "h3";
  return <article className={s.card} dir="auto">
    <header className={s.cardBar}><span className={s.lights} aria-hidden="true"><i /><i /><i /></span><span>devyflow. / Engineering</span></header>
    <div className={s.cardBody}>
      <div className={s.copy}><p className={s.author}>{card.author}</p><Title>{card.title}</Title><p>{card.summary}</p>
        {card.stack.length > 0 && <p className={s.stack}>{card.stack.join(" / ")}</p>}
      </div>
      {card.shot && <div className={s.art}><ResponsivePhoto src={card.shot.src} alt={card.shot.alt} width={card.shot.width} height={card.shot.height}
        sizes="(max-width: 600px) 90vw, 450px" /></div>}
    </div>
    <footer className={s.cardLinks}>
      {card.links.map(({ label, href }) => <a key={label} href={href} target="_blank" rel="noreferrer">
        {label === "Source code" ? <Github size={16} aria-hidden="true" /> : <ExternalLink size={16} aria-hidden="true" />}
        <span>{label}</span><ArrowUpRight size={14} aria-hidden="true" />
      </a>)}
      {caseStudy && <Link href={`/engineering/${card.slug}`}><CodeXml size={17} aria-hidden="true" />Case study</Link>}
    </footer>
  </article>;
}
