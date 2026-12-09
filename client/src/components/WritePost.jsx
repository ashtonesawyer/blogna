import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useParams } from 'react-router';
import { requestJSON } from '../utils.js';

// wrapper to better handle context from Edit btn on SinglePost
export const EditPost = function EditPost() {
  const location = useLocation();
  const { id } = useParams();

  const [post, setPost] = useState(location.state?.post || null);

  // get post from API if state doesn't work -- should basically never happen
  useEffect(() => {
    if (post) return;

    const getPost = async function getPost() {
      try {
        const data = await requestJSON(`/api/posts/${id}`);
        setPost(data.post);
      } catch (error) {
        console.error('Failed to fetch post:', error);
      }
    };

    getPost();
  }, [id, post]);

  if (!post) return <p>Post not found.</p>;

  return <WritePost post={post} />;
};

// main function for creating/editing post
//    post: existing post info to edit, null for new
const WritePost = function WritePost({ post = null }) {
  // store title/content of post OR use existing info for editing
  const [title, setTitle] = useState(post?.title ?? '');
  const [content, setContent] = useState(post?.content ?? '');
  const [validated, setValidated] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const prevPath = location.state?.from || '/'; // return to previous page or home

  const isEditing = post !== null;

  // handle publishing or editing a post
  const handlePublish = async function handlePublish(e) {
    // prevent page from refreshing when submitting form
    e.preventDefault();

    setValidated(true);

    if (title.trim() === '' || content.trim() === '') {
      return;
    }

    // prepare the information for the backend
    const postData = {
      title: title.trim(),
      content: content.trim(),
    };

    let posted;
    if (isEditing) {
      posted = await requestJSON(`/api/posts/${post.id}`, {
        method: 'PATCH',
        body: JSON.stringify(postData),
      });
    } else {
      posted = await requestJSON('/api/posts/', { method: 'POST', body: JSON.stringify(postData) });
    }

    return navigate(`/post/${posted.post.id}`);
  };

  return (
    <div className="container mt-4 w-80">
      <form noValidate onSubmit={handlePublish}>
        <div className="d-flex justify-content-between">
          <h2>{isEditing ? 'Edit Post' : 'Write a Post'}</h2>
          <div className="d-flex gap-4">
            <Link className="btn btn-secondary" to={prevPath}>
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary">
              {isEditing ? 'Save Changes' : 'Publish Post'}
            </button>
          </div>
        </div>

        <div className="card mt-4">
          <div className="card-body px-4 py-3">
            {/* set title of post */}
            <div className="mb-3">
              <label htmlFor="postTitle" className="form-label">
                Post Title
              </label>

              <input
                type="text"
                id="postTitle"
                className={`form-control ${
                  validated && title.trim() !== '' ? 'is-valid' : ''
                } ${validated && title.trim() === '' ? 'is-invalid' : ''}`}
                placeholder="Enter your post title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                pattern=".*\S+.*"
              />
              <div className="invalid-feedback">Please enter a post title.</div>
            </div>

            {/* set content of post */}
            <div className="mb-3">
              <label htmlFor="postContent" className="form-label">
                Post Content
              </label>

              <textarea
                id="postContent"
                className={`form-control ${
                  validated && content.trim() !== '' ? 'is-valid' : ''
                } ${validated && content.trim() === '' ? 'is-invalid' : ''}`}
                rows="10"
                placeholder="Start writing your post..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
              <div className="invalid-feedback">Please enter post content.</div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default WritePost;
