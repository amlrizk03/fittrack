import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Location from 'expo-location';
import { Pedometer } from 'expo-sensors';
import { kabulEdilenNokta, yerelTarih } from '../utils/calculations';
const fresh = () => ({
  status: 'ready',
  seconds: 0,
  steps: 0,
  distance: 0,
  route: [],
  date: yerelTarih(),
  startedAt: Date.now(),
  hasGPS: false,
  hasStepSensor: false,
  starting: false,
  message: ''
});
export function useWorkout() {
  const [state, setState] = useState(fresh);
  const data = useRef({
    ...fresh(),
    elapsed: 0,
    active: false,
    generation: 0,
    segment: 0,
    last: null
  });
  const resources = useRef({});
  const publish = () => {
    const t = data.current;
    setState({
      ...t,
      route: [...t.route]
    });
  };
  const cleanup = useCallback(() => {
    resources.current.gps?.remove();
    resources.current.steps?.remove();
    clearInterval(resources.current.timer);
    resources.current = {};
  }, []);
  const pause = useCallback(() => {
    const t = data.current;
    t.generation++;
    if (t.active) t.elapsed += Date.now() - t.startTime;
    t.active = false;
    t.starting = false;
    t.last = null;
    t.seconds = Math.floor(t.elapsed / 1000);
    if (t.status === 'running' || t.status === 'starting') t.status = 'paused';
    cleanup();
    publish();
  }, [cleanup]);
  const reset = useCallback(() => {
    pause();
    data.current = {
      ...fresh(),
      elapsed: 0,
      active: false,
      generation: data.current.generation + 1,
      segment: 0,
      last: null
    };
    publish();
  }, [pause]);
  async function start(type) {
    const t = data.current;
    if (t.active || t.starting || !['ready', 'paused'].includes(t.status)) return;
    if (t.status === 'ready') {
      t.date = yerelTarih();
      t.startedAt = Date.now();
    }
    const generation = ++t.generation;
    const cancelled = () => data.current !== t || t.generation !== generation;
    t.starting = true;
    t.status = 'starting';
    t.message = 'İzinler ve sensörler kontrol ediliyor…';
    publish();
    let gps = false,
      steps = false;
    try {
      gps = (await Location.requestForegroundPermissionsAsync()).granted && (await Location.hasServicesEnabledAsync());
    } catch {}
    if (cancelled()) return;
    if (type !== 'Bisiklet' && !(Platform.OS === 'android' && Constants.appOwnership === 'expo')) {
      try {
        steps = (await Pedometer.isAvailableAsync()) && (await Pedometer.requestPermissionsAsync()).granted;
      } catch {}
    }
    if (cancelled()) return;
    if (AppState.currentState === 'background') {
      pause();
      return;
    }
    t.segment++;
    t.last = null;
    t.active = true;
    t.startTime = Date.now();
    t.starting = false;
    t.status = 'running';
    t.message = gps ? 'GPS sinyali bekleniyor. Açık alanda hareket et.' : 'Konum kullanılamıyor. Süreyi takip edip mesafeyi kayıtta elle girebilirsin.';
    if (!steps && type !== 'Bisiklet') t.message += ' Adımlar kayıt ekranında elle girilebilir.';
    publish();
    resources.current.timer = setInterval(() => {
      t.seconds = Math.floor((t.elapsed + Date.now() - t.startTime) / 1000);
      publish();
    }, 1000);
    if (gps) try {
      const sub = await Location.watchPositionAsync({
        accuracy: Location.Accuracy.High,
        distanceInterval: 3,
        timeInterval: 2000
      }, location => {
        if (cancelled() || !t.active) return;
        const accepted = kabulEdilenNokta(t.last, location, type);
        if (!accepted) return;
        t.last = accepted.point;
        t.distance += accepted.meters / 1000;
        t.hasGPS = true;
        t.route.push({
          ...accepted.point,
          segment: t.segment
        });
        // Preserve every segment's endpoints while thinning its interior samples.
        if (t.route.length > 2500) t.route = t.route.filter((p, i, a) => i === 0 || i === a.length - 1 || a[i - 1].segment !== p.segment || a[i + 1].segment !== p.segment || i % 2 === 0);
        if (t.route.length > 3000) {
          t.message = 'Rota sınırına ulaşıldı. Aktiviteyi kaydedip yenisini başlat.';
          pause();
          return;
        }
        publish();
      });
      if (cancelled() || !t.active) sub.remove();else resources.current.gps = sub;
    } catch {
      if (!cancelled()) {
        t.message = 'GPS başlatılamadı. Mesafeyi kayıtta elle girebilirsin.';
        publish();
      }
    }
    if (cancelled() || !t.active) return;
    if (steps) try {
      const baseline = t.steps;
      resources.current.steps = Pedometer.watchStepCount(result => {
        if (cancelled() || !t.active) return;
        t.steps = baseline + result.steps;
        publish();
      });
      t.hasStepSensor = true;
      publish();
    } catch {
      t.message += ' Adım sensörü açılamadı; manuel giriş kullan.';
      publish();
    }
  }
  function finish() {
    pause();
    data.current.status = 'finished';
    publish();
  }
  useEffect(() => {
    const sub = AppState.addEventListener('change', s => {
      if (s === 'background') pause();
    });
    return () => sub.remove();
  }, [pause]);
  useEffect(() => () => {
    data.current.active = false;
    data.current.generation++;
    cleanup();
  }, [cleanup]);
  return {
    ...state,
    start,
    pause,
    finish,
    reset
  };
}
