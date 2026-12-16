import { useState } from 'react';
import { Image, View } from 'react-native';
import { COLORS as C, TYPES } from '../constants/theme';
const scenes = {
 welcome: { source: require('../assets/images/fit1.jpg'), ratio: 1.5 },
 register: { source: require('../assets/images/fit2.jpg'), ratio: 1.5 },
 banner: { source: require('../assets/images/fit3 (1).jpeg'), ratio: 2688 / 1512 },
 empty: { source: require('../assets/images/fit3 (2).jpeg'), ratio: 2688 / 1512 }
};
// A viewport crop preserves the original artwork; coordinates use the source pixels.
const crops = [[1560, 330, 470, 1020], [2110, 300, 480, 850], [980, 320, 750, 910]];
export default function FitnessArt({ scene = 'welcome', activity, style }) {
 const [width, setWidth] = useState(0);
 const index = TYPES.indexOf(activity);
 const crop = index >= 0 ? crops[index] : null;
 const art = crop ? scenes.banner : scenes[scene] || scenes.welcome;
 const height = crop ? 190 : undefined;
 const scale = crop ? Math.min(width / crop[2], height / crop[3]) : 1;
 return <View accessible={false} onLayout={e => setWidth(e.nativeEvent.layout.width)} style={[{width: '100%', height, aspectRatio: crop ? undefined : art.ratio, borderRadius: 20, overflow: 'hidden', backgroundColor: C.background}, style]}>
 {crop ? width > 0 && <View style={{width: crop[2] * scale, height, overflow: 'hidden', alignSelf: 'center'}}><Image accessible={false} source={art.source} resizeMode="stretch" style={{position: 'absolute', width: 2688 * scale, height: 1512 * scale, left: -crop[0] * scale, top: -crop[1] * scale}} /></View> : <Image accessible={false} source={art.source} resizeMode="contain" style={{width: '100%', height: '100%'}} />}
 </View>;
}
