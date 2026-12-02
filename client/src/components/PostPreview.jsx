import { Link } from 'react-router';

const PostPreview = function PostPreview({ id, author, date, title, description }) {
  return (
    <article className="post-card">
      <p>{author}</p>
      <p>{date}</p>
      <h3>{title}</h3>
      <p>{description}</p>
      <Link to={`/posts/${id}`}>Read post →</Link>
    </article>
  );
};

export default PostPreview;
