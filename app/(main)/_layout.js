import { Tabs, Redirect } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { FitTrackProvider, useFitTrack } from '../../hooks/useFitTrack';
import { COLORS as C, FONTS } from '../../constants/theme';
import { Icon, Sheet, Yazi, Buton, Yukleniyor } from '../../components/UI';
const tabs = [['dashboard', 'Ana Sayfa', 'home-outline'], ['aktivite', 'Aktivite', 'walk-outline'], ['gecmis', 'Geçmiş', 'time-outline'], ['rozetler', 'Rozetler', 'trophy-outline'], ['profil', 'Profil', 'person-outline']];
function MainTabs() {
  const {
    celebration,
    dismissCelebration
  } = useFitTrack();
  return <><Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: C.primary,
      tabBarInactiveTintColor: C.muted,
      tabBarStyle: {
        backgroundColor: C.surface,
        borderTopColor: C.border,
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
        minHeight: 66
      },
      tabBarLabelStyle: {
        fontFamily: FONTS.bold,
        fontSize: 10
      },
      tabBarItemStyle: {
        minHeight: 48
      }
    }}>{tabs.map(([name, title, icon]) => <Tabs.Screen key={name} name={name} options={{
        title,
        tabBarIcon: ({
          color
        }) => <Icon name={icon} color={color} size={23} />
      }} />)}<Tabs.Screen name="sensorler" options={{
        href: null
      }} /><Tabs.Screen name="istatistik" options={{
        href: null
      }} /></Tabs><Sheet visible={!!celebration} onClose={dismissCelebration} title="Küçük adım, büyük başarı"><Icon name={celebration?.icon || 'trophy-outline'} size={64} color={C.accent} /><Yazi bold style={{
        fontSize: 25
      }}>{celebration?.name}</Yazi><Yazi>{celebration?.description}</Yazi><Buton baslik="Yola devam!" onPress={dismissCelebration} /></Sheet></>;
}
export default function MainLayout() {
  const {
    user,
    loading,
    registering
  } = useAuth();
  if (loading || registering) return <Yukleniyor />;
  if (!user) return <Redirect href="/giris" />;
  return <FitTrackProvider key={user.uid}><MainTabs /></FitTrackProvider>;
}
