import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import useAuth from '../context/useAuth';
import { formatDate, initials, requestJSON } from '../utils';
import { isCommentResponse, isCommentsResponse, isPostResponse } from '../postData';
import '../styles/SinglePost.css';

// Use the shared provider so every page sees the same signed-in user
const CommentSignIn = function CommentSignIn({ onSignedIn }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async function handleLogin(event) {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    setError('');

    try {
      await login(email.trim(), password);
      onSignedIn();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form id="comment-login" className="comment-login" onSubmit={handleLogin} aria-busy={busy}>
      <h3>Sign in to join the conversation</h3>

      <label htmlFor="reader-email">Email</label>
      <input
        id="reader-email"
        type="email"
        autoComplete="username"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />

      <label htmlFor="reader-password">Password</label>
      <input
        id="reader-password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />

      {error && (
        <p role="alert" className="post-error">
          {error}
        </p>
      )}

      <button className="blogna-button" type="submit" disabled={busy}>
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
};

const CommentEditor = function CommentEditor({ comment, onCancel, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(comment.content);

  const { requestWithSession } = useAuth();

  const handleEdit = async function handleEdit(event) {
    event.preventDefault();
    setSaving(true);

    try {
      const data = {
        id: comment.id,
        content: draft,
      };
      const edited = await requestWithSession(`/api/comments/${comment.id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });

      onSaved(edited);
    } catch (e) {
      console.log(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="comment-form" onSubmit={handleEdit} aria-busy={saving}>
      <textarea
        id="edit-comment-content"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        rows={4}
        maxLength={255}
        required
        disabled={saving}
        aria-describedby="comment-limit"
      />
      <div className="comment-form-footer">
        <small id="comment-limit">{draft.length}/255 characters</small>

        <div className="d-flex gap-2">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-primary" type="submit">
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </form>
  );
};

const CommentFeed = function CommentFeed({ postId }) {
  const { user, loading: checkingAuth, requestWithSession } = useAuth();
  const [page, setPage] = useState({
    comments: [],
    commentsError: '',
  });

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState({
    error: '',
    success: '',
  });

  const [editId, setEditId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };

    const load = async function load() {
      const commentsResult = await Promise.allSettled([
        requestJSON(`/api/posts/${postId}/comments`, options),
      ]);

      if (controller.signal.aborted) return;

      const result = commentsResult[0];

      const validComments = result.status === 'fulfilled' && isCommentsResponse(result.value);

      let commentsError = '';

      if (result.status === 'rejected') {
        commentsError = result.reason.message;
      } else if (!validComments) {
        commentsError = 'The server returned an unexpected comments response.';
      }

      setPage({
        comments: validComments ? result.value.comments : [],
        commentsError,
      });
    };

    load();

    return () => controller.abort();
  }, [postId]);

  const handleDelete = async function handleDelete(id) {
    try {
      const deleted = await requestWithSession(`/api/comments/${id}`, { method: 'DELETE' });

      setPage((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c.id !== deleted.id),
        commentsError: '',
      }));
    } catch (e) {
      console.log(e);
    }
  };

  const handleSaved = function handleSaved(comment) {
    setEditId(null);

    setPage((prev) => ({
      ...prev,
      comments: prev.comments.map((c) =>
        c.id === comment.id ? { ...c, content: comment.content } : c,
      ),
      commentsError: '',
    }));
  };

  const handleComment = async function handleComment(event) {
    event.preventDefault();

    if (sending || checkingAuth || !user || page.commentsError) return;

    const content = draft.trim();

    if (!content || content.length > 255) {
      setFeedback({
        error: 'Write a comment between 1 and 255 characters.',
        success: '',
      });
      return;
    }

    setSending(true);
    setFeedback({ error: '', success: '' });

    try {
      const data = await requestWithSession(`/api/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      });

      if (!isCommentResponse(data)) {
        throw new Error(
          'We could not display the saved comment. Reload to check whether it was saved.',
        );
      }

      // Display the server-confirmed record before clearing the draft.
      setPage((previous) => ({
        ...previous,
        comments: [...previous.comments, data.comment],
      }));

      setDraft('');
      setFeedback({
        error: '',
        success: 'Your comment was posted.',
      });
    } catch (failure) {
      if (failure.status === 401) {
        setFeedback({
          error: 'Please sign in again. Your comment draft has been kept.',
          success: '',
        });
      } else {
        setFeedback({
          error: failure.message,
          success: '',
        });
      }
    } finally {
      setSending(false);
    }
  };

  const { comments, commentsError } = page;

  return (
    <section className="post-comments" aria-labelledby="conversation-title">
      <div className="conversation-heading">
        <h2 id="conversation-title">The conversation</h2>

        {!commentsError && (
          <span>
            {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
          </span>
        )}
      </div>

      {commentsError && (
        <p role="alert" className="post-error">
          {commentsError} Reload the page to try again.
        </p>
      )}

      {!commentsError && comments.length === 0 && <p>Be the first to add a comment.</p>}

      {comments.map((comment) => (
        <article key={comment.id} className="reader-comment">
          <div className="d-flex align-items-center justify-content-between w-100">
            <div className="post-meta">
              <span className="post-avatar" aria-hidden="true">
                {initials(comment.authorName || 'Community member')}
              </span>

              <div>
                <strong>{comment.authorName || 'Community member'}</strong>

                <time dateTime={comment.createdAt || undefined}>
                  {formatDate(comment.createdAt)}
                </time>
              </div>
            </div>
            {user && user.id === comment.authorId && editId !== comment.id && (
              <div className="dropdown">
                <button
                  className="btn p-1"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                  aria-label="More options"
                >
                  <i className="fa-solid fa-ellipsis-vertical"></i>
                </button>
                <ul
                  className="dropdown-menu dropdown-menu-end"
                  style={{ width: 'auto', minWidth: '0' }}
                >
                  <div className="d-flex" style={{ width: 'fit-content' }}>
                    <li>
                      <button
                        className="btn btn-sm dropdown-item"
                        onClick={() => setEditId(comment.id)}
                      >
                        <i className="fa-regular fa-pen-to-square"></i>
                      </button>
                    </li>
                    <li>
                      <button
                        className="btn btn-sm dropdown-item text-danger"
                        onClick={() => handleDelete(comment.id)}
                      >
                        <i className="fa-solid fa-trash-can"></i>
                      </button>
                    </li>
                  </div>
                </ul>
              </div>
            )}
          </div>
          {editId === comment.id ? (
            <CommentEditor
              comment={comment}
              onCancel={() => setEditId(null)}
              onSaved={handleSaved}
            />
          ) : (
            <p className="comment-content">{comment.content}</p>
          )}
        </article>
      ))}

      {feedback.error && (
        <p className="post-error" role="alert">
          {feedback.error}
        </p>
      )}

      <p className="visually-hidden" role="status">
        {feedback.success}
      </p>

      {checkingAuth && <p role="status">Checking sign-in…</p>}

      {!checkingAuth && !user && (
        <CommentSignIn
          onSignedIn={() => {
            setFeedback({
              error: '',
              success: 'You have signed in.',
            });
          }}
        />
      )}

      <form className="comment-form" onSubmit={handleComment} aria-busy={sending}>
        <label htmlFor="comment-content">Your comment</label>

        <textarea
          id="comment-content"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={4}
          maxLength={255}
          required
          disabled={checkingAuth || !user || sending || Boolean(commentsError)}
          aria-describedby="comment-limit"
          placeholder="Add to the conversation…"
        />

        <div className="comment-form-footer">
          <small id="comment-limit">{draft.length}/255 characters</small>

          <button
            className="blogna-button"
            type="submit"
            disabled={checkingAuth || !user || sending || !draft.trim() || Boolean(commentsError)}
          >
            {sending ? 'Posting…' : 'Post comment'}
          </button>
        </div>
      </form>
    </section>
  );
};

const SinglePost = function SinglePost({ postId }) {
  const [page, setPage] = useState({ status: 'loading', post: null });
  const { user, requestWithSession } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };

    const load = async function load() {
      const postResult = await Promise.allSettled([requestJSON(`/api/posts/${postId}`, options)]);

      if (controller.signal.aborted) return;

      if (postResult[0].status === 'rejected') {
        setPage({
          status: 'error',
          error: postResult[0].reason.message,
        });
        return;
      }

      if (!isPostResponse(postResult[0].value)) {
        setPage({
          status: 'error',
          error: 'The server returned an unexpected story response.',
        });
        return;
      }

      setPage({
        status: 'ready',
        post: postResult[0].value.post,
      });
    };

    load();

    return () => controller.abort();
  }, [postId]);

  const deletePost = async function deletePost() {
    const { post } = page;
    const deleted = await requestWithSession(`/api/posts/${post.id}`, {
      method: 'DELETE',
    });
    console.log(deleted);

    return navigate('/discover');
  };

  if (page.status === 'loading') {
    return (
      <main className="single-post">
        <p role="status">Loading story…</p>
      </main>
    );
  }

  if (page.status === 'error') {
    return (
      <main className="single-post">
        <Link to="/discover">← All stories</Link>
        <h1>Unable to open this story</h1>
        <p role="alert">{page.error}</p>
      </main>
    );
  }

  const { post } = page;
  const authorName = post.authorName || 'Community member';

  return (
    <main className="single-post">
      <Link className="all-stories" to="/discover">
        ← All stories
      </Link>

      <article aria-labelledby="single-post-title">
        <header>
          <div className="d-flex align-items-center justify-content-between w-100">
            <div className="post-meta">
              <span className="post-avatar" aria-hidden="true">
                {initials(authorName)}
              </span>

              <div>
                <strong>{authorName}</strong>
                <time dateTime={post.createdAt || undefined}>{formatDate(post.createdAt)}</time>
              </div>
            </div>

            {user && user.id === post.authorId && (
              <div className="d-flex align-items-center gap-2 flex-shrink-0">
                <Link
                  className="btn btn-secondary"
                  to={`/write/${post.id}/edit`}
                  state={{ post, from: location.pathname }}
                >
                  Edit Post
                </Link>

                <button className="btn btn-outline-danger" onClick={deletePost}>
                  Delete
                </button>
              </div>
            )}
          </div>

          <h1 id="single-post-title">{post.title}</h1>
        </header>

        <div className="post-body">{post.content}</div>
      </article>

      <CommentFeed postId={postId} />
    </main>
  );
};

export default SinglePost;
