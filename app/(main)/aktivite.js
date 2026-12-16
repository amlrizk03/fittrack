import FitnessArt from '../../components/FitnessArt';
import { useState } from 'react';
import { Alert } from 'react-native';
import { useWorkout } from '../../hooks/useWorkout';
import { useFitTrack } from '../../hooks/useFitTrack';
import { Buton, Chips, Grid, Header, Kart, Metric, Notice, Sayfa, Yazi } from '../../components/UI';
import RotaHaritasi from '../../components/RotaHaritasi';
import ActivityForm from '../../components/ActivityForm';
import { COLORS as C, TYPES } from '../../constants/theme';
import { hizHesapla, sureFormatla } from '../../utils/calculations';
export default function Aktivite() {
  const workout = useWorkout(),
    {
      profile
    } = useFitTrack(),
    [type, setType] = useState('Yürüyüş'),
    [form, setForm] = useState(null);
  const active = workout.status !== 'ready';
  function saveForm() {
    setForm({
      tracked: true,
      type,
      steps: workout.steps,
      duration: workout.seconds,
      distance: workout.distance,
      route: workout.route,
      date: workout.date,
      startedAt: workout.startedAt,
      hasGPS: workout.hasGPS,
      hasStepSensor: workout.hasStepSensor,
      goalAtSave: profile.dailyGoal,
      stepSource: workout.hasStepSensor ? 'pedometer' : 'manual',
      distanceSource: workout.hasGPS ? 'gps' : 'manual'
    });
  }
  return <Sayfa><Header title="Kendi ritminde" subtitle="Bir tür seç. Derin bir nefes al. Başla." /><Chips items={TYPES} value={type} onChange={setType} disabled={active} /><FitnessArt activity={type} /><Kart style={{
      alignItems: 'center',
      paddingVertical: 27
    }}><Yazi bold style={{
        fontSize: 11,
        letterSpacing: 2,
        color: C.accent
      }}>{{
          ready: 'BAŞLAMAYA HAZIR',
          starting: 'HAZIRLANIYOR',
          running: 'HAREKET HALİNDE',
          paused: 'MOLA ZAMANI',
          finished: 'TAMAMLANDI'
        }[workout.status]}</Yazi><Yazi bold style={{
        fontSize: 44,
        lineHeight: 65,
        fontVariant: ['tabular-nums']
      }}>{sureFormatla(workout.seconds)}</Yazi><Yazi style={{
        color: C.muted
      }}>{workout.steps.toLocaleString('tr-TR')} adım</Yazi></Kart>
    {!!workout.message && <Notice>{workout.message}</Notice>}<RotaHaritasi route={workout.route} /><Grid><Metric label="GPS mesafesi" value={workout.distance.toFixed(2)} unit="km" icon="navigate-outline" color={C.blue} /><Metric label="Ortalama hız" value={hizHesapla(workout.distance, workout.seconds).toFixed(1)} unit="km/sa" icon="speedometer-outline" color={C.peach} /></Grid>
    {workout.status === 'ready' && <Buton baslik="Aktiviteyi başlat" icon="play-outline" onPress={() => workout.start(type)} />}
    {workout.status === 'starting' && <Buton secondary baslik="Başlatmayı iptal et" onPress={workout.pause} />}
    {workout.status === 'running' && <Buton baslik="Duraklat" icon="pause-outline" onPress={workout.pause} />}
    {workout.status === 'paused' && <Buton baslik="Devam et" icon="play-outline" onPress={() => workout.start(type)} />}
    {['running', 'paused'].includes(workout.status) && <Buton secondary baslik="Aktiviteyi bitir" icon="stop-outline" onPress={workout.finish} />}
    {workout.status === 'finished' && <Buton baslik="Kontrol et ve kaydet" icon="checkmark-outline" disabled={workout.seconds < 1} onPress={saveForm} />}
    {active && <Buton secondary baslik="Aktiviteyi iptal et" onPress={() => Alert.alert('Aktivite silinsin mi?', 'Kaydedilmeyen ölçümler silinecek.', [{
      text: 'Vazgeç',
      style: 'cancel'
    }, {
      text: 'Sil',
      style: 'destructive',
      onPress: workout.reset
    }])} />}
    {!active && <Buton secondary baslik="Manuel aktivite ekle" icon="create-outline" onPress={() => setForm({
      type
    })} />}
    <Notice>Takip yalnızca uygulama ön plandayken sürer. Arka plana geçince otomatik duraklar; geri döndüğünde “Devam et” seç. Android Expo Go'da adım sensörü yerine manuel giriş kullanabilirsin.</Notice>
    {form && <ActivityForm initial={form} onClose={() => setForm(null)} onSaved={() => {
      if (form.tracked) workout.reset();
    }} />}</Sayfa>;
}
