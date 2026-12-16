import { Buton, Notice, Yukleniyor } from './UI';
import { useFitTrack } from '../hooks/useFitTrack';
export default function DataState() {
  const {
    loading,
    error,
    reload
  } = useFitTrack();
  if (loading) return <Yukleniyor />;
  return error ? <><Notice error>{error}</Notice><Buton secondary baslik="Yeniden dene" onPress={reload} /></> : null;
}
