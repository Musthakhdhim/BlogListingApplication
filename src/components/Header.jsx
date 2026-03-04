import React from "react";
import { Link, NavLink } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const Header = () => {

    const { firebaseUser, profile } = useAuth()

    const handleLogout = async () => {
        try {
            await signOut(auth);
            toast.success("Logged out successfully");
        } catch (error) {
            toast.error(error.message);
        }
    };

    return (
        <div className="navbar">

            <img src="" alt="" />

            <ul className="nav-links">
                <NavLink to="/dashboard">
                    <li>Home</li>
                </NavLink>

                <NavLink to="/dashboard/myblogs">
                    <li>My Blogs</li>
                </NavLink>

            </ul>


            <div className="nav-right">
                <p>Welcome, {profile?.username}</p>
                <button onClick={handleLogout}>logout</button>
            </div>


        </div>
    );
};

export default Header;