import { defineLiveCollection } from 'astro:content';
import { techtonicPostsLoader } from './lib/cms-loader';

const posts = defineLiveCollection({
  loader: techtonicPostsLoader({ apiKey: process.env.API_KEY!, apiUrl: process.env.API_URL! })
})

export const collections = { posts };
