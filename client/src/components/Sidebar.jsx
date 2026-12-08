import { Link } from 'react-router';
import useAuth from '../context/useAuth';

/* Green writing inviation and registration section below */
const Sidebar = function Sidebar() {
  const { user } = useAuth();

  return (
    <aside id="sidebar" aria-label="Join the community">
      <section className="write-callout" aria-labelledby="write-title">
        <h3 id="write-title">A space for your voice.</h3>
        <p>Have a thought to share? Turn it into a post and start a conversation.</p>
        <Link className="blogna-button" to="/write/new">
          Start writing
        </Link>
      </section>

      {!user && (
        <section className="signup-callout" aria-labelledby="signup-title">
          <h3 id="signup-title">New here?</h3>
          <Link to="/register">Create an account</Link>
          <p>Sign in to publish and join the conversation.</p>
        </section>
      )}
    </aside>
  );
};

export default Sidebar;
