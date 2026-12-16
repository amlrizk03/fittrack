import FitnessArt from './FitnessArt';
import { useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, updateProfile } from 'firebase/auth';
import { auth, firebaseReady } from '../config/firebase';
import { profilKaydet, DEFAULT_PROFILE } from '../services/firestoreService';
import { useAuth } from '../context/AuthContext';
import { Alan, Baslik, Buton, Icon, Kart, Notice, Row, Sayfa, Yazi } from './UI';
import { COLORS as C } from '../constants/theme';
const messages = {
  'auth/invalid-credential': 'E-posta veya şifre hatalı.',
  'auth/email-already-in-use': 'Bu e-posta zaten kullanılıyor. Giriş yapabilir veya şifreni sıfırlayabilirsin.',
  'auth/weak-password': 'Daha güçlü bir şifre seç.',
  'auth/too-many-requests': 'Çok fazla deneme yapıldı. Biraz sonra tekrar dene.',
  'auth/network-request-failed': 'İnternet bağlantını kontrol et.',
  'auth/operation-not-allowed': 'Firebase Console üzerinde Email/Password sağlayıcısını etkinleştir.'
};
export default function AuthForm({
  register = false
}) {
  const router = useRouter(),
    {
      setRegistering
    } = useAuth();
  const [name, setName] = useState(''),
    [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [again, setAgain] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [show, setShow] = useState(false);
  const validEmail = () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  async function submit(reset = false) {
    setError('');
    if (!firebaseReady) {
      setError('Önce .env dosyasına Firebase bilgilerini ekle.');
      return;
    }
    if (!validEmail()) {
      setError('Geçerli bir e-posta adresi gir.');
      return;
    }
    if (!reset && (!password || register && (!name.trim() || password.length < 6 || password !== again))) {
      setError('Adını gir; şifre en az 6 karakter olmalı ve iki şifre eşleşmeli.');
      return;
    }
    setBusy(true);
    if (register) setRegistering(true);
    let created = false;
    try {
      if (reset) {
        await sendPasswordResetEmail(auth, email.trim());
        Alert.alert('E-postanı kontrol et', 'Adres uygunsa sıfırlama bağlantısı gönderildi. Spam klasörünü de kontrol edebilirsin.');
      } else if (register) {
        const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
        created = true;
        await updateProfile(result.user, {
          displayName: name.trim()
        });
        await profilKaydet(result.user.uid, {
          ...DEFAULT_PROFILE,
          name: name.trim(),
          email: result.user.email
        });
      } else await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (e) {
      if (created) Alert.alert('Hesabın oluşturuldu', 'Profil kaydı tamamlanamadı. Profil ekranından adını ve hedefini kaydedebilirsin.');else setError(messages[e.code] || 'İşlem tamamlanamadı. Firebase ayarlarını ve bağlantını kontrol et.');
    } finally {
      setBusy(false);
      setRegistering(false);
    }
  }
  return <Sayfa style={{
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 35
  }}><View style={{
      alignItems: 'center',
      gap: 10,
      marginBottom: 10
    }}><View style={{
        backgroundColor: C.rose,
        borderRadius: 28,
        padding: 20
      }}><Icon name="footsteps-outline" size={38} color={C.accent} /></View><Baslik style={{
        fontSize: 64
      }}>FitTrack</Baslik><Yazi style={{
        color: C.muted
      }}>Her adım, kendine ayırdığın bir an.</Yazi></View>
    {!firebaseReady && <Notice>Başlamak için .env.example dosyasını .env olarak kopyala ve Firebase projenin bilgilerini ekle. Ardından Expo'yu yeniden başlat.</Notice>}
    <FitnessArt scene={register ? 'register' : 'welcome'} />
    <Kart style={{
      padding: 25,
      gap: 18
    }}><Yazi bold style={{
        fontSize: 23
      }}>{register ? 'Yeni bir başlangıç' : 'Yeniden hoş geldin'}</Yazi><Yazi style={{
        color: C.muted,
        fontSize: 13
      }}>{register ? 'Kendi ritmini bul. İlk adımını bugün at.' : 'Kaldığın yerden, kendi hızında devam et.'}</Yazi>
      {register && <Alan etiket="Adın" value={name} onChangeText={setName} autoComplete="name" maxLength={60} />}
      <Alan etiket="E-posta adresin" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
      <Alan etiket="Şifren" value={password} onChangeText={setPassword} secureTextEntry={!show} autoComplete={register ? 'new-password' : 'current-password'} />
      <Buton secondary baslik={show ? 'Şifreyi gizle' : 'Şifreyi göster'} onPress={() => setShow(!show)} />
      {register && <Alan etiket="Şifreni tekrar gir" value={again} onChangeText={setAgain} secureTextEntry={!show} />}
      {!!error && <Notice error>{error}</Notice>}
      <Buton baslik={register ? 'Hesabımı oluştur' : 'Giriş yap'} icon="arrow-forward-outline" onPress={() => submit()} busy={busy} disabled={!firebaseReady} />
      {!register && <Buton secondary baslik="Şifremi unuttum" onPress={() => submit(true)} disabled={busy || !firebaseReady} />}
    </Kart><Row><Yazi style={{
        flex: 1,
        fontSize: 13,
        color: C.muted
      }}>{register ? 'Zaten hesabın var mı?' : 'Bu yolculukta yeni misin?'}</Yazi><Buton secondary baslik={register ? 'Giriş yap' : 'Kayıt ol'} disabled={busy} onPress={() => router.replace(register ? '/giris' : '/kayit')} /></Row><Yazi style={{
      textAlign: 'center',
      fontSize: 11,
      color: C.muted
    }}>KENDİ HIZINDA · KENDİN İÇİN</Yazi></Sayfa>;
}
