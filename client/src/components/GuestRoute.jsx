import { Link, useLocation } from 'react-router';
import { getReturnPath } from '../utils';
import useAuth from '../context/useAuth';

//Show guest forms only after the shared authentication check finishes
const GuestRoute = function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="container my-5">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Checking sign-in...</span>
        </div>
      </main>
    );
  }

  if (user) {
    //Match the registration URLs with different capitalization or trailing slashes
    const isRegisterPage = location.pathname.replace(/\/+$/, '').toLowerCase() === '/register';
    const accountName = user.fullname || user.email || 'Community member';

    return (
      <main className="container my-5">
        {/* Bootstrap provides the notice styling without needing another CSS file */}
        <div className="alert alert-info" role="status">
          <h1 className="h4">You are already signed in</h1>

          <p className="mb-2">
            You are signed in as <strong className="text-break">{accountName}</strong>.
          </p>

          <p>
            {isRegisterPage
              ? 'You do not need to register again. To create a different account, sign out first.'
              : 'You do not need to sign in again. To use a different account, sign out first.'}
          </p>

          <p>Use the Sign out button in the navigation to switch accounts.</p>

          {/* Preserve the requested destination and prevent guest-page redirect loops */}
          <Link className="btn btn-primary" to={getReturnPath(location.state?.from)} replace>
            Continue with this account
          </Link>
        </div>
      </main>
    );
  }

  //Signed-out visitors can use the existing login or registration form
  return children;
};

export default GuestRoute;
