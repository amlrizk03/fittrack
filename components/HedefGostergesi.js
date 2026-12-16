import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Yazi } from './UI';
import { COLORS as C } from '../constants/theme';
import { sayiFormatla } from '../utils/calculations';
export default function HedefGostergesi({
  steps = 0,
  goal = 8000
}) {
  const progress = Math.min(1, steps / Math.max(1, goal)),
    length = 2 * Math.PI * 91;
  return <View accessible accessibilityLabel={`${steps} adım, hedef ${goal}, yüzde ${Math.round(progress * 100)}`} style={{
    alignItems: 'center',
    justifyContent: 'center',
    height: 232
  }}><Svg width={224} height={224} viewBox="0 0 224 224"><Circle cx={112} cy={112} r={103} fill="none" stroke={C.lavender} strokeWidth={1} /><Circle cx={112} cy={112} r={91} fill="none" stroke="#E2E8F0" strokeWidth={16} /><Circle cx={112} cy={112} r={91} fill="none" stroke={progress >= 1 ? C.accent : C.secondary} strokeWidth={16} strokeLinecap="round" strokeDasharray={`${length} ${length}`} strokeDashoffset={length * (1 - progress)} rotation={-90} origin="112,112" /></Svg><View style={{
      position: 'absolute',
      alignItems: 'center'
    }}><Yazi style={{
        fontSize: 11,
        letterSpacing: 2,
        color: C.muted
      }}>BUGÜNÜN ADIMLARI</Yazi><Yazi bold style={{
        fontSize: 39,
        lineHeight: 56
      }}>{sayiFormatla(steps)}</Yazi><Yazi style={{
        fontSize: 12,
        color: C.muted
      }}>/ {sayiFormatla(goal)} adım</Yazi><Yazi bold style={{
        color: C.accentText,
        marginTop: 8
      }}>%{Math.round(progress * 100)}</Yazi></View></View>;
}
