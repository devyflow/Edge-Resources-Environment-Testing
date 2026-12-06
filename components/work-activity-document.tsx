import { ArrowUpRight, Github, Linkedin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useExperience } from "./entry-experience-shell";
import GithubActivity from "./github-activity";
import { engineerProfile } from "@/lib/engineer-profile";
import { githubAccountFromProfile, linkedinActivityUrl, type SocialPost } from "@/lib/engineering-content";
import type { WorkContent } from "@/lib/work-content";
import s from "./engineering-workspace.module.css";

function PostList({ posts, platform }: { posts: SocialPost[]; platform: string }) {
  if (!posts.length) return null;
  return <ul className={s.activityRows} aria-label={`Featured ${platform} posts`}>
    {posts.map(({ url, note, embedUrl }, index) => {
      const title = note || `${platform} post ${index + 1}`;
      return <li key={url}>
        <a href={url} target="_blank" rel="noreferrer"><span><strong>{title}</strong></span><ArrowUpRight size={15} aria-hidden="true" /></a>
        {embedUrl && <iframe className={s.activityLinkedInFrame} title={title} src={embedUrl} loading="lazy"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" />}
      </li>;
    })}
  </ul>;
}

function XTimeline({ theme, posts }: { theme: "light" | "dark"; posts: SocialPost[] }) {
  const embed = useRef<HTMLIFrameElement>(null);
  const [mounted, setMounted] = useState(false);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.source !== embed.current?.contentWindow || event.origin !== "null" || event.data?.type !== "devyflow-x-timeline") return;
      const height = event.data.height;
      if (typeof height === "number" && Number.isFinite(height) && height > 0) setHeight(Math.min(Math.ceil(height), 760));
    }
    window.addEventListener("message", receive);
    setMounted(true);
    return () => window.removeEventListener("message", receive);
  }, []);
  const loaded = height > 0;
  const params = new URLSearchParams({ theme });
  if (process.env.NODE_ENV === "development") posts.forEach(post => params.append("post", post.url));
  return <>
    {mounted && <div className={s.activityTimelineSlot}>
      <iframe ref={embed} className={s.activityTimeline} data-loaded={loaded} aria-hidden={!loaded} tabIndex={loaded ? 0 : -1}
        style={loaded ? { height: height + 2 } : undefined}
        title={posts.length ? "Featured posts on X" : `Latest public posts from ${engineerProfile.x.handle} on X`}
        src={`/activity-embed/x?${params}`} sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" />
    </div>}
    {!loaded && <PostList posts={posts} platform="X" />}
  </>;
}

function SocialProfileLink({ url, label }: { url: string; label: string }) {
  return <a className={s.activityProfileLink} href={url} target="_blank" rel="noreferrer">{label} <ArrowUpRight size={15} aria-hidden="true" /></a>;
}

export default function WorkActivityDocument({ profile, activity }: Pick<WorkContent, "profile" | "activity">) {
  const { dark } = useExperience();
  const github = activity.githubAccount || githubAccountFromProfile(profile.github);
  const linkedin = linkedinActivityUrl(profile.linkedin);
  return <article className={s.document}>
    <p className={s.kicker}>Engineering / Activity</p>
    <h1>Activity</h1>
    <nav className={s.anchors} aria-label="Activity sources"><a href="#activity-github">GitHub</a><a href="#activity-x">X</a><a href="#activity-linkedin">LinkedIn</a></nav>
    <section className={s.section} aria-labelledby="activity-github">
      <div className={`${s.headingRow} ${s.activityHeading}`}>
        <h2 id="activity-github"><Github size={19} aria-hidden="true" /> GitHub</h2>
        {github && <a href={`https://github.com/${github}`} target="_blank" rel="noreferrer">@{github} <ArrowUpRight size={15} aria-hidden="true" /></a>}
      </div>
      {github ? <GithubActivity key={github} account={github} /> : <p className={s.activityEmpty}>No GitHub profile listed.</p>}
    </section>
    <section className={s.section} aria-labelledby="activity-x">
      <div className={`${s.headingRow} ${s.activityHeading}`}>
        <h2 id="activity-x"><img src="/work-icons/twitter.svg" width={16} height={16} alt="" className={s.xIcon} /> X / Twitter</h2>
      </div>
      <SocialProfileLink url={engineerProfile.x.url} label={`View ${engineerProfile.x.handle} on X`} />
      <XTimeline key={JSON.stringify([dark, activity.xPosts.map(post => post.url)])} theme={dark ? "dark" : "light"} posts={activity.xPosts} />
    </section>
    <section className={s.section} aria-labelledby="activity-linkedin">
      <div className={`${s.headingRow} ${s.activityHeading}`}>
        <h2 id="activity-linkedin"><Linkedin size={19} aria-hidden="true" /> LinkedIn</h2>
      </div>
      {linkedin && <SocialProfileLink url={linkedin} label="View activity on LinkedIn" />}
      <PostList posts={activity.linkedinPosts} platform="LinkedIn" />
    </section>
  </article>;
}
