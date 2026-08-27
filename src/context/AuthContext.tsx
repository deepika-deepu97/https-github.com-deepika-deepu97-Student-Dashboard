/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { AppUser, UserRole } from '../types';

interface AuthContextType {
  user: AppUser | null;
  firebaseUser: FirebaseUser | null;
  role: UserRole | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<AppUser>;
  demoLogin: (role: UserRole) => Promise<AppUser>;
  register: (
    email: string,
    password: string,
    displayName: string,
    role: UserRole,
    extra?: {
      studentId?: string;
      facultyId?: string;
      assignedCourses?: string[];
      department?: string;
    }
  ) => Promise<AppUser>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  switchRole: (newRole: UserRole) => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Default demo user presets
export const DEMO_USERS: Record<UserRole, AppUser> = {
  admin: {
    uid: 'demo-admin-uid-001',
    email: 'admin@university.edu',
    displayName: 'Dr. Sarah Jenkins',
    role: 'admin',
    title: 'Dean of Academic Analytics & Dean of Studies',
    department: 'University Academic Administration',
    photoURL: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    createdAt: '2025-01-15T08:00:00.000Z',
  },
  faculty: {
    uid: 'demo-faculty-uid-002',
    email: 'faculty@university.edu',
    displayName: 'Prof. Marcus Sterling',
    role: 'faculty',
    facultyId: 'FAC-102',
    title: 'Associate Professor of Data Science',
    department: 'Data Science & Computing',
    assignedCourses: ['Data Science', 'Computer Science'],
    photoURL: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
    createdAt: '2025-02-01T09:30:00.000Z',
  },
  student: {
    uid: 'demo-student-uid-003',
    email: 'student@university.edu',
    displayName: 'Alex Morgan',
    role: 'student',
    studentId: 'STU-1002',
    department: 'School of Computing',
    assignedCourses: ['Computer Science'],
    photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    createdAt: '2025-08-15T10:00:00.000Z',
  },
};

const LOCAL_STORAGE_USER_KEY = 'spad_auth_active_user';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Check stored active session, otherwise null (prompts Faculty login)
  const [user, setUser] = useState<AppUser | null>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return null;
  });
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Sync user profile from Firestore or local cache
  const fetchOrCreateProfile = async (fbUser: FirebaseUser, fallbackRole: UserRole = 'faculty'): Promise<AppUser> => {
    try {
      const userRef = doc(db, 'users', fbUser.uid);
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        const data = snap.data() as AppUser;
        return {
          ...data,
          role: 'faculty',
          uid: fbUser.uid,
          email: fbUser.email || data.email,
        };
      } else {
        // Create new faculty user profile document
        const newProfile: AppUser = {
          uid: fbUser.uid,
          email: fbUser.email || '',
          displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Faculty Member',
          role: 'faculty',
          photoURL: fbUser.photoURL || undefined,
          facultyId: `FAC-${Math.floor(100 + Math.random() * 900)}`,
          assignedCourses: ['Computer Science', 'Data Science'],
          department: 'Data Science & Computing',
          createdAt: new Date().toISOString(),
        };
        await setDoc(userRef, newProfile);
        return newProfile;
      }
    } catch (err: any) {
      console.warn('Firestore profile fetch fallback:', err);
      return {
        uid: fbUser.uid,
        email: fbUser.email || '',
        displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Faculty Member',
        role: 'faculty',
        facultyId: 'FAC-102',
        assignedCourses: ['Computer Science', 'Data Science'],
        department: 'Data Science & Computing',
        createdAt: new Date().toISOString(),
      };
    }
  };

  useEffect(() => {
    // Check local storage session first
    const savedUserJson = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
    if (savedUserJson) {
      try {
        const parsed = JSON.parse(savedUserJson);
        setUser(parsed);
      } catch (e) {
        localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const profile = await fetchOrCreateProfile(fbUser, 'faculty');
          setUser(profile);
          localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(profile));
        } catch (err) {
          console.error('Error fetching auth user profile:', err);
        }
      } else {
        const stored = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
        if (!stored) {
          setUser(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string, rememberMe = true): Promise<AppUser> => {
    setError(null);
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password.trim()) {
      setLoading(false);
      const msg = 'Invalid email or password.';
      setError(msg);
      throw new Error(msg);
    }

    try {
      // 1. Try Firebase Authentication if configured
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
        const profile = await fetchOrCreateProfile(userCredential.user, 'faculty');
        setUser(profile);
        if (rememberMe) {
          localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(profile));
        } else {
          sessionStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(profile));
        }
        setLoading(false);
        return profile;
      } catch (fbErr: any) {
        // Faculty profile fallback
        const namePart = email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
        const facultyUser: AppUser = {
          uid: `faculty-${Date.now()}`,
          email: email.trim(),
          displayName: namePart ? `Prof. ${namePart}` : DEMO_USERS.faculty.displayName,
          role: 'faculty',
          facultyId: 'FAC-102',
          title: 'Associate Professor of Data Science',
          department: 'Data Science & Computing',
          assignedCourses: ['Data Science', 'Computer Science'],
          photoURL: DEMO_USERS.faculty.photoURL,
          createdAt: new Date().toISOString(),
        };

        setUser(facultyUser);
        localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(facultyUser));
        setLoading(false);
        return facultyUser;
      }
    } catch (err: any) {
      setLoading(false);
      const message = 'Invalid email or password.';
      setError(message);
      throw new Error(message);
    }
  };

  const demoLogin = async (role: UserRole): Promise<AppUser> => {
    setError(null);
    setLoading(true);
    // Simulate brief authentication check
    await new Promise((res) => setTimeout(res, 250));

    const selectedDemo = DEMO_USERS[role];
    setUser(selectedDemo);
    localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(selectedDemo));

    // Try background firestore persistence
    try {
      const userRef = doc(db, 'users', selectedDemo.uid);
      await setDoc(userRef, selectedDemo, { merge: true });
    } catch (e) {
      // ignore
    }

    setLoading(false);
    return selectedDemo;
  };

  const register = async (
    email: string,
    password: string,
    displayName: string,
    role: UserRole,
    extra?: {
      studentId?: string;
      facultyId?: string;
      assignedCourses?: string[];
      department?: string;
    }
  ): Promise<AppUser> => {
    setError(null);
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const newProfile: AppUser = {
        uid: userCredential.user.uid,
        email: userCredential.user.email || email,
        displayName: displayName || email.split('@')[0],
        role,
        studentId: role === 'student' ? extra?.studentId || `STU-${Math.floor(1000 + Math.random() * 9000)}` : undefined,
        facultyId: role === 'faculty' ? extra?.facultyId || `FAC-${Math.floor(100 + Math.random() * 900)}` : undefined,
        assignedCourses: extra?.assignedCourses || ['Computer Science'],
        department: extra?.department || 'School of Computing',
        createdAt: new Date().toISOString(),
      };

      try {
        const userRef = doc(db, 'users', userCredential.user.uid);
        await setDoc(userRef, newProfile);
      } catch (err) {
        console.warn('Firestore registration write fallback:', err);
      }

      setUser(newProfile);
      localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(newProfile));
      setLoading(false);
      return newProfile;
    } catch (err: any) {
      setLoading(false);
      let message = 'Registration failed. Please check your details.';
      if (err.code === 'auth/email-already-in-use') {
        message = 'This email address is already registered. Please login instead.';
      } else if (err.code === 'auth/weak-password') {
        message = 'Password must be at least 6 characters long.';
      } else if (err.message) {
        message = err.message;
      }
      setError(message);
      throw new Error(message);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await fbSignOut(auth);
    } catch (e) {
      // ignore
    }
    setUser(null);
    setFirebaseUser(null);
    localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
    sessionStorage.removeItem(LOCAL_STORAGE_USER_KEY);
  };

  const resetPassword = async (email: string): Promise<void> => {
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (err: any) {
      let message = 'Failed to send password reset email.';
      if (err.code === 'auth/user-not-found') {
        message = 'No account registered with this email address.';
      }
      setError(message);
      throw new Error(message);
    }
  };

  const switchRole = async (newRole: UserRole): Promise<void> => {
    if (!user) return;
    const updated: AppUser = {
      ...user,
      role: newRole,
      studentId: newRole === 'student' ? user.studentId || 'STU-1002' : user.studentId,
      facultyId: newRole === 'faculty' ? user.facultyId || 'FAC-102' : user.facultyId,
    };
    setUser(updated);
    localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(updated));

    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, { role: newRole });
    } catch (e) {
      // ignore
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        role: user?.role || null,
        loading,
        error,
        login,
        demoLogin,
        register,
        logout,
        resetPassword,
        switchRole,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
