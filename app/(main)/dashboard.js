import FitnessArt from '../../components/FitnessArt';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Buton, Header, IconButton, Kart, Metric, Grid, Row, Sayfa, Yazi } from '../../components/UI';
import HedefGostergesi from '../../components/HedefGostergesi';
import ActivityForm from '../../components/ActivityForm';
import DataState from '../../components/DataState';
import { useFitTrack } from '../../hooks/useFitTrack';
import { useAuth } from '../../context/AuthContext';
import { COLORS as C } from '../../constants/theme';
import { toplamHesapla, yerelTarih } from '../../utils/calculations';
export default function Dashboard() {
  const router = useRouter(),
    {
      user
    } = useAuth(),
    {
      activities,
      profile,
      badges,
      loading,
      error
    } = useFitTrack(),
    [manual, setManual] = useState(false);
  const total = toplamHesapla(activities.filter(a => a.date === yerelTarih()));
  return <Sayfa><Header title={`Merhaba, ${(profile.name || user.displayName || 'yol arkadaşı').split(' ')[0]}`} subtitle={new Date().toLocaleDateString('tr-TR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    })} right={<Row><IconButton name="pulse-outline" label="Sensörleri aç" onPress={() => router.push('/sensorler')} /><IconButton name="stats-chart-outline" label="İstatistikleri aç" onPress={() => router.push('/istatistik')} /></Row>} /><Kart style={{padding: 12, backgroundColor: C.sand}}><FitnessArt scene="banner" /><Yazi bold style={{color: C.primary, paddingHorizontal: 8}}>Bugün kendine hareket alanı aç.</Yazi></Kart><DataState />
    {!loading && !error && <><Kart><Row><Yazi bold>Bir adım daha iyi</Yazi><Yazi style={{
            fontSize: 11,
            color: C.accent
          }}>GÜNLÜK HEDEF</Yazi></Row><HedefGostergesi steps={total.steps} goal={profile.dailyGoal} /><Yazi style={{
          textAlign: 'center',
          color: C.muted,
          fontSize: 13
        }}>{total.steps >= profile.dailyGoal ? 'Hedef tamamlandı. Kendinle gurur duy!' : 'Küçük adımlar birikir. Bugün kendine zaman ayır.'}</Yazi><Yazi style={{
          textAlign: 'center',
          fontSize: 11,
          color: C.muted
        }}>Yalnızca kaydedilen aktivitelerden hesaplanır.</Yazi></Kart>
    <Grid><Metric label="Bugünkü mesafe" value={total.distance.toFixed(2)} unit="km" icon="navigate-outline" color={C.sage} /><Metric label="Tahmini kalori" value={total.calories} unit="kcal" icon="flame-outline" color={C.peach} /><Metric label="Aktif süre" value={Math.floor(total.duration / 60)} unit="dk" icon="time-outline" color={C.sky} /><Metric label="Kazanılan rozet" value={badges.length} unit="/ 6" icon="ribbon-outline" color={C.sand} /></Grid></>}
    <Buton baslik="Yeni aktivite" icon="add-outline" onPress={() => router.push('/aktivite')} /><Buton secondary baslik="Adımlarımı elle kaydet" icon="create-outline" onPress={() => setManual(true)} /><Kart style={{
      backgroundColor: C.lavender
    }}><Yazi bold>Hız değil, devamlılık.</Yazi><Yazi style={{
        fontSize: 13,
        color: C.muted
      }}>Kısa bir yürüyüş de başlangıçtır. Bugünkü hareketini kaydet, kendi ritmini keşfet.</Yazi></Kart>{manual && <ActivityForm onClose={() => setManual(false)} />}</Sayfa>;
}
