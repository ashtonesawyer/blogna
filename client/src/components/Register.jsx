import { useState } from 'react';

// main function for creating a new account
const Register = function Register() {
  // store user information entered into the form
  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validated, setValidated] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // handle registration form submission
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
      // send registration info to backend
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullname,
          email,
          password,
        }),
      });

      // retrieve response from backend
      const data = await response.json();

      // check if registration was unsuccessful
      if (!response.ok) {
        //Display validation errors as well as general API errors
        setError(
          data?.errors?.[0]?.message || data?.msg || data?.error || 'Unable to register user.',
        );
        return;
      }

      // show success message and reset form
      setSubmitted(true);
      setFullname('');
      setEmail('');
      setPassword('');
      setValidated('');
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
      <div className="container w-80">
        <h2>Register</h2>
        <p>Create an account to start posting on B'logna.</p>

        {/* show message when form is submitted */}
        {submitted && (
          <div className="alert alert-success" role="alert">
            Account successfully registered.
          </div>
        )}

        {/* if registration unsuccessful */}
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        <div className="card mt-4 p-4">
          {/* registration form */}
          <form
            noValidate
            className={`d-flex flex-column gap-2 ${validated ? 'was-validated' : ''}`}
            onSubmit={handleSubmit}
          >
            {/* full name input */}
            <div className="mb-3">
              <label htmlFor="fullname" className="form-label">
                Full name
              </label>
              <input
                type="text"
                id="fullname"
                className="form-control"
                placeholder="Enter your full name"
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
                minLength={2}
                maxLength={50}
                required
                pattern=".*\S+.*"
              />
              <div className="invalid-feedback">
                Please enter a full name between 2 and 50 characters.
              </div>
            </div>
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
            {/* submit registration information */}
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Registering...' : 'Register'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
};

export default Register;
