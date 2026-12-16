import { View } from 'react-native';
import { useFitTrack } from '../../hooks/useFitTrack';
import { BADGES, rozetIlerleme } from '../../constants/badges';
import { COLORS as C } from '../../constants/theme';
import { Grid, Header, Icon, Kart, Row, Sayfa, Yazi } from '../../components/UI';
import DataState from '../../components/DataState';
export default function Rozetler() {
  const {
      activities,
      badges,
      loading,
      error
    } = useFitTrack(),
    progress = rozetIlerleme(activities);
  return <Sayfa><Header title="Emeklerin iz bırakır" subtitle="Her rozet, kendine verdiğin bir sözün hatırası." /><DataState />{!loading && !error && <><Kart style={{
        backgroundColor: C.lavender
      }}><Row><Icon name="ribbon-outline" size={44} /><View><Yazi bold style={{
              fontSize: 32,
              lineHeight: 42
            }}>{badges.length} / 6</Yazi><Yazi>başarı seninle</Yazi></View></Row><Yazi style={{
          fontSize: 12,
          color: C.muted
        }}>Kazanılan rozetler, aktiviteler silinse de korunur.</Yazi></Kart><Grid>{BADGES.map(b => {
          const earned = badges.find(a => a.id === b.id),
            ratio = Math.min(1, progress[b.id] / b.target);
          return <Kart key={b.id} style={{
            width: '48%',
            flexGrow: 1,
            minWidth: 140,
            backgroundColor: earned ? C.rose : C.surface
          }}><Row><Icon name={earned ? b.icon : 'lock-closed-outline'} size={35} color={earned ? C.accent : C.muted} />{earned && <Icon name="checkmark-circle" color={C.success} />}</Row><Yazi bold style={{
              fontSize: 18
            }}>{b.name}</Yazi><Yazi style={{
              fontSize: 12,
              color: C.muted
            }}>{b.description}</Yazi><View accessibilityRole="progressbar" accessibilityValue={{
              min: 0,
              max: 100,
              now: earned ? 100 : Math.round(ratio * 100)
            }} style={{
              height: 5,
              backgroundColor: C.lavender,
              borderRadius: 5,
              overflow: 'hidden'
            }}><View style={{
                height: 5,
                width: `${earned ? 100 : ratio * 100}%`,
                backgroundColor: C.accent
              }} /></View><Yazi style={{
              fontSize: 11,
              color: earned ? C.accent : C.muted
            }}>{earned ? 'Kazanıldı' : `Kilitli · %${Math.round(ratio * 100)}`}</Yazi></Kart>;
        })}</Grid></>}</Sayfa>;
}
