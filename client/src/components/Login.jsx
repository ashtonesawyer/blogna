import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { getReturnPath } from '../utils';
import useAuth from '../context/useAuth';

// main function for logging into an account
const Login = function Login() {
  // access authentication and page navigation
  const { login, sessionExpired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // store email and password entered by user
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validated, setValidated] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // handle login form submission
  const handleSubmit = async function handleSubmit(e) {
    // prevent page from refreshing when submitting form
    e.preventDefault();

    // reset previous messages
    setError('');

    // check if the form is valid
    if (!e.currentTarget.checkValidity()) {
      setValidated(true);
      return;
    }

    // prevent multiple submissions
    if (loading) {
      return;
    }

    setLoading(true);

    try {
      // authenticate user through context
      await login(email, password);

      // redirect user to requested page or homepage
      navigate(getReturnPath(location.state?.from), { replace: true });
    } catch (err) {
      // show authentication error
      setError(err.message || 'Unable to log in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container mt-5">
      <h2>Sign in</h2>

      {/* show message when session expires */}
      {sessionExpired && (
        <div className="alert alert-warning" role="alert">
          Your session has expired. Please sign in again.
        </div>
      )}

      {/* if unsuccessful [success redirects to home] */}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <form noValidate className={validated ? 'was-validated' : ''} onSubmit={handleSubmit}>
        {/* email input */}
        <div className="mb-3">
          <label htmlFor="email" className="form-label">
            Email
          </label>
          <input
            type="email"
            id="email"
            className="form-control"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <div className="invalid-feedback">Please enter a valid email.</div>
        </div>

        {/* password input */}
        <div className="mb-3">
          <label htmlFor="password" className="form-label">
            Password
          </label>
          <input
            type="password"
            id="password"
            className="form-control"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={10}
            maxLength={100}
            pattern=".*\S+.*"
            required
          />
          <div className="invalid-feedback">
            Please enter a valid password between 10 and 100 characters.
          </div>
        </div>

        {/* submit login information (backend added later) */}
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </main>
  );
};

export default Login;
