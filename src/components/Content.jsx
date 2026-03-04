import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import {collection,addDoc,serverTimestamp,onSnapshot,query,orderBy} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { Link } from "react-router-dom";

const Content = () => {
  const { firebaseUser, profile } = useAuth();

  const [showForm, setShowForm] = useState(false);
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [blogs, setBlogs] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const trimmedTitle = title.trim();
    const trimmedText = text.trim();

    if (!trimmedTitle) {
      setError("Title is required");
      return false;
    }

    if (trimmedTitle.length < 5) {
      setError("Title must be at least 5 characters");
      return false;
    }

    if (trimmedTitle.length > 80) {
      setError("Title cannot exceed 80 characters");
      return false;
    }

    if (!trimmedText) {
      setError("Blog content is required");
      return false;
    }

    if (trimmedText.length < 20) {
      setError("Blog must contain at least 20 characters");
      return false;
    }

    setError("");
    return true;
  };

  const handlePost = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      await addDoc(collection(db, "blogs"), {
        title: title.trim(),
        text: text.trim(),
        userId: firebaseUser.uid,
        username: profile.username,
        createdAt: serverTimestamp(),
      });

      setText("");
      setTitle("");
      setShowForm(false);
    } catch (error) {
      setError("Failed to create blog");
      console.log(error);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (!firebaseUser) return;

    const q = query(collection(db, "blogs"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allBlogs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      const otherBlogs = allBlogs.filter(
        (blog) => blog.userId !== firebaseUser.uid
      );

      setBlogs(otherBlogs);
    });

    return unsubscribe;
  }, [firebaseUser]);

  return (
    <div className="content">
      <button className="create-btn" onClick={() => setShowForm(!showForm)}>
        + Create Blog
      </button>

      {showForm && (
        <div className="blog-form">
          {error && <p style={{ color: "red" }}>{error}</p>}

          <input
            type="text"
            placeholder="Blog title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write blog..."
          />

          <button onClick={handlePost} disabled={loading}>
            {loading ? "Posting..." : "Post"}
          </button>
        </div>
      )}

      <div className="blog-list">
        {blogs.length === 0 ? (
          <p>No blogs yet</p>
        ) : (
          blogs.map((blog) => (
            <div key={blog.id} className="blog-card">
              <div className="blog-author">by {blog.username}</div>
              <h3>{blog.title}</h3>

              <p>
                {blog.text?.length > 140
                  ? blog.text.substring(0, 140) + "..."
                  : blog.text}
              </p>

              <Link to={`/dashboard/blog/${blog.id}`} className="read-more">
                Read more →
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Content;