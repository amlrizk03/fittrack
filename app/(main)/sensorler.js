import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Accelerometer, Gyroscope } from 'expo-sensors';
import { Buton, Header, IconButton, Kart, Notice, Row, Sayfa, Yazi } from '../../components/UI';
import { SensorChart } from '../../components/Charts';
import { COLORS as C } from '../../constants/theme';
export default function Sensorler() {
  const router = useRouter(),
    [running, setRunning] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [acc, setAcc] = useState([]),
    [gyro, setGyro] = useState([]),
    subs = useRef([]),
    generation = useRef(0);
  const stop = useCallback(() => {
    generation.current++;
    subs.current.forEach(s => s.remove());
    subs.current = [];
    setRunning(false);
    setBusy(false);
  }, []);
  useFocusEffect(useCallback(() => () => stop(), [stop]));
  useEffect(() => {
    const sub = AppState.addEventListener('change', s => {
      if (s !== 'active') stop();
    });
    return () => sub.remove();
  }, [stop]);
  async function start() {
    if (busy || running) return;
    setBusy(true);
    setError('');
    const gen = ++generation.current;
    try {
      const available = await Promise.all([Accelerometer.isAvailableAsync(), Gyroscope.isAvailableAsync()]);
      if (!available.some(Boolean)) throw new Error('Bu cihazda ivmeölçer veya jiroskop kullanılamıyor. Fiziksel cihazda tekrar dene.');
      if (available[0] && !(await Accelerometer.requestPermissionsAsync()).granted) throw new Error('Hareket sensörü izni gerekli. Cihaz ayarlarından izin verebilirsin.');
      if (gen !== generation.current) return;
      setAcc([]);
      setGyro([]);
      [Accelerometer, Gyroscope].forEach((sensor, i) => {
        if (!available[i]) return;
        sensor.setUpdateInterval(150);
        subs.current.push(sensor.addListener(value => {
          if (gen !== generation.current) return;
          (i === 0 ? setAcc : setGyro)(old => [...old.slice(-49), value]);
        }));
      });
      setRunning(true);
      if (!available.every(Boolean)) setError('Sensörlerden biri kullanılamıyor; kullanılabilir sensör gösteriliyor.');
    } catch (e) {
      stop();
      setError(e.message);
    } finally {
      if (gen === generation.current) setBusy(false);
    }
  }
  const a = acc[acc.length - 1],
    g = gyro[gyro.length - 1];
  return <Sayfa><Header title="Hareketin görünür hali" subtitle="Telefonunun sensörlerinden canlı ölçümler." right={<IconButton name="arrow-back-outline" label="Ana sayfaya dön" onPress={() => router.replace('/dashboard')} />} /><Notice>{running ? 'Canlı ölçüm açık · yaklaşık 7 örnek/saniye' : 'Sensörler kapalı. Veriler cihazda görüntülenir, buluta gönderilmez.'}</Notice>{!!error && <Notice error>{error}</Notice>}
    {[['İvmeölçer', 'g', acc, a], ['Jiroskop', 'rad/s', gyro, g]].map(([title, unit, values, last]) => <Kart key={title}><Row><Yazi bold style={{
          fontSize: 19
        }}>{title}</Yazi><Yazi style={{
          fontSize: 12,
          color: C.muted
        }}>{unit}</Yazi></Row><Row>{['x', 'y', 'z'].map(axis => <Yazi key={axis} style={{
          fontSize: 13
        }}>{axis.toUpperCase()} {last ? last[axis].toFixed(3) : '—'}</Yazi>)}</Row><SensorChart samples={values} />{unit === 'g' && <Yazi style={{
        fontSize: 13
      }}>Toplam ivme: {last ? Math.hypot(last.x, last.y, last.z).toFixed(3) : '—'} g (yerçekimi dahil)</Yazi>}</Kart>)}
    <Buton baslik={running ? 'Sensörleri durdur' : 'Sensörleri başlat'} icon={running ? 'stop-outline' : 'pulse-outline'} busy={busy} onPress={running ? stop : start} /><Yazi style={{
      fontSize: 12,
      color: C.muted
    }}>Ekrandan ayrılınca veya uygulama arka plana geçince sensörler kapanır. Grafikler son 50 örneği gösterir.</Yazi></Sayfa>;
}
