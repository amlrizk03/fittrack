import { enUzunSeri, toplamHesapla } from '../utils/calculations';
export const BADGES = [{
  id: 'first_activity',
  name: 'İlk Adım',
  description: 'İlk aktiviteni kaydet.',
  icon: 'footsteps-outline',
  target: 1
}, {
  id: 'daily_goal',
  name: 'Hedef Avcısı',
  description: 'Bir günün adım hedefine ulaş.',
  icon: 'flag-outline',
  target: 1
}, {
  id: 'distance_5km',
  name: 'Kaşif',
  description: 'Toplam 5 km mesafeye ulaş.',
  icon: 'map-outline',
  target: 5
}, {
  id: 'streak_3',
  name: 'İstikrar',
  description: '3 gün üst üste aktivite kaydet.',
  icon: 'calendar-outline',
  target: 3
}, {
  id: 'streak_7',
  name: 'Aktif Hafta',
  description: '7 gün üst üste aktivite kaydet.',
  icon: 'flame-outline',
  target: 7
}, {
  id: 'marathon',
  name: 'Maraton Yolcusu',
  description: 'Toplam 42,195 km mesafeye ulaş.',
  icon: 'trophy-outline',
  target: 42.195
}];
export function rozetIlerleme(activities) {
  const days = {};
  // The first saved goal for a date remains the reference, even after profile changes.
  [...activities].sort((a, b) => (a.startedAt || 0) - (b.startedAt || 0)).forEach(a => {
    days[a.date] ||= {
      steps: 0,
      goal: a.goalAtSave || 8000
    };
    days[a.date].steps += a.steps || 0;
  });
  const goal = Math.max(0, ...Object.values(days).map(d => d.steps / d.goal));
  const distance = toplamHesapla(activities).distance,
    streak = enUzunSeri(activities);
  return {
    first_activity: activities.length,
    daily_goal: goal,
    distance_5km: distance,
    streak_3: streak,
    streak_7: streak,
    marathon: distance
  };
}
export const kazanilabilirRozetler = activities => {
  const progress = rozetIlerleme(activities);
  return BADGES.filter(b => progress[b.id] >= b.target);
};
