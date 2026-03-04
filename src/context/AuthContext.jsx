import { onAuthStateChanged } from "firebase/auth";
import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebase/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { toast } from "react-toastify";


const AuthContext=createContext()

export const AuthProvider=({children})=>{

    const [firebaseUser,setFirebaseuser]=useState(null)
    const [profile, setProfile]=useState(null)
    const [loading,setLoading]=useState(true)

    useEffect(()=>{
        const unsubscribe=onAuthStateChanged(auth,async (user)=>{
            setFirebaseuser(user)

            if(user){
                try {
                    const snap=await getDoc(doc(db, "users",user.uid))
                    console.log(snap);
                    console.log("hello:" +user.uid);
                    if(snap.exists()){

                        const userData=snap.data()
                        setProfile(userData)
                        
                        
                        console.log(userData.username);   
                        
                    }
                    else{
                        console.log("snap has nothing");
                        
                        setProfile(null)
                    }
                } catch (error) {
                    toast.error(error.message)
                    console.log(error+"123");
                                        
                }
            }
            else{
                setProfile(null)
            }

            setLoading(false)
        })

        return unsubscribe
    },[])

    const value={
        firebaseUser,
        profile,
        loading
    }

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    )
}

export const useAuth=()=>useContext(AuthContext)