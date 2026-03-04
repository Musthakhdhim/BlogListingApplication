import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore'
import { db } from '../firebase/firebaseConfig'
import { Link } from 'react-router-dom'

const MyBlogs = () => {

    const { firebaseUser, profile } = useAuth()
    const [myBlogs, setMyBlogs] = useState([])

    useEffect(() => {
        if (!firebaseUser) return

        const q = query(collection(db, "blogs"), orderBy("createdAt", "desc"))
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const allBlogs = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data()
            }))

            const myBlogs = allBlogs.filter((blog) =>
                blog.userId === firebaseUser.uid
            )

            setMyBlogs(myBlogs)

        })

        return unsubscribe
    }, [firebaseUser])

    return (
        <div className='content'>
            <h3 style={{paddingBottom:"10px"}}>My Blogs</h3>

            <div className='blog-list'>
                {myBlogs.length === 0 ? (
                    <p>No blogs yer.</p>
                ) : (
                    myBlogs.map((blog) => (
                        <div key={blog.id} className='blog-card'>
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
    )
}

export default MyBlogs