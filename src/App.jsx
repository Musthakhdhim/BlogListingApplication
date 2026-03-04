import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from './context/AuthContext';
import DashboardLayout from './Layout/DashboardLayout';
import Content from './components/Content';
import MyBlogs from './components/MyBlogs';
import BlogDetails from './pages/BlogDetails';

function App() {
  const { firebaseUser, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <div className="app">
        <main className="main">
          <Routes>

            <Route
              path="/login"
              element={firebaseUser ? <Navigate to="/dashboard" /> : <Login />}
            />

            <Route
              path="/signup"
              element={firebaseUser ? <Navigate to="/login" /> : <Signup />}
            />

            <Route
              path="/dashboard"
              element={firebaseUser ? <DashboardLayout /> : <Navigate to="/login" />}
            >
              <Route index element={<Content />} />
              <Route path="myblogs" element={<MyBlogs />} />
              <Route path="blog/:id" element={<BlogDetails />} />
            </Route>

            <Route
              path="/"
              element={<Navigate to={firebaseUser ? "/dashboard" : "/login"} />}
            />

          </Routes>
        </main>

        <ToastContainer position="top-right" autoClose={5000} />
      </div>
    </BrowserRouter>
  );
}

export default App;