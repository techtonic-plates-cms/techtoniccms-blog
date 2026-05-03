import { defineLiveCollection } from 'astro:content';
import { techtonicPostsLoader } from './lib/cms-loader';

const posts = defineLiveCollection({
  loader: techtonicPostsLoader({ apiKey: import.meta.env.API_KEY, apiUrl: import.meta.env.API_URL + "graphql" })
})

export const collections = { posts };
