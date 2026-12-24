import type { PostFrontmatter } from "$lib/posts.types";
import type { CollectionEntry } from "astro:content";

import { getCollection } from "astro:content";

/** The collection has no schema, so its `data` is `any` until typed here. */
export type PostEntry = Omit<CollectionEntry<"posts">, "data"> & {
  data: PostFrontmatter;
};

/** Every post, newest first. Drafts are only included in dev. */
export async function getPosts(): Promise<PostEntry[]> {
  const posts: PostEntry[] = await getCollection("posts");
  const visible = import.meta.env.DEV
    ? posts
    : posts.filter((post) => !post.data.draft);
  return visible.toSorted((a, b) => (a.data.date < b.data.date ? 1 : -1));
}
