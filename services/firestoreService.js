import { collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot, query, orderBy, runTransaction, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { aktiviteDogrula, hizHesapla, kaloriHesapla } from '../utils/calculations';
export const DEFAULT_PROFILE = {
  name: '',
  dailyGoal: 8000,
  reminderEnabled: false,
  reminderHour: 18,
  reminderMinute: 0
};
const base = uid => {
  if (!db || !uid) throw new Error('Firebase bağlantısı ve oturum gerekli.');
  return doc(db, 'users', uid);
};
const activities = uid => collection(base(uid), 'activities');
const documents = snap => snap.docs.map(d => ({
  ...d.data(),
  id: d.id
}));
export const aktiviteleriDinle = (uid, ok, fail) => onSnapshot(query(activities(uid), orderBy('createdAt', 'desc')), s => ok(documents(s)), fail);
export const profiliDinle = (uid, ok, fail) => onSnapshot(base(uid), s => ok({
  ...DEFAULT_PROFILE,
  ...s.data()
}), fail);
export const rozetleriDinle = (uid, ok, fail) => onSnapshot(collection(base(uid), 'achievements'), s => ok(documents(s)), fail);
export const profilKaydet = (uid, data) => setDoc(base(uid), data, {
  merge: true
});
export const yeniAktiviteId = uid => doc(activities(uid)).id;
export function aktiviteVerisi(activity) {
  aktiviteDogrula(activity);
  const {
    type,
    steps,
    duration,
    distance,
    date,
    goalAtSave,
    route = [],
    stepSource = 'manual',
    distanceSource = 'manual',
    startedAt = Date.now(),
    note = ''
  } = activity;
  return {
    type,
    steps,
    duration,
    distance,
    date,
    goalAtSave: goalAtSave || 8000,
    route: route.slice(0, 3000),
    stepSource,
    distanceSource,
    startedAt,
    note: note.slice(0, 300),
    calories: kaloriHesapla(type, duration),
    speed: hizHesapla(distance, duration)
  };
}
// The form keeps one document ID across retries, preventing duplicate activities.
export const aktiviteEkle = (uid, id, a) => setDoc(doc(activities(uid), id), {
  ...aktiviteVerisi(a),
  createdAt: serverTimestamp()
});
export const aktiviteGuncelle = (uid, id, a) => updateDoc(doc(activities(uid), id), {
  ...aktiviteVerisi(a),
  updatedAt: serverTimestamp()
});
export const aktiviteSil = (uid, id) => deleteDoc(doc(activities(uid), id));
export async function rozetKaydet(uid, badge) {
  const ref = doc(base(uid), 'achievements', badge.id);
  return runTransaction(db, async tx => {
    if ((await tx.get(ref)).exists()) return false;
    tx.set(ref, {
      name: badge.name,
      earnedAt: serverTimestamp()
    });
    return true;
  });
}
