import FitnessArt from '../../components/FitnessArt';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { useFitTrack } from '../../hooks/useFitTrack';
import { useAuth } from '../../context/AuthContext';
import { aktiviteSil } from '../../services/firestoreService';
import { Buton, Chips, Empty, Header, Icon, Kart, Notice, Row, Sayfa, Sheet, Yazi } from '../../components/UI';
import { WeekChart } from '../../components/Charts';
import ActivityForm from '../../components/ActivityForm';
import RotaHaritasi from '../../components/RotaHaritasi';
import DataState from '../../components/DataState';
import { COLORS as C, TYPES, TYPE_ICONS } from '../../constants/theme';
import { sureFormatla } from '../../utils/calculations';
export default function Gecmis() {
  const router = useRouter();
  const {
      activities,
      loading,
      error
    } = useFitTrack(),
    {
      user
    } = useAuth();
  const [filter, setFilter] = useState('Tümü'),
    [detail, setDetail] = useState(null),
    [editing, setEditing] = useState(null),
    [deleting, setDeleting] = useState(false),
    [failure, setFailure] = useState(''),
    [limit, setLimit] = useState(20);
  const filtered = activities.filter(a => filter === 'Tümü' || a.type === filter);
  function remove(a) {
    Alert.alert('Aktivite silinsin mi?', 'Bu işlem geri alınamaz. Kazanılmış rozetler korunur.', [{
      text: 'Vazgeç',
      style: 'cancel'
    }, {
      text: 'Sil',
      style: 'destructive',
      onPress: async () => {
        setDeleting(true);
        try {
          await aktiviteSil(user.uid, a.id);
          setDetail(null);
        } catch {
          setFailure('Aktivite silinemedi. Bağlantını ve izinlerini kontrol et.');
        } finally {
          setDeleting(false);
        }
      }
    }]);
  }
  return <Sayfa><Header title="Geriye dön, ileriyi gör" subtitle="Her hareketin bu hikâyenin bir parçası." /><DataState />{!!failure && <Notice error>{failure}</Notice>}
    {!loading && !error && <><Kart><Row><Yazi bold>Son 7 gün</Yazi><Yazi style={{
            fontSize: 12,
            color: C.muted
          }}>KAYITLI ADIMLAR</Yazi></Row><WeekChart activities={activities} /></Kart><Chips items={['Tümü', ...TYPES]} value={filter} onChange={v => {
        setFilter(v);
        setLimit(20);
      }} />
    {!filtered.length ? <Empty title={activities.length ? 'Bu filtrede aktivite yok' : 'İlk adımın seni bekliyor'} body="Her hareket yeni bir başlangıç."><FitnessArt scene="empty" /><Buton baslik="+ İlk Aktiviteni Başlat" onPress={() => router.push('/aktivite')} /></Empty> : filtered.slice(0, limit).map(a => <Kart key={a.id}><Row><Icon name={TYPE_ICONS[a.type]} /><Yazi bold style={{
            flex: 1,
            fontSize: 18
          }}>{a.type}</Yazi><Yazi style={{
            fontSize: 12,
            color: C.muted
          }}>{a.date}</Yazi></Row><Row><Yazi>{a.distance.toFixed(2)} km</Yazi><Yazi>{sureFormatla(a.duration)}</Yazi><Yazi>{a.steps} adım</Yazi></Row><Buton secondary baslik="Aktiviteyi incele" onPress={() => {
          setFailure('');
          setDetail(a);
        }} /></Kart>)}
    {filtered.length > limit && <Buton secondary baslik="Daha fazla göster" onPress={() => setLimit(n => n + 20)} />}</>}
    <Sheet visible={!!detail} title={detail?.type || 'Aktivite'} onClose={() => setDetail(null)} locked={deleting}>{detail && <><Yazi>{detail.date} · {sureFormatla(detail.duration)}</Yazi><RotaHaritasi route={detail.route} /><Yazi bold>{detail.distance.toFixed(2)} km · {detail.steps} adım</Yazi><Yazi>{detail.calories} kcal (tahmini) · {detail.speed?.toFixed(1) || 0} km/sa</Yazi><Notice>Adım kaynağı: {detail.stepSource || 'manual'} · Mesafe kaynağı: {detail.distanceSource || 'manual'}</Notice>{!!detail.note && <Yazi>{detail.note}</Yazi>}{!!failure && <Notice error>{failure}</Notice>}<Buton secondary baslik="Düzenle" disabled={deleting} onPress={() => {
          setEditing(detail);
          setDetail(null);
        }} /><Buton danger baslik="Aktiviteyi sil" busy={deleting} onPress={() => remove(detail)} /></>}</Sheet>
    {editing && <ActivityForm edit initial={editing} onClose={() => setEditing(null)} />}</Sayfa>;
}
