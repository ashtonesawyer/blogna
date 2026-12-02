import { Link, Outlet, Route, Routes, useParams } from 'react-router';
import './App.css';
import Home from './components/Home';
import GuestRoute from './components/GuestRoute';
import Login from './components/Login';
import Navbar from './components/Navbar';
import PostFeed from './components/PostFeed';
import ProtectedRoute from './components/ProtectedRoute';
import Register from './components/Register';
import SinglePost from './components/SinglePost';
import WritePost from './components/WritePost';

//Share one navbar whilst each page supplies its own main element
const Page = function Page() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
};

//Pass the URL parameter into the existing post component
const PostPage = function PostPage() {
  const { postId } = useParams();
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

        {/* Reading posts is public; commenting requires authentication. */}
        <Route path="/posts/:postId" element={<PostPage />} />

        {/* Preserve the singular URL introduced on main. */}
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
