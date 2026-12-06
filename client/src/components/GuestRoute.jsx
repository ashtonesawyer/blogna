import { Navigate, useLocation } from 'react-router';
import { getReturnPath } from '../utils';
import useAuth from '../context/useAuth';

// prevent authenticated users from accessing guest pages
const GuestRoute = function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // wait until authentication check is complete
  if (loading) {
    return (
      <div className="container mt-5">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // Return authenticated readers to their requested page.
  if (user) {
    return <Navigate to={getReturnPath(location.state?.from)} replace />;
  }

  // display guest page when not authenticated
  return children;
};

export default GuestRoute;
