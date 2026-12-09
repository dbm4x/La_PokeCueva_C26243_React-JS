import { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

export const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const signup = async (email, password, nombre = '') => {
    const credencial = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    if (nombre.trim()) {
      await updateProfile(credencial.user, { displayName: nombre.trim() });
    }

    await setDoc(doc(db, 'usuarios', credencial.user.uid), {
      email: credencial.user.email,
      nombre: nombre.trim() || '',
      rol: 'user',
      creadoEn: new Date().toISOString(),
    });

    return credencial;
  };

  const login = (email, password) =>
    signInWithEmailAndPassword(auth, email, password);

  const logout = () => signOut(auth);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const userDocRef = doc(db, 'usuarios', currentUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists() && userDocSnap.data().rol === 'admin') {
          setUser({ ...currentUser, rol: 'admin' });
        } else {
          setUser({ ...currentUser, rol: 'user' });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value = {
    user,
    loading,
    signup,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div className="text-center py-5">Cargando aplicación...</div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
};
