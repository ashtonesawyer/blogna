import { Navigate } from 'react-router';
import useAuth from '../context/useAuth';

// prevent authenticated users from accessing guest pages
const GuestRoute = function GuestRoute({ children }) {
  // access authentication info
  const { user, loading } = useAuth();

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

  // redirect authenticated users to homepage
  if (user) {
    return <Navigate to="/" replace />;
  }

  // display guest page when not authenticated
  return children;
};

export default GuestRoute;
