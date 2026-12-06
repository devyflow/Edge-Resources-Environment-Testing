import { Plus, Trash2 } from "lucide-react";
import { maxSocialPosts, type SocialPost, type WorkActivitySettings } from "@/lib/engineering-content";
import Link from "next/link";
import s from "./admin.module.css";

export default function WorkActivityEditor({ value, onChange }: { value: WorkActivitySettings; onChange: (value: WorkActivitySettings) => void }) {
  function updatePost(key: "xPosts" | "linkedinPosts", index: number, patch: Partial<SocialPost>) {
    onChange({ ...value, [key]: value[key].map((post, i) => i === index ? { ...post, ...patch, ...(patch.url !== undefined ? { embedUrl: undefined } : {}) } : post) });
  }
  return <section className={s.activityEditor} aria-labelledby="studio-activity-heading">
    <div><h2 id="studio-activity-heading">Social activity</h2><Link href="/engineering/files/activity" target="_blank" rel="noreferrer">Open activity.md</Link></div>
    <div className={s.connectedField}>
      <label><span>GitHub activity username</span><input value={value.githubAccount} maxLength={39} onChange={event => onChange({ ...value, githubAccount: event.target.value })} autoCapitalize="none" /></label>
      <small>Leave blank to use the GitHub profile set in Home.</small>
    </div>
    {([["xPosts", "X"], ["linkedinPosts", "LinkedIn"]] as const).map(([key, platform]) => <fieldset key={key}>
      <legend>Featured {platform} posts</legend>
      {key === "xPosts" && <small>Paste a public X post URL to display the post inline. No API token or credits needed.</small>}
      {key === "linkedinPosts" && <small>Paste the URL inside <strong>Embed this post</strong> to show the post inline. Regular post URLs appear as links.</small>}
      {value[key].map((post, index) => <div key={index} className={s.activityPostEditor}>
        <label><span>{platform} post {index + 1} URL</span><input type="url" value={post.embedUrl || post.url} maxLength={1000} onChange={event => updatePost(key, index, { url: event.target.value })} /></label>
        <label><span>Title or brief note</span><input value={post.note} maxLength={240} onChange={event => updatePost(key, index, { note: event.target.value })} /></label>
        <button type="button" aria-label={`Remove ${platform} post ${index + 1}`} title="Remove post" onClick={() => onChange({ ...value, [key]: value[key].filter((_, i) => i !== index) })}><Trash2 size={16} aria-hidden="true" /></button>
      </div>)}
      <button type="button" disabled={value[key].length >= maxSocialPosts} onClick={() => onChange({ ...value, [key]: [...value[key], { url: "", note: "" }] })}><Plus size={16} aria-hidden="true" />Add {platform} post</button>
    </fieldset>)}
  </section>;
}
