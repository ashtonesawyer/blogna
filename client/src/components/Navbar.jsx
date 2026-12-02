/*
Provide the B'logna branding in addition to classes needed for 
horizontal naviagation. 
---
UPDATE:
Shared navigation. 
The single-post page supplies session details
and a sign-in link pointing to its comment login form.
*/
import { Link } from 'react-router';

//Preserve session controls whilst using React Router for page navigation
const Navbar = function Navbar({
  user = null,
  onSignOut,
  signingOut = false,
  signInHref = '/login',
}) {
  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Main navigation">
        <Link className="brand" to="/" aria-label="B'logna home">
          B'logna
        </Link>

        <ul className="nav-links">
          <li>
            <Link to="/discover">Discover</Link>
          </li>

          <li>
            <Link className="blogna-button" to="/write">
              Write a Post
            </Link>
          </li>

          {user ? (
            <>
              <li className="nav-user">{user.fullname || 'Community member'}</li>
              <li>
                <button
                  className="nav-signout"
                  type="button"
                  onClick={onSignOut}
                  disabled={signingOut}
                >
                  {signingOut ? 'Signing out…' : 'Sign out'}
                </button>
              </li>
            </>
          ) : (
            <li>
              {/* Native anchors retain scrolling to the inline sign-in form. */}
              {signInHref.startsWith('#') ? (
                <a href={signInHref}>Sign in</a>
              ) : (
                <Link to={signInHref}>Sign in</Link>
              )}
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
};

export default Navbar;
