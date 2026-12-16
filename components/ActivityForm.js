import { useRef, useState } from 'react';
import { Alan, Buton, Chips, Notice, Sheet } from './UI';
import { TYPES } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useFitTrack } from '../hooks/useFitTrack';
import { aktiviteEkle, aktiviteGuncelle, yeniAktiviteId } from '../services/firestoreService';
import { yerelTarih } from '../utils/calculations';
const number = value => String(value).trim() === '' ? NaN : Number(String(value).replace(',', '.'));
export default function ActivityForm({
  initial,
  onClose,
  onSaved,
  edit = false
}) {
  const {
      user
    } = useAuth(),
    {
      profile
    } = useFitTrack();
  const [type, setType] = useState(initial?.type || 'Yürüyüş'),
    [steps, setSteps] = useState(String(initial?.steps || 0)),
    [duration, setDuration] = useState(String(initial?.duration ? Number((initial.duration / 60).toFixed(3)) : 30)),
    [distance, setDistance] = useState(String(initial?.distance || 0)),
    [date, setDate] = useState(initial?.date || yerelTarih()),
    [note, setNote] = useState(initial?.note || ''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const id = useRef(initial?.id || yeniAktiviteId(user.uid)),
    lock = useRef(false);
  const measured = !!initial?.tracked;
  async function save() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const nextSteps = type === 'Bisiklet' ? 0 : number(steps),
        nextDistance = number(distance);
      const changedDistance = edit && nextDistance !== initial.distance;
      const changedType = edit && type !== initial.type;
      const payload = {
        ...initial,
        type,
        steps: nextSteps,
        duration: measured ? initial.duration : Math.round(number(duration) * 60),
        distance: nextDistance,
        date,
        note,
        goalAtSave: initial?.goalAtSave || profile.dailyGoal,
        startedAt: initial?.startedAt || Date.now(),
        route: changedDistance || changedType ? [] : initial?.route || [],
        stepSource: type === 'Bisiklet' ? 'none' : (nextSteps === initial?.steps && type === initial?.type ? initial?.stepSource : 'manual') || 'manual',
        distanceSource: changedDistance || changedType ? 'manual' : (nextDistance === initial?.distance ? initial?.distanceSource : 'manual') || 'manual'
      };
      if (edit) await aktiviteGuncelle(user.uid, id.current, payload);else await aktiviteEkle(user.uid, id.current, payload);
      onSaved?.();
      onClose();
    } catch (e) {
      setError(e.code ? 'Kayıt tamamlanamadı. Bağlantını ve Firestore izinlerini kontrol edip yeniden dene.' : e.message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return <Sheet visible onClose={onClose} locked={busy} title={edit ? 'Aktiviteyi düzenle' : measured ? 'Emeğini kaydet' : 'Manuel aktivite'}>
    <Notice>{measured ? 'Ölçülen verileri kontrol et. Kullanılamayan sensörler için değerleri elle tamamlayabilirsin.' : 'Manuel kayıtlar ölçüm değil, beyan edilen verilerdir. Kalori eğitim amaçlı tahmindir.'}</Notice>
    <Chips items={TYPES} value={type} onChange={setType} disabled={busy || measured} />
    <Alan etiket="Tarih (YYYY-AA-GG)" value={date} onChangeText={setDate} editable={!busy && !measured} maxLength={10} />
    <Alan etiket="Süre (dakika)" value={duration} onChangeText={setDuration} keyboardType="decimal-pad" editable={!busy && !measured} />
    <Alan etiket="Mesafe (km)" value={distance} onChangeText={setDistance} keyboardType="decimal-pad" editable={!busy && !(measured && initial?.hasGPS)} />
    {type !== 'Bisiklet' && <Alan etiket="Adım sayısı" value={steps} onChangeText={setSteps} keyboardType="number-pad" editable={!busy && !(measured && initial?.hasStepSensor)} />}
    <Alan etiket="Kendine bir not (isteğe bağlı)" value={note} onChangeText={setNote} maxLength={300} multiline editable={!busy} />
    {edit && <Notice>Mesafe veya tür değişirse eski GPS rotası kaldırılır ve mesafe kaynağı manuel olur. Kazanılmış rozetler korunur.</Notice>}
    {!!error && <Notice error>{error}</Notice>}<Buton baslik={edit ? 'Değişiklikleri kaydet' : 'Aktiviteyi kaydet'} busy={busy} onPress={save} />
  </Sheet>;
}
