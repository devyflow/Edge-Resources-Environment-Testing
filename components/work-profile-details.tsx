import { Activity, ArrowUpRight, Award, Camera, Database, Github, Linkedin, Mail, MapPin, Trophy, Users, Youtube } from "lucide-react";
import { engineerProfile } from "@/lib/engineer-profile";
import type { WorkContent } from "@/lib/work-content";
import { workHref } from "@/lib/work-tabs";
import ResponsivePhoto from "./responsive-photo";
import Link from "./work-link";
import s from "./engineering-workspace.module.css";

const technologies = [
  { label: "Languages", items: [
    ["Java 21", "java"], ["Python", "python"], ["SQL", null], ["JavaScript", "javascript"], ["TypeScript", "typescript"],
  ] },
  { label: "Frameworks & libraries", items: [
    ["Spring Boot", "spring"], ["FastAPI", "fastapi"], ["React", "react"],
  ] },
  { label: "Databases & tooling", items: [
    ["PostgreSQL", "postgresql"], ["SQLite", "sqlite"], ["Docker", "docker"], ["Git", "git"],
  ] },
] as const;

function BrandIcon({ name, className }: { name: string; className?: string }) {
  // Brand marks are bundled locally; text labels supply their accessible names.
  return <img src={`/work-icons/${name}.svg`} alt="" width={23} height={23} className={className} loading="lazy" />;
}

export function WorkTechnologyStack() {
  return <section className={s.overview} aria-labelledby="work-toolkit">
    <div className={s.headingRow}><h2 id="work-toolkit">Languages &amp; tools I use</h2></div>
    <div className={s.techGroups}>
      {technologies.map(group => <div key={group.label} className={s.techGroup}>
        <h3>{group.label}</h3>
        <ul>
          {group.items.map(([label, brand]) => <li key={label}>
            {brand ? <BrandIcon name={brand} /> : <Database size={23} aria-hidden="true" />}
            {label}
          </li>)}
        </ul>
      </div>)}
    </div>
  </section>;
}

const awardIcons = { trophy: Trophy, finalist: Award, team: Users };

export function WorkAchievements({ inResume = false }: { inResume?: boolean }) {
  const id = inResume ? "resume-achievements" : "work-achievements";
  return <section className={inResume ? s.section : s.overview} aria-labelledby={id}>
    <div className={s.headingRow}><h2 id={id}>Achievements</h2></div>
    <ul className={s.achievements}>
      {engineerProfile.achievements.map(achievement => {
        const Icon = awardIcons[achievement.icon];
        return <li key={achievement.title}>
          <Icon size={20} aria-hidden="true" />
          <div><h3>{achievement.title}</h3><p>{achievement.result}</p></div>
          <span>{achievement.date}{achievement.location && <> &middot; {achievement.location}</>}</span>
        </li>;
      })}
    </ul>
  </section>;
}

export function WorkContactCard({ profile, homepage, cover }: Pick<WorkContent, "profile" | "homepage" | "cover">) {
  const location = homepage.location.replace(/^based in\s+/i, "").replace(/\.$/, "");
  const initials = profile.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
  const socials = [
    { label: "GitHub", href: profile.github, Icon: Github },
    { label: "LinkedIn", href: profile.linkedin, Icon: Linkedin },
    { label: "YouTube", href: profile.youtube, Icon: Youtube },
  ];
  return <article className={`${s.document} ${s.contactDocument}`}>
    <p className={s.kicker}>Contact</p>
    <div className={s.businessCard}>
      <header className={s.cardIdentity}>
        {cover && <ResponsivePhoto src={cover.src} alt="" width={cover.width} height={cover.height} sizes="(max-width: 650px) 100vw, 420px" />}
        {homepage.workPortrait ? <div className={s.cardPortrait}><ResponsivePhoto src={homepage.workPortrait} alt="" width={68} height={68} sizes="68px" /></div>
          : initials && <span className={s.cardMonogram} aria-hidden="true">{initials}</span>}
        <div><h1>{profile.name}</h1><p>{profile.roleLine || "Software engineer"}</p></div>
        {location && <p className={s.cardLocation}><MapPin size={15} aria-hidden="true" />{location}</p>}
      </header>
      <div className={s.cardDetails}>
        {homepage.availability.trim() && <p className={s.cardAvailability}>{homepage.availability}</p>}
        <ul className={s.cardLinks} aria-label="Contact links">
          {profile.email && <li><a href={`mailto:${profile.email}`}>
            <Mail size={18} aria-hidden="true" /><span><strong>Email</strong><small>{profile.email}</small></span><ArrowUpRight size={16} aria-hidden="true" />
          </a></li>}
          <li><a href={engineerProfile.x.url} target="_blank" rel="noreferrer">
            <BrandIcon name="twitter" className={s.xIcon} /><span><strong>X / Twitter</strong><small>{engineerProfile.x.handle}</small></span><ArrowUpRight size={16} aria-hidden="true" />
          </a></li>
          {socials.map(({ label, href, Icon }) => href && <li key={label}><a href={href} target="_blank" rel="noreferrer">
            <Icon size={18} aria-hidden="true" /><span><strong>{label}</strong></span><ArrowUpRight size={16} aria-hidden="true" />
          </a></li>)}
        </ul>
      </div>
    </div>
    <div className={s.contactActions}>
      <Link className={s.contactPhotography} href={workHref("activity")}><Activity size={17} aria-hidden="true" />Activity</Link>
      <Link className={s.contactPhotography} href="/photography"><Camera size={17} aria-hidden="true" />Beyond the Code. <ArrowUpRight size={15} aria-hidden="true" /></Link>
    </div>
  </article>;
}
