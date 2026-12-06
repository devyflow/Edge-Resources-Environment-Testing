"use client";

import type { Profile } from "@/lib/types";
import type { EngineeringContent } from "@/lib/engineering-content";
import s from "./portfolio-profile-editor.module.css";

export default function PortfolioProfileEditor({ profile, engineering, onProfileChange, onEngineeringChange }: {
  profile: Profile;
  engineering: EngineeringContent;
  onProfileChange: (profile: Profile) => void;
  onEngineeringChange: (engineering: EngineeringContent) => void;
}) {
  const homepage = engineering.homepage;
  const experience = engineering.experience;
  const updateHomepage = (patch: Partial<typeof homepage>) => onEngineeringChange({ ...engineering, homepage: { ...homepage, ...patch } });
  const updateExperience = (patch: Partial<typeof experience>) => onEngineeringChange({ ...engineering, experience: { ...experience, ...patch } });

  return <div className={s.editor}>
    <section>
      <header><span>01</span><div><strong>Portfolio identity</strong><small>The compact profile visitors see first</small></div></header>
      <div className={s.fields}>
        <label><span>Name</span><input value={profile.name} onChange={(event) => onProfileChange({ ...profile, name: event.target.value })} /></label>
        <label><span>Initials</span><input value={profile.initials} maxLength={4} onChange={(event) => onProfileChange({ ...profile, initials: event.target.value })} /></label>
        <label><span>Role line</span><input value={profile.roleLine} onChange={(event) => onProfileChange({ ...profile, roleLine: event.target.value })} /></label>
        <label><span>Public email</span><input type="email" value={profile.email} onChange={(event) => onProfileChange({ ...profile, email: event.target.value })} /></label>
        <label className={s.wide}><span>Introduction</span><textarea value={homepage.intro} onChange={(event) => updateHomepage({ intro: event.target.value })} /></label>
        <label><span>Origin</span><input value={homepage.origin} onChange={(event) => updateHomepage({ origin: event.target.value })} /></label>
        <label><span>Current location</span><input value={homepage.location} onChange={(event) => updateHomepage({ location: event.target.value })} /></label>
        <label className={s.wide}><span>Availability</span><input value={homepage.availability} onChange={(event) => updateHomepage({ availability: event.target.value })} /></label>
        <label><span>GitHub URL</span><input value={profile.github} onChange={(event) => onProfileChange({ ...profile, github: event.target.value })} /></label>
        <label><span>LinkedIn URL</span><input value={profile.linkedin} onChange={(event) => onProfileChange({ ...profile, linkedin: event.target.value })} /></label>
      </div>
    </section>

    <section>
      <header><span>02</span><div><strong>Current experience</strong><small>Shown above selected projects</small></div></header>
      <div className={s.fields}>
        <label><span>Company</span><input value={experience.company} onChange={(event) => updateExperience({ company: event.target.value })} /></label>
        <label><span>Role</span><input value={experience.role} onChange={(event) => updateExperience({ role: event.target.value })} /></label>
        <label><span>Period</span><input value={experience.period} onChange={(event) => updateExperience({ period: event.target.value })} /></label>
        <label className={s.wide}><span>Evidence, one item per line</span><textarea value={experience.details.join("\n")} onChange={(event) => updateExperience({ details: event.target.value.split("\n").map((item) => item.trim()).filter(Boolean) })} /></label>
      </div>
    </section>

    <section>
      <header><span>03</span><div><strong>Personal details</strong><small>Small optional signal at the end of the page</small></div></header>
      <div className={s.fields}>
        <label><span>Label</span><input value={homepage.offClockDetail} onChange={(event) => updateHomepage({ offClockDetail: event.target.value })} /></label>
        <label><span>Interest</span><input value={homepage.offClockTitle} onChange={(event) => updateHomepage({ offClockTitle: event.target.value })} /></label>
        <label><span>Homepage banner frame slug</span><input value={homepage.bannerPhotoSlug} onChange={(event) => updateHomepage({ bannerPhotoSlug: event.target.value })} /></label>
        <label><span>Default portfolio theme</span><select value={engineering.defaultTheme} onChange={(event) => onEngineeringChange({ ...engineering, defaultTheme: event.target.value as "light" | "dark" })}><option value="light">Light</option><option value="dark">Dark</option></select></label>
      </div>
    </section>
  </div>;
}
