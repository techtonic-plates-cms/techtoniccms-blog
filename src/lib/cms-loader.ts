import { GraphQLClient } from 'graphql-request';
import { graphql, type GetBlogPostBySlugQuery, type GetBlogPostsQuery, type BlogPostsEntry, type GetBlogPostBySlugQueryVariables, type GetBlogPostsQueryVariables } from '../../techtonic-client-gql/mod';
import type { LiveLoader } from 'astro/loaders';
import type { LiveDataEntry } from 'astro';

type BlogPost = Omit<BlogPostsEntry, 'data' | '__typename'> & Omit<BlogPostsEntry['data'], '__typename'>;

const POSTS_QUERY = graphql(`
  query GetBlogPosts($first: Int, $where: BlogPostsEntryFilterInput, $after: String, $before: String, $last: Int, $order: [BlogPostsEntrySortInput!]) {
    collections {
      entries {
        blogPosts(first: $first, where: $where, after: $after, before: $before, last: $last, order: $order) {
          edges {
            node {
              id
              name
              slug
              status
              createdAt
              updatedAt
              publishedAt
              data {
                title
                postBody
                subheading
                image
                author
                authorImage
              }
            }
          }
        }
      }
    }
  }
`);

const POST_BY_SLUG_QUERY = graphql(`
  query GetBlogPostBySlug($slug: String!) {
    collections {
      entries {
        blogPosts(where: { slug: { eq: $slug } }) {
          edges {
            node {
              id
              name
              slug
              status
              createdAt
              updatedAt
              publishedAt
              data {
                title
                postBody
                subheading
                image
                author
                authorImage
              }
            }
          }
        }
      }
    }
  }
`);

function flattenNode(node: NonNullable<BlogPostsEntry>): LiveDataEntry<BlogPost> {
  const { data: entryData, ...rest } = node;
  return {
    id: node.id,
    data: { ...rest, ...entryData } as BlogPost,
  };
}

export function techtonicPostsLoader(config: { apiUrl: string, apiKey: string }): LiveLoader<BlogPost, { id: string }, GetBlogPostsQueryVariables> {

  const client = new GraphQLClient(config.apiUrl + '/graphql', {
    headers: { Authorization: `X-Api-Key ${config.apiKey}` }
  });

  return {
    name: "techtonic-posts-loader",
    loadEntry: async ({ filter }) => {
      try {
        const variables: GetBlogPostBySlugQueryVariables = { slug: filter.id };
        const res = await client.request<GetBlogPostBySlugQuery, GetBlogPostBySlugQueryVariables>(POST_BY_SLUG_QUERY, variables);
        const node = res.collections.entries.blogPosts?.edges?.[0]?.node;
        console.log(node);
        if (!node) {
          return undefined;
        }
        return flattenNode(node);
      } catch (e) {
        return {
          error: new Error('Failed to load post', { cause: e })
        };
      }
    },
    loadCollection: async ({ filter }) => {
      try {
        const variables = filter ?? {};
        const res = await client.request<GetBlogPostsQuery, GetBlogPostsQueryVariables>(POSTS_QUERY, variables);

        const entries = res.collections.entries.blogPosts?.edges
          ?.map((ed) => ed.node)
          .filter((node): node is NonNullable<typeof node> => node != null)
          .map(flattenNode) ?? [];

        return { entries };
      } catch (e) {
        return {
          error: new Error('Failed to load posts', { cause: e })
        };
      }
    }
  };
}