import { Link, Outlet, Route, Routes, useParams } from 'react-router';
import './App.css';
import Home from './components/Home';
import Login from './components/Login';
import Navbar from './components/Navbar';
import PostFeed from './components/PostFeed';
import Register from './components/Register';
import SinglePost from './components/SinglePost';
import WritePost from './components/WritePost';

//Pages share a navbar and supply their own main element
const Page = function Page() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
};

//Adapt the router parameter to "SinglePost's" existing prop interface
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
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/write"
          element={
            <main>
              <WritePost />
            </main>
          }
        />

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

      {/* SinglePost already supplies its navbar and main element. */}
      <Route path="/posts/:postId" element={<PostPage />} />

      {/* Preserve the singular URL introduced on main. */}
      <Route path="/post/:postId" element={<PostPage />} />
    </Routes>
  );
};

export default App;
