import { Routes, Route } from 'react-router';
import './App.css';

import Navbar from './components/Navbar';
import Home from './components/Home';
import WritePost from './components/WritePost';
import Login from './components/Login';
import Register from './components/Register';
import ProtectedRoute from './components/ProtectedRoute';
import GuestRoute from './components/GuestRoute';

// main application for handling page navigation
const App = function App() {
  return (
    <>
      {/* display navbar on every page */}
      <Navbar />

      {/* display the correct page based on URL */}
      <Routes>
        <Route path="/" element={<Home />} />

        {/* prevent authenticated users from accessing login/registering */}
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

        {/* require authentication to write post */}
        <Route
          path="/write"
          element={
            <ProtectedRoute>
              <WritePost />
            </ProtectedRoute>
          }
        />
        {/* placeholder until singlepost is finished */}
        <Route path="/post/:postId" element={<Home />} />
      </Routes>
    </>
  );
};

export default App;
