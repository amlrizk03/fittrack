import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { Empty } from './UI';
import { COLORS as C } from '../constants/theme';
export default function RotaHaritasi({
  route = []
}) {
  const map = useRef(null);
  useEffect(() => {
    if (route.length > 1) map.current?.fitToCoordinates(route, {
      edgePadding: {
        top: 40,
        bottom: 40,
        left: 40,
        right: 40
      },
      animated: false
    });
  }, [route]);
  if (!route.length) return <Empty title="Rotan burada şekillenecek" body="Geçerli GPS konumu bekleniyor. Manuel kayıtlarda rota bulunmaz." icon="navigate-outline" />;
  const groups = {};
  route.forEach(p => {
    (groups[p.segment || 1] ||= []).push(p);
  });
  return <View style={{
    height: 270,
    borderRadius: 24,
    overflow: 'hidden'
  }}><MapView ref={map} style={{
      flex: 1
    }} initialRegion={{
      ...route[0],
      latitudeDelta: 0.006,
      longitudeDelta: 0.006
    }} onMapReady={() => map.current?.fitToCoordinates(route, {
      edgePadding: {
        top: 40,
        bottom: 40,
        left: 40,
        right: 40
      },
      animated: false
    })}>
    {Object.entries(groups).filter(([, points]) => points.length > 1).map(([id, points]) => <Polyline key={id} coordinates={points} strokeWidth={5} strokeColor={C.secondary} />)}
    <Marker coordinate={route[0]} title="Başlangıç" pinColor={C.secondary} />{route.length > 1 && <Marker coordinate={route[route.length - 1]} title="Son konum" pinColor={C.accent} />}
  </MapView></View>;
}
