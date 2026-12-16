import { Redirect } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { Yukleniyor } from '../components/UI';
export default function Index() {
  const {
    user,
    loading,
    registering
  } = useAuth();
  return loading || registering ? <Yukleniyor /> : <Redirect href={user ? '/dashboard' : '/giris'} />;
}
