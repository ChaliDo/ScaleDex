import {
  useEffect,
  useState,
} from "react";

import {
  onAuthStateChanged,
} from "firebase/auth";

import {
  auth,
} from "../firebase/firebase";

import AuthContext from "./AuthContext.js";


export function AuthProvider({
  children,
}) {
  const [
    user,
    setUser,
  ] = useState(null);

  const [
    authLoading,
    setAuthLoading,
  ] = useState(true);


  useEffect(() => {
    const unsubscribe =
      onAuthStateChanged(
        auth,

        (firebaseUser) => {
          setUser(
            firebaseUser
          );

          setAuthLoading(
            false
          );
        },

        (error) => {
          console.error(
            "Auth state error:",
            error
          );

          setUser(
            null
          );

          setAuthLoading(
            false
          );
        }
      );


    return () => {
      unsubscribe();
    };
  }, []);


  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
