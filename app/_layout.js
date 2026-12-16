import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { MarckScript_400Regular } from '@expo-google-fonts/marck-script';
import { Andika_400Regular, Andika_700Bold } from '@expo-google-fonts/andika';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../context/AuthContext';
import { Yukleniyor, Notice } from '../components/UI';
export default function RootLayout() {
  const [loaded, error] = useFonts({
    MarckScript_400Regular,
    Andika_400Regular,
    Andika_700Bold
  });
  return <SafeAreaProvider><StatusBar style="dark" />{error ? <Notice error>Fontlar yüklenemedi. Uygulamayı yeniden başlat.</Notice> : !loaded ? <Yukleniyor /> : <AuthProvider><Stack screenOptions={{
        headerShown: false
      }} /></AuthProvider>}</SafeAreaProvider>;
}
