import { Navigate, useLocation } from 'react-router';
import useAuth from '../context/useAuth';

// prevent unauthenticated users from accessing protected pages
const ProtectedRoute = function ProtectedRoute({ children }) {
  // access authentication info and current page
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

  // redirect unauthenticated users to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // display protected page when authenticated
  return children;
};

export default ProtectedRoute;
