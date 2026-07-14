import { useState, useEffect } from 'react';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { AppUser, Family } from '../types';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { familyService } from '../services/familyService';

export function useAuth() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [family, setFamily] = useState<Family | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUid = localStorage.getItem('grocery_uid');
    const cachedUser = localStorage.getItem('grocery_user_cache');
    
    // Fast path: Load from cache immediately
    if (cachedUser) {
      try {
        const parsed = JSON.parse(cachedUser);
        setUser(parsed);
        setLoading(false); // Render immediately
      } catch (e) {
        console.warn("Cache parse failed");
      }
    }

    if (!storedUid) {
      setLoading(false);
      return;
    }

    let familyUnsubscribe: (() => void) | null = null;

    // Listen to user document
    const userUnsubscribe = onSnapshot(doc(db, 'users', storedUid), (userSnap) => {
      if (userSnap.exists()) {
        const userData = userSnap.data() as AppUser;
        setUser(userData);
        localStorage.setItem('grocery_user_cache', JSON.stringify(userData));

        if (userData.familyId) {
          // Listen to family document - only if it changed
          if (familyUnsubscribe) familyUnsubscribe();
          familyUnsubscribe = onSnapshot(doc(db, 'families', userData.familyId), (famSnap) => {
            if (famSnap.exists()) {
              setFamily({ id: famSnap.id, ...famSnap.data() } as Family);
            }
          });
        } else {
          if (familyUnsubscribe) familyUnsubscribe();
          setFamily(null);
        }
      }
      setLoading(false);
    }, (error) => {
      console.error("Auth listen error:", error);
      setLoading(false);
    });

    return () => {
      userUnsubscribe();
      if (familyUnsubscribe) familyUnsubscribe();
    };
  }, []);

  const loginAnonymously = async (name: string) => {
    const newUid = 'user_' + Math.random().toString(36).substring(2, 15);
    localStorage.setItem('grocery_uid', newUid);
    
    const newUser: AppUser = {
      uid: newUid,
      displayName: name,
      familyId: null,
      role: null,
      joinedAt: serverTimestamp()
    };
    await setDoc(doc(db, 'users', newUid), newUser);
    setUser(newUser);
  };

  const joinFamily = async (familyId: string, role: 'owner' | 'member' = 'member') => {
    if (!user) return;
    const updatedUser = { ...user, familyId, role };
    await setDoc(doc(db, 'users', user.uid), updatedUser, { merge: true });
    setUser(updatedUser);
    
    // Refresh family info
    const famDoc = await getDoc(doc(db, 'families', familyId));
    if (famDoc.exists()) {
      setFamily({ id: famDoc.id, ...famDoc.data() } as Family);
    }
  };

  const joinFamilyByCode = async (code: string) => {
    const family = await familyService.findFamilyByCode(code);
    if (!family) throw new Error("Invalid family code");
    await joinFamily(family.id);
  };

  const updateFamilySettings = async (settings: { systemPrompt?: string; geminiApiKey?: string }) => {
    if (!user?.familyId) return;
    const familyRef = doc(db, 'families', user.familyId);
    await updateDoc(familyRef, { settings });
  };

  const resetFamilyCode = async () => {
    if (!user?.familyId) return;
    return await familyService.resetFamilyCode(user.familyId);
  };

  return { 
    user, 
    family, 
    loading, 
    loginAnonymously, 
    joinFamily, 
    joinFamilyByCode,
    updateFamilySettings,
    resetFamilyCode
  };
}
