import { Link, Outlet, Route, Routes, useParams } from 'react-router';
import './App.css';
import GuestRoute from './components/GuestRoute';
import Home from './components/Home';
import Login from './components/Login';
import Navbar from './components/Navbar';
import PostFeed from './components/PostFeed';
import ProtectedRoute from './components/ProtectedRoute';
import Register from './components/Register';
import SinglePost from './components/SinglePost';
import WritePost from './components/WritePost';

//Display one shared navbar above the current page
const Page = function Page() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
};

//Pass the URL parameter to the existing single-post component
const PostPage = function PostPage() {
  const { postId } = useParams();

  //Reset the viewer's local state when navigating to another post
  return <SinglePost key={postId} postId={postId} />;
};

const Discover = function Discover() {
  return (
    <main>
      <h1 className="my-4">Discover stories</h1>
      <PostFeed />
    </main>
  );
};

const App = function App() {
  return (
    <Routes>
      <Route element={<Page />}>
        <Route path="/" element={<Home />} />
        <Route path="/discover" element={<Discover />} />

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
          path="/write"
          element={
            <ProtectedRoute>
              <main>
                <WritePost />
              </main>
            </ProtectedRoute>
          }
        />

        {/* Reading posts is public; submitting comments requires sign-in. */}
        <Route path="/posts/:postId" element={<PostPage />} />

        {/* Support the singular URL already introduced on main. */}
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
