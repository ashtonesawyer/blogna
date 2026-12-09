/* 
REPLACE hardcoded homepage with actual posts.
*/
import { useEffect, useState } from 'react';
import PostPreview from './PostPreview';
import { formatDate, requestJSON } from '../utils';

const PostFeed = function PostFeed({ limit, query = '' }) {
  const searchTerm = query.trim();
  const [feed, setFeed] = useState({ query: null, posts: [], error: '' });

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ q: searchTerm });
    const url = searchTerm ? `/api/posts?${params.toString()}` : '/api/posts';

    requestJSON(url, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;

        if (!Array.isArray(data?.posts)) {
          throw new Error('Invalid posts response.');
        }

        setFeed({ query: searchTerm, posts: data.posts, error: '' });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setFeed({
            query: searchTerm,
            posts: [],
            error: 'We could not load the stories. Please try again.',
          });
        }
      });

    //Discard unfinished requests when the search or page changes
    return () => controller.abort();
  }, [searchTerm]);

  //DO NOT display results from the previous search whilst loading a new one
  if (feed.query !== searchTerm) return <p role="status">Loading stories…</p>;
  if (feed.error) return <p role="alert">{feed.error}</p>;

  const { posts } = feed;

  if (posts.length === 0) {
    return (
      <p role="status">
        {searchTerm ? `No stories matched “${searchTerm}”.` : 'No stories have been published yet.'}
      </p>
    );
  }

  const visiblePosts = Number.isInteger(limit) ? posts.slice(0, Math.max(0, limit)) : posts;

  return (
    <>
      {searchTerm && (
        <p role="status">
          {posts.length} {posts.length === 1 ? 'story' : 'stories'} matched “{searchTerm}”.
        </p>
      )}

      <div className="post-list">
        {visiblePosts.map((post) => (
          <PostPreview
            key={post.id}
            id={post.id}
            author={post.authorName || 'Community member'}
            date={formatDate(post.createdAt)}
            title={post.title}
            description={post.excerpt}
          />
        ))}
      </div>
    </>
  );
};

export default PostFeed;
