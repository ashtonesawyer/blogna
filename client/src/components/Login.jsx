import { useState } from 'react';

// main function for logging into an account
const Login = function Login() {
  // store email and password entered by user
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validated, setValidated] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // handle login form submission
  const handleSubmit = async function handleSubmit(e) {
    // prevent page from refreshing when submitting form
    e.preventDefault();

    // reset previous messages
    setSubmitted(false);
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
      // send login info to backend
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          email,
          password,
        }),
      });

      // retrieve response from backend
      const data = await response.json();

      // check if login was unsuccessful
      if (!response.ok) {
        setError(data.errors?.[0]?.message || data.msg || 'Unable to log in.');
        return;
      }

      // show success message and reset form
      setSubmitted(true);
      setEmail('');
      setPassword('');
      setValidated(false);
    } catch {
      // handle connection errors
      setError('Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container mt-5">
      <h2>Sign in</h2>

      {/* show message when login successful */}
      {submitted && (
        <div className="alert alert-success" role="alert">
          Successfully logged in.
        </div>
      )}

      {/* if unsuccessful */}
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
