import { View } from 'react-native';
import Svg, { Circle, Line, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { Yazi, Row } from './UI';
import { COLORS as C, TYPES } from '../constants/theme';
import { sonGunler } from '../utils/calculations';
export function WeekChart({
  activities
}) {
  const days = sonGunler(7),
    values = days.map(d => activities.filter(a => a.date === d).reduce((n, a) => n + a.steps, 0)),
    max = Math.max(1, ...values);
  return <View accessible accessibilityLabel={days.map((d, i) => `${d}: ${values[i]} adım`).join(', ')}><Svg width="100%" height={175} viewBox="0 0 322 175"><Line x1={0} x2={322} y1={139} y2={139} stroke={C.border} />{days.map((day, i) => {
        const h = values[i] / max * 100;
        return <ViewBar key={day} x={i * 46 + 9} h={h} value={values[i]} label={new Date(day + 'T12:00:00').toLocaleDateString('tr-TR', {
          weekday: 'short'
        })} today={i === 6} />;
      })}</Svg></View>;
}
function ViewBar({
  x,
  h,
  value,
  label,
  today
}) {
  return <><Rect x={x} y={139 - Math.max(h, 2)} width={27} height={Math.max(h, 2)} rx={7} fill={today ? C.accent : C.secondary} /><SvgText x={x + 13.5} y={129 - h} textAnchor="middle" fontSize={10} fill={C.text}>{value}</SvgText><SvgText x={x + 13.5} y={163} textAnchor="middle" fontSize={11} fill={C.muted}>{label}</SvgText></>;
}
export function Donut({
  activities
}) {
  const values = TYPES.map(t => activities.filter(a => a.type === t).length),
    total = activities.length,
    length = 2 * Math.PI * 70,
    colors = [C.primary, C.accent, C.secondary];
  let offset = 0;
  return <><View style={{
      alignItems: 'center'
    }} accessible accessibilityLabel={TYPES.map((t, i) => `${t}: ${values[i]} aktivite`).join(', ')}><Svg width={200} height={200} viewBox="0 0 200 200"><Circle cx={100} cy={100} r={70} fill="none" stroke={C.lavender} strokeWidth={25} />{values.map((value, i) => {
          const fraction = total ? value / total : 0,
            start = offset;
          offset += fraction;
          return <Circle key={TYPES[i]} cx={100} cy={100} r={70} fill="none" stroke={colors[i]} strokeWidth={25} strokeDasharray={`${fraction * length} ${length}`} strokeDashoffset={-start * length} rotation={-90} origin="100,100" />;
        })}</Svg><View style={{
        position: 'absolute',
        top: 70,
        alignItems: 'center'
      }}><Yazi bold style={{
          fontSize: 30,
          lineHeight: 40
        }}>{total}</Yazi><Yazi style={{
          fontSize: 11
        }}>aktivite</Yazi></View></View>{TYPES.map((t, i) => <Row key={t}><Yazi>{t}</Yazi><Yazi bold>{values[i]} · %{total ? Math.round(values[i] / total * 100) : 0}</Yazi></Row>)}</>;
}
export function SensorChart({
  samples
}) {
  const colors = [C.secondary, C.accent, C.success];
  const max = Math.max(1, ...samples.flatMap(v => [Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)]));
  return <><Svg width="100%" height={140} viewBox="0 0 320 140"><Line x1={0} y1={70} x2={320} y2={70} stroke={C.border} />{['x', 'y', 'z'].map((axis, i) => <Polyline key={axis} points={samples.map((v, n) => `${n * 320 / Math.max(1, samples.length - 1)},${70 - v[axis] / max * 58}`).join(' ')} fill="none" stroke={colors[i]} strokeWidth={2.5} strokeDasharray={i === 1 ? '6 3' : i === 2 ? '2 3' : undefined} />)}</Svg><Yazi style={{
      fontSize: 11,
      color: C.muted
    }}>X: düz · Y: kesikli · Z: noktalı | Ölçek ±{max.toFixed(1)}</Yazi></>;
}
