import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useFitTrack } from '../../hooks/useFitTrack';
import { Chips, Empty, Grid, Header, IconButton, Kart, Metric, Sayfa, Yazi } from '../../components/UI';
import { Donut } from '../../components/Charts';
import DataState from '../../components/DataState';
import { COLORS as C } from '../../constants/theme';
import { sonGunler, toplamHesapla } from '../../utils/calculations';
export default function Istatistik() {
  const router = useRouter(),
    {
      activities,
      loading,
      error
    } = useFitTrack(),
    [period, setPeriod] = useState('Haftalık'),
    days = sonGunler({
      Günlük: 1,
      Haftalık: 7,
      Aylık: 30
    }[period]),
    selected = activities.filter(a => days.includes(a.date)),
    total = toplamHesapla(selected);
  return <Sayfa><Header title="Ritmini keşfet" subtitle="Kendini başkalarıyla değil, dününle karşılaştır." right={<IconButton name="arrow-back-outline" label="Ana sayfaya dön" onPress={() => router.replace('/dashboard')} />} /><Chips items={['Günlük', 'Haftalık', 'Aylık']} value={period} onChange={setPeriod} /><Yazi style={{
      fontSize: 12,
      color: C.muted
    }}>{days[0]} — {days[days.length - 1]} · {days.length} gün</Yazi><DataState />{!loading && !error && <><Grid><Metric label="Toplam mesafe" value={total.distance.toFixed(2)} unit="km" icon="navigate-outline" color={C.blue} /><Metric label="Aktif süre" value={Math.floor(total.duration / 60)} unit="dk" icon="time-outline" color={C.peach} /><Metric label="Tahmini kalori" value={total.calories} unit="kcal" icon="flame-outline" color={C.rose} /><Metric label="Toplam adım" value={total.steps.toLocaleString('tr-TR')} icon="footsteps-outline" /></Grid><Kart><Yazi bold>Aktivite dağılımı</Yazi><Yazi style={{
          fontSize: 12,
          color: C.muted
        }}>Seçilen dönemde kayıt sayısına göre</Yazi><Donut activities={selected} /></Kart>{!selected.length && <Empty title="Bu dönem henüz boş" body="Aktivitelerini kaydettikçe istatistiklerin burada oluşacak." />}</>}</Sayfa>;
}
