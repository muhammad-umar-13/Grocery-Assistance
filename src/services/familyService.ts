import { 
  collection, query, where, getDocs, addDoc, 
  serverTimestamp, doc, getDoc, setDoc, updateDoc 
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Family } from '../types';

export const familyService = {
  async createFamily(userId: string, familyName: string) {
    const familyCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const familyRef = await addDoc(collection(db, 'families'), {
      name: familyName,
      familyCode,
      ownerId: userId,
      createdAt: serverTimestamp()
    });
    return { id: familyRef.id, familyCode };
  },

  async findFamilyByCode(code: string) {
    const q = query(collection(db, 'families'), where('familyCode', '==', code.toUpperCase()));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Family;
  },

  async resetFamilyCode(familyId: string) {
    const newCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    await updateDoc(doc(db, 'families', familyId), { familyCode: newCode });
    return newCode;
  }
};
