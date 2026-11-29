import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import useAuth from '../context/useAuth';

/*
Provide the B'logna branding in addition to classes needed for 
horizontal naviagation. 
*/
const Navbar = function Navbar() {
  // access authentication and page navigation
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  // handle user signing out
  const handleLogout = async function handleLogout() {
    setError('');

    try {
      // log user out through context
      await logout();

      // redirect user to homepage
      navigate('/');
    } catch {
      setError('Unable to log out.');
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
            <Link to="/">Discover</Link>
          </li>
          <li>
            <Link className="blogna-button" to="/write">
              Write a Post
            </Link>
          </li>
          {/* display sign in when user is not authenticated */}
          {!loading && !user && (
            <li>
              <Link to="/login">Sign in</Link>
            </li>
          )}
          {/* display user info when authenticated */}
          {!loading && user && (
            <>
              <li>{user.fullname || user.email}</li>
              <li>
                <button type="button" className="btn btn-outline-success" onClick={handleLogout}>
                  Sign out
                </button>
              </li>
            </>
          )}
        </ul>
      </nav>
      {/* show message when logout is unsuccessful */}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
    </header>
  );
};

export default Navbar;
