import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  onAuthStateChanged,
} from "firebase/auth";

import {
  auth,
} from "../firebase/firebase";


const AuthContext =
  createContext(null);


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


export function useAuth() {
  const context =
    useContext(
      AuthContext
    );


  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }


  return context;
}


export default AuthContext;