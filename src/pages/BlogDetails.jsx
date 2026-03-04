import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, deleteDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const BlogDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { firebaseUser } = useAuth();

  const [blog, setBlog] = useState(null);

  const [editMode, setEditMode] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editText, setEditText] = useState("");

  useEffect(() => {
    const fetchBlog = async () => {
      const ref = doc(db, "blogs", id);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const data = { id: snap.id, ...snap.data() };
        setBlog(data);

        setEditTitle(data.title);
        setEditText(data.text);
      }
    };

    fetchBlog();
  }, [id]);

  if (!blog) return <p>Loading...</p>;

  const isOwner = firebaseUser?.uid === blog?.userId;

  const handleDelete = async () => {
    const confirmDelete = window.confirm("Delete this blog?");
    if (!confirmDelete) return;

    await deleteDoc(doc(db, "blogs", id));
    navigate("/dashboard/myblogs");
  };

  const handleUpdate = async () => {
    if (!editTitle.trim() || !editText.trim()) return;

    await updateDoc(doc(db, "blogs", id), {
      title: editTitle,
      text: editText,
    });

    setBlog((prev) => ({
      ...prev,
      title: editTitle,
      text: editText,
    }));

    setEditMode(false);
  };

  return (
    <div className="blog-detail">
      <div className="blog-detail-author">by {blog.username}</div>

      {editMode ? (
        <>
          <input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            style={{ width: "100%", padding: 10, marginBottom: 10 }}
          />

          <textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            style={{ width: "100%", padding: 10, minHeight: 150 }}
          />

          <div style={{ marginTop: 15 }}>
            <button onClick={handleUpdate}>Save</button>
            <button
              onClick={() => setEditMode(false)}
              style={{ marginLeft: 10 }}
            >
              Cancel
            </button>
          </div>
        </>
      ) : (
        <>
          <h1>{blog.title}</h1>

          <div className="blog-detail-date">
            {blog.createdAt?.toDate().toLocaleString()}
          </div>

          <p className="blog-detail-text">{blog.text}</p>
        </>
      )}

      {isOwner && !editMode && (
        <div style={{ marginTop: 20 }}>
          <button 
            style={{backgroundColor:"orange"}}
          className="crud-button" onClick={() => setEditMode(true)}>Edit</button>

          <button className="crud-button"
            onClick={handleDelete}
            style={{ marginLeft: 10, background: "red", color: "white" }}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
};

export default BlogDetail;