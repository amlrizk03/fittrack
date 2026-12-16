export const yerelTarih = (date = new Date()) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
export function sureFormatla(seconds = 0) {
  const s = Math.max(0, Math.floor(seconds));
  return [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60].map(n => String(n).padStart(2, '0')).join(':');
}
export const sayiFormatla = n => Number(n || 0).toLocaleString('tr-TR');
export const adimMesafesi = steps => steps * 0.7 / 1000;
export const hizHesapla = (km, seconds) => seconds > 0 ? km / (seconds / 3600) : 0;
export const kaloriHesapla = (type, seconds) => Math.round(seconds / 60 * ({
  Yürüyüş: 4,
  Koşu: 9,
  Bisiklet: 6
}[type] || 4));
export function haversine(a, b) {
  const rad = x => x * Math.PI / 180;
  const h = Math.sin(rad(b.latitude - a.latitude) / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(rad(b.longitude - a.longitude) / 2) ** 2;
  return 6371000 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, h))));
}
export function kabulEdilenNokta(last, location, type) {
  const c = location.coords;
  if (!c || !Number.isFinite(c.latitude) || !Number.isFinite(c.longitude) || Math.abs(c.latitude) > 90 || Math.abs(c.longitude) > 180 || !Number.isFinite(c.accuracy) || c.accuracy < 0 || c.accuracy > 25 || !Number.isFinite(location.timestamp)) return null;
  const point = {
    latitude: c.latitude,
    longitude: c.longitude,
    timestamp: location.timestamp
  };
  if (!last) return {
    point,
    meters: 0
  };
  const dt = (point.timestamp - last.timestamp) / 1000;
  const meters = haversine(last, point);
  if (dt <= 0 || meters < 3 || meters / dt > ({
    Bisiklet: 25,
    Koşu: 12,
    Yürüyüş: 5
  }[type] || 5)) return null;
  return {
    point,
    meters
  };
}
export const toplamHesapla = activities => activities.reduce((sum, a) => ({
  steps: sum.steps + (a.steps || 0),
  duration: sum.duration + (a.duration || 0),
  distance: sum.distance + (a.distance || 0),
  calories: sum.calories + (a.calories || 0)
}), {
  steps: 0,
  duration: 0,
  distance: 0,
  calories: 0
});
export function sonGunler(count, now = new Date()) {
  return Array.from({
    length: count
  }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - count + 1 + i);
    return yerelTarih(d);
  });
}
export function enUzunSeri(activities) {
  const dates = [...new Set(activities.map(a => a.date))].filter(Boolean).sort();
  let longest = 0,
    current = 0,
    previous;
  for (const date of dates) {
    const next = previous ? new Date(previous + 'T12:00:00') : null;
    if (next) next.setDate(next.getDate() + 1);
    current = next && yerelTarih(next) === date ? current + 1 : 1;
    longest = Math.max(longest, current);
    previous = date;
  }
  return longest;
}
export function aktiviteDogrula(a) {
  if (!['Yürüyüş', 'Koşu', 'Bisiklet'].includes(a.type)) throw new Error('Geçerli bir aktivite türü seçin.');
  for (const [key, max] of [['steps', 200000], ['duration', 86400], ['distance', 1000]]) {
    if (!Number.isFinite(a[key]) || a[key] < 0 || a[key] > max) throw new Error('Adım, süre ve mesafe için geçerli pozitif değerler girin.');
  }
  if (a.duration < 1 || !Number.isInteger(a.duration) || !Number.isInteger(a.steps)) throw new Error('Süre sıfırdan büyük, süre ve adım tam sayı olmalı.');
  if (a.type === 'Bisiklet' && a.steps !== 0) throw new Error('Bisiklet aktivitelerinde adım sayılmaz.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.date) || yerelTarih(new Date(a.date + 'T12:00:00')) !== a.date || a.date > yerelTarih()) throw new Error('Bugün veya geçmişte geçerli bir tarih girin (YYYY-AA-GG).');
  return a;
}
