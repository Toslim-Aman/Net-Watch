import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase';

const REPORTS_COLLECTION = 'reports';

function normalizeTimestamp(ts) {
  if (!ts) return new Date();
  if (typeof ts?.toDate === 'function') return ts.toDate();
  if (ts instanceof Date) return ts;
  const parsed = new Date(ts);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export function subscribeToReports({ onData, onError }) {
  if (!isFirebaseConfigured || !db) {
    return () => {};
  }

  const reportsRef = collection(db, REPORTS_COLLECTION);
  const reportsQuery = query(reportsRef, orderBy('createdAt', 'desc'));

  const unsubscribe = onSnapshot(
    reportsQuery,
    (snapshot) => {
      const items = snapshot.docs.map((docSnap) => {
        const data = docSnap.data({ serverTimestamps: 'estimate' });
        return {
          id: docSnap.id,
          area: data.area || '',
          operator: data.operator || '',
          signalRating: Number(data.signalRating) || 0,
          internetRating: Number(data.internetRating) || 0,
          issueType: data.issueType || 'Other',
          comment: data.comment || '',
          createdAt: normalizeTimestamp(data.createdAt),
          isDemo: false,
        };
      });
      onData(items);
    },
    (error) => {
      onError(error);
    }
  );

  return unsubscribe;
}

export async function submitReportToFirestore({
  area,
  operator,
  signalRating,
  internetRating,
  issueType,
  comment,
}) {
  if (!isFirebaseConfigured || !db) {
    throw new Error(
      'Firebase Firestore is not configured yet. Add your Net Watch Firebase web app credentials to .env to save live community reports.'
    );
  }

  const payload = {
    area,
    operator,
    signalRating: Number(signalRating),
    internetRating: Number(internetRating),
    issueType,
    comment: (comment || '').trim(),
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, REPORTS_COLLECTION), payload);
  return docRef.id;
}
