import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import useAuth from '../context/useAuth';
import { formatDate, initials, requestJSON } from '../utils';
import './SinglePost.css';

//Use the shared provider so every page sees the same signed-in user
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

const SinglePost = function SinglePost({ postId }) {
  const { user, loading: checkingAuth, logout } = useAuth();

  const [page, setPage] = useState({
    status: 'loading',
    post: null,
    comments: [],
    commentsError: '',
  });
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [requiresSignIn, setRequiresSignIn] = useState(false);
  const [feedback, setFeedback] = useState({ error: '', success: '' });

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };

    const load = async function load() {
      //Failed comments request should still allow the article to be read
      const [postResult, commentsResult] = await Promise.allSettled([
        requestJSON(`/api/posts/${postId}`, options),
        requestJSON(`/api/posts/${postId}/comments`, options),
      ]);

      if (controller.signal.aborted) return;

      if (postResult.status === 'rejected') {
        setPage({ status: 'error', error: postResult.reason.message });
        return;
      }

      setPage({
        status: 'ready',
        post: postResult.value.post,
        comments: commentsResult.status === 'fulfilled' ? commentsResult.value.comments : [],
        commentsError: commentsResult.status === 'rejected' ? commentsResult.reason.message : '',
      });
    };

    load();

    return () => controller.abort();
  }, [postId]);

  const handleComment = async function handleComment(event) {
    event.preventDefault();

    if (sending || checkingAuth || !user || requiresSignIn || page.commentsError) return;

    const content = draft.trim();

    if (!content || content.length > 255) {
      setFeedback({ error: 'Write a comment between 1 and 255 characters.', success: '' });
      return;
    }

    setSending(true);
    setFeedback({ error: '', success: '' });

    try {
      const { comment } = await requestJSON(`/api/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      });

      //Display the saved record before clearing the draft
      setPage((previous) => ({
        ...previous,
        comments: [...previous.comments, comment],
      }));

      setDraft('');
      setFeedback({ error: '', success: 'Your comment was posted.' });
    } catch (failure) {
      if (failure.status === 401) {
        setRequiresSignIn(true);
        setFeedback({
          error: 'Please sign in again. Your comment draft has been kept.',
          success: '',
        });

        try {
          await logout();
        } catch {
          //KEEP the sign-in prompt available if logout cannot reach the server
        }
      } else {
        setFeedback({ error: failure.message, success: '' });
      }
    } finally {
      setSending(false);
    }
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

  const { post, comments, commentsError } = page;
  const authorName = post.authorName || 'Community member';

  return (
    <main className="single-post">
      <Link className="all-stories" to="/discover">
        ← All stories
      </Link>

      <article aria-labelledby="single-post-title">
        <header>
          <div className="post-meta">
            <span className="post-avatar" aria-hidden="true">
              {initials(authorName)}
            </span>

            <div>
              <strong>{authorName}</strong>
              <time dateTime={post.createdAt || undefined}>{formatDate(post.createdAt)}</time>
            </div>
          </div>

          <h1 id="single-post-title">{post.title}</h1>
        </header>

        <div className="post-body">{post.content}</div>
      </article>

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

            <p className="comment-content">{comment.content}</p>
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

        {!checkingAuth && (!user || requiresSignIn) && (
          <CommentSignIn
            onSignedIn={() => {
              setRequiresSignIn(false);
              setFeedback({ error: '', success: 'You have signed in.' });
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
            disabled={checkingAuth || !user || requiresSignIn || sending || Boolean(commentsError)}
            aria-describedby="comment-limit"
            placeholder="Add to the conversation…"
          />

          <div className="comment-form-footer">
            <small id="comment-limit">{draft.length}/255 characters</small>
            <button
              className="blogna-button"
              type="submit"
              disabled={
                checkingAuth ||
                !user ||
                requiresSignIn ||
                sending ||
                !draft.trim() ||
                Boolean(commentsError)
              }
            >
              {sending ? 'Posting…' : 'Post comment'}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
};

export default SinglePost;
