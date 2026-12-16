import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';
import { aktiviteleriDinle, profiliDinle, rozetleriDinle, rozetKaydet, DEFAULT_PROFILE } from '../services/firestoreService';
import { kazanilabilirRozetler } from '../constants/badges';
import { anlikBildirim } from '../services/notificationService';
import { yerelTarih, toplamHesapla } from '../utils/calculations';
const Context = createContext(null);
export function FitTrackProvider({
  children
}) {
  const {
    user
  } = useAuth();
  const [activities, setActivities] = useState([]),
    [profile, setProfile] = useState(DEFAULT_PROFILE),
    [badges, setBadges] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(''),
    [retry, setRetry] = useState(0),
    [celebrations, setCelebrations] = useState([]);
  const pending = useRef(new Set());
  const alive = useRef(true),
    goalPending = useRef(false);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    setActivities([]);
    setBadges([]);
    setProfile(DEFAULT_PROFILE);
    setError('');
    setLoading(true);
    pending.current.clear();
    if (!user) {
      setLoading(false);
      return;
    }
    let remaining = 3;
    const ready = () => {
      remaining--;
      if (remaining <= 0) setLoading(false);
    };
    const fail = () => {
      setError('Veriler alınamadı. İnternet bağlantısını ve Firestore kurallarını kontrol edin.');
      setLoading(false);
    };
    const once = setter => {
      let first = true;
      return value => {
        setter(value);
        if (first) {
          first = false;
          ready();
        }
      };
    };
    const unsub = [aktiviteleriDinle(user.uid, once(setActivities), fail), profiliDinle(user.uid, once(setProfile), fail), rozetleriDinle(user.uid, once(setBadges), fail)];
    return () => unsub.forEach(f => f());
  }, [user?.uid, retry]);
  useEffect(() => {
    if (!user || loading || error) return;
    for (const badge of kazanilabilirRozetler(activities)) {
      if (badges.some(b => b.id === badge.id) || pending.current.has(badge.id)) continue;
      pending.current.add(badge.id);
      rozetKaydet(user.uid, badge).then(async fresh => {
        if (!fresh || !alive.current) return;
        setCelebrations(old => [...old, badge]);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        await anlikBildirim('Yeni bir rozet!', badge.name + ' başarılarına eklendi.').catch(() => {});
      }).catch(() => {
        pending.current.delete(badge.id);
        if (alive.current) setError('Rozet kaydedilemedi. Yeniden dene düğmesiyle senkronize edebilirsin.');
      });
    }
  }, [activities, badges, loading, error, user?.uid]);
  useEffect(() => {
    if (!user || loading || error || goalPending.current) return;
    const today = yerelTarih();
    if (toplamHesapla(activities.filter(a => a.date === today)).steps < profile.dailyGoal) return;
    goalPending.current = true;
    const key = `fittrack:goal:${user.uid}:${today}`;
    (async () => {
      if ((await AsyncStorage.getItem(key)) || !alive.current) return;
      if (await anlikBildirim('Hedef tamamlandı!', 'Bugünkü adım hedefine ulaştın.')) await AsyncStorage.setItem(key, '1');
    })().catch(() => {}).finally(() => {
      goalPending.current = false;
    });
  }, [activities, profile.dailyGoal, loading, error, user?.uid]);
  const reload = useCallback(() => setRetry(n => n + 1), []);
  return <Context.Provider value={{
    activities,
    profile,
    badges,
    loading,
    error,
    reload,
    celebration: celebrations[0],
    dismissCelebration: () => setCelebrations(old => old.slice(1))
  }}>{children}</Context.Provider>;
}
export const useFitTrack = () => useContext(Context);
