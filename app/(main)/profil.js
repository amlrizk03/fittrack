import { useEffect, useRef, useState } from 'react';
import { Alert, Switch, View } from 'react-native';
import { signOut, updateProfile } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { useFitTrack } from '../../hooks/useFitTrack';
import { profilKaydet } from '../../services/firestoreService';
import { bildirimIzniAl, hatirlaticiAyarla, hatirlaticiIptal, testBildirimi } from '../../services/notificationService';
import { Alan, Buton, Header, Icon, Kart, Notice, Row, Sayfa, Yazi } from '../../components/UI';
import DataState from '../../components/DataState';
import { COLORS as C } from '../../constants/theme';
export default function Profil() {
  const {
      user
    } = useAuth(),
    {
      profile,
      loading,
      error
    } = useFitTrack(),
    [name, setName] = useState(''),
    [goal, setGoal] = useState('8000'),
    [enabled, setEnabled] = useState(false),
    [hour, setHour] = useState('18'),
    [minute, setMinute] = useState('00'),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(''),
    [failure, setFailure] = useState(false);
  const initialized = useRef(false),
    lock = useRef(false);
  useEffect(() => {
    if (!loading && !error && !initialized.current) {
      initialized.current = true;
      setName(profile.name || user.displayName || '');
      setGoal(String(profile.dailyGoal));
      setEnabled(profile.reminderEnabled);
      setHour(String(profile.reminderHour));
      setMinute(String(profile.reminderMinute).padStart(2, '0'));
    }
  }, [profile, loading, error, user.displayName]);
  async function perform(action) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setMessage('');
    setFailure(false);
    try {
      await action();
    } catch (e) {
      setFailure(true);
      setMessage(e.message || 'İşlem tamamlanamadı. Tekrar dene.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function save() {
    perform(async () => {
      const dailyGoal = Number(goal),
        h = Number(hour),
        m = Number(minute);
      if (!name.trim() || !/^\d+$/.test(goal) || !Number.isInteger(dailyGoal) || dailyGoal < 100 || dailyGoal > 100000) throw new Error('Adını gir ve 100–100.000 arasında tam sayı bir hedef seç.');
      if (!/^\d{1,2}$/.test(hour) || !/^\d{1,2}$/.test(minute) || h < 0 || h > 23 || m < 0 || m > 59) throw new Error('Saat 0–23, dakika 0–59 olmalı.');
      if (enabled && !(await bildirimIzniAl())) throw new Error('Bildirim izni verilmedi. Ayarlardan izin ver veya hatırlatıcıyı kapat.');
      // Save non-device preferences first; only mark a reminder enabled after scheduling succeeds.
      await profilKaydet(user.uid, {
        name: name.trim(),
        email: user.email,
        dailyGoal,
        reminderEnabled: false,
        reminderHour: h,
        reminderMinute: m
      });
      await updateProfile(user, {
        displayName: name.trim()
      });
      if (enabled) {
        if (!(await hatirlaticiAyarla(user.uid, h, m))) throw new Error('Hatırlatıcı planlanamadı.');
      } else await hatirlaticiIptal(user.uid);
      try {
        await profilKaydet(user.uid, {
          reminderEnabled: enabled
        });
      } catch (e) {
        await hatirlaticiIptal(user.uid);
        throw e;
      }
      setMessage('Tercihlerin kaydedildi. Hatırlatıcı ayarı bu cihaz için uygulandı.');
    });
  }
  function logout() {
    Alert.alert('Çıkış yapılsın mı?', 'Bu cihazdaki günlük hatırlatıcın kapatılacak. Devam eden aktiviten varsa önce kaydet.', [{
      text: 'Vazgeç',
      style: 'cancel'
    }, {
      text: 'Çıkış yap',
      onPress: () => perform(async () => {
        await hatirlaticiIptal(user.uid);
        await signOut(auth);
      })
    }]);
  }
  return <Sayfa><Header title="Kendine ayırdığın alan" subtitle="Hedeflerini ve hareket alışkanlığını şekillendir." /><DataState />
    <Kart style={{
      backgroundColor: C.lavender
    }}><Row><View style={{
          backgroundColor: C.surface,
          padding: 18,
          borderRadius: 25
        }}><Icon name="person-outline" size={30} /></View><View style={{
          flex: 1
        }}><Yazi bold style={{
            fontSize: 20
          }}>{profile.name || user.displayName || 'FitTrack üyesi'}</Yazi><Yazi style={{
            fontSize: 12,
            color: C.muted
          }}>{user.email}</Yazi></View></Row></Kart>
    {!loading && !error && <><Kart><Yazi bold style={{
          fontSize: 18
        }}>Günlük niyetin</Yazi><Alan etiket="Adın" value={name} onChangeText={setName} editable={!busy} maxLength={60} /><Alan etiket="Günlük adım hedefi" value={goal} onChangeText={setGoal} keyboardType="number-pad" editable={!busy} /><Yazi style={{
          fontSize: 12,
          color: C.muted
        }}>Hedefini değiştirmek geçmiş aktivitelere kaydedilmiş hedefi değiştirmez.</Yazi></Kart>
    <Kart><Row><View style={{
            flex: 1
          }}><Yazi bold>Bir hatırlatma iyi gelir</Yazi><Yazi style={{
              fontSize: 12,
              color: C.muted
            }}>Her gün, seçtiğin saatte</Yazi></View><Switch accessibilityLabel="Günlük hatırlatıcı" value={enabled} onValueChange={setEnabled} disabled={busy} trackColor={{
            false: C.border,
            true: C.primary
          }} /></Row><Row><View style={{
            flex: 1
          }}><Alan etiket="Saat (0–23)" value={hour} onChangeText={setHour} keyboardType="number-pad" maxLength={2} editable={!busy} /></View><View style={{
            flex: 1
          }}><Alan etiket="Dakika (0–59)" value={minute} onChangeText={setMinute} keyboardType="number-pad" maxLength={2} editable={!busy} /></View></Row><Yazi style={{
          fontSize: 12,
          color: C.muted
        }}>Cihazın yerel saati kullanılır. Değişiklikleri kaydet; yeniden girişte hatırlatıcıyı tekrar kaydederek etkinleştir.</Yazi></Kart>
    <Buton baslik="Tercihlerimi kaydet" busy={busy} onPress={save} /><Buton secondary baslik="Test bildirimi gönder" disabled={busy} onPress={() => perform(async () => {
        if (!(await testBildirimi())) throw new Error('Bildirim izni yok veya bu platform desteklenmiyor.');
        setMessage('Test bildirimi 5 saniye sonrası için planlandı.');
      })} /></>}
    {!!message && <Notice error={failure}>{message}</Notice>}<Buton danger baslik="Çıkış yap" disabled={busy} icon="log-out-outline" onPress={logout} /><Yazi style={{
      textAlign: 'center',
      fontSize: 11,
      color: C.muted
    }}>FitTrack 1.0 · Her adım, yeni bir başlangıç.</Yazi></Sayfa>;
}
