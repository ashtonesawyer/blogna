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

import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import useAuth from '../context/useAuth';

//Every page reads its session from the shared authentication provider
const Navbar = function Navbar() {
  const { user, loading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async function handleLogout() {
    if (signingOut) return;

    setSigningOut(true);
    setError('');

    try {
      await logout();
      navigate('/');
    } catch {
      setError('Unable to log out. Please try again.');
    } finally {
      setSigningOut(false);
    }
  };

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

          {!loading && !user && (
            <li>
              <Link to="/login" state={{ from: location.pathname }}>
                Sign in
              </Link>
            </li>
          )}

          {!loading && user && (
            <>
              <li className="nav-user">{user.fullname || user.email || 'Community member'}</li>
              <li>
                <button
                  type="button"
                  className="btn btn-outline-success"
                  onClick={handleLogout}
                  disabled={signingOut}
                >
                  {signingOut ? 'Signing out…' : 'Sign out'}
                </button>
              </li>
            </>
          )}
        </ul>
      </nav>

      {error && (
        <p className="alert alert-danger" role="alert">
          {error}
        </p>
      )}
    </header>
  );
};

export default Navbar;
