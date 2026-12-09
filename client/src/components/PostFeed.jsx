import { useEffect, useState, useMemo } from 'react';
import PostPreview from './PostPreview';
import { formatDate, requestJSON } from '../utils';

// Omit limit to show every post; Home supplies limit={2}.
const PostFeed = function PostFeed({ limit, search }) {
  const [posts, setPosts] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    requestJSON('/api/posts', { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;

        if (!Array.isArray(data?.posts)) {
          throw new Error('Invalid posts response.');
        }

        setPosts(data.posts);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError('We could not load the stories. Please try again.');
        }
      });

    return () => controller.abort();
  }, []);

  const show = useMemo(() => {
    if (!search || !posts) return posts;

    const q = search.toLowerCase();

    return posts.filter((post) => {
      console.log(post);
      return post.title.toLowerCase().includes(q) || post.content.toLowerCase().includes(q);
    });

  }, [search, posts]);

  if (error) return <p role="alert">{error}</p>;
  if (posts === null) return <p role="status">Loading stories…</p>;
  if (posts.length === 0) return <p>No stories have been published yet.</p>;
  if (show.length === 0) return <p>No stories match your search.</p>;

  const visiblePosts = Number.isInteger(limit) ? show.slice(0, Math.max(0, limit)) : show;

  return (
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
  );
};

export default PostFeed;
