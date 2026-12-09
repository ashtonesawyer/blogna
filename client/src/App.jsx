import { Link, Outlet, Route, Routes, useParams } from 'react-router';
import GuestRoute from './components/GuestRoute';
import Home from './components/Home';
import Login from './components/Login';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Register from './components/Register';
import SinglePost from './components/SinglePost';
import WritePost, { EditPost } from './components/WritePost';
import Discover, { Results } from './components/Discover';
import './styles/App.css';

// Display one shared navbar above the current page
const Page = function Page() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
};

// Pass the URL parameter to the existing single-post component
const PostPage = function PostPage() {
  const { postId } = useParams();

  // Reset the viewer's local state when navigating to another post
  return <SinglePost key={postId} postId={postId} />;
};

const App = function App() {
  return (
    <Routes>
      <Route element={<Page />}>
        <Route path="/" element={<Home />} />
        <Route path="/discover" element={<Discover />} />
        <Route path="/results" element={<Results />} />

        <Route
          path="/login"
          element={
            <GuestRoute>
              <Login />
            </GuestRoute>
          }
        />

        <Route
          path="/register"
          element={
            <GuestRoute>
              <Register />
            </GuestRoute>
          }
        />

        <Route
          path="/write/new"
          element={
            <ProtectedRoute>
              <main>
                <WritePost />
              </main>
            </ProtectedRoute>
          }
        />

        <Route
          path="/write/:id/edit"
          element={
            <ProtectedRoute>
              <main>
                <EditPost />
              </main>
            </ProtectedRoute>
          }
        />

        {/* Reading posts is public; submitting comments requires sign-in. */}
        <Route path="/post/:postId" element={<PostPage />} />

        <Route
          path="*"
          element={
            <main>
              <h1 className="my-4">Page not found</h1>
              <Link to="/">Return home</Link>
            </main>
          }
        />
      </Route>
    </Routes>
  );
};

export default App;
