import Link from "next/link";
import type { ComponentProps } from "react";

// The explorer exposes nearly every route at once; load files when opened.
export default function WorkLink(props: Omit<ComponentProps<typeof Link>, "prefetch">) {
  return <Link {...props} prefetch={false} />;
}
