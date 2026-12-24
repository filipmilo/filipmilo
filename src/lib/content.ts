import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

export const getPosts = async () =>
  (await getCollection('posts')).toSorted((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

export const getProjects = async () =>
  (await getCollection('projects')).toSorted((a, b) => a.data.order - b.data.order);

export const uniqueTags = (posts: Post[]) =>
  [...new Set(posts.flatMap(({ data }) => data.tags))].toSorted();

export const postPath = ({ id }: Post) => `/${id}/`;

export const tagPath = (tag: string) => `/tags/${tag}/`;

export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
