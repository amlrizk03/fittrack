import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS as C, FONTS } from '../constants/theme';
export function Yazi({
  children,
  bold,
  style,
  ...props
}) {
  return <Text {...props} style={[s.text, bold && {
    fontFamily: FONTS.bold
  }, style]}>{children}</Text>;
}
export function Baslik({
  children,
  style
}) {
  return <Text accessibilityRole="header" style={[s.title, style]}>{children}</Text>;
}
export function Icon({
  name,
  size = 24,
  color = C.primary
}) {
  return <Ionicons name={name} size={size} color={color} />;
}
export function Buton({
  baslik,
  onPress,
  secondary = false,
  danger = false,
  disabled = false,
  busy = false,
  icon,
  style
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={baslik} accessibilityState={{
    disabled: disabled || busy,
    busy
  }} disabled={disabled || busy} onPress={() => {
    Haptics.selectionAsync().catch(() => {});
    onPress?.();
  }} style={({
    pressed
  }) => [s.button, {
    backgroundColor: secondary ? C.lavender : danger ? C.danger : C.secondary,
    opacity: disabled || busy ? 0.5 : pressed ? 0.8 : 1,
    transform: [{
      scale: pressed ? 0.985 : 1
    }]
  }, style]}>
    {busy ? <ActivityIndicator color={secondary ? C.primary : C.white} /> : icon ? <Icon name={icon} size={20} color={secondary ? C.primary : C.white} /> : null}
    <Yazi bold style={{
      color: secondary ? C.primary : C.white,
      textAlign: 'center'
    }}>{baslik}</Yazi>
  </Pressable>;
}
export function IconButton({
  name,
  label,
  onPress
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({
    pressed
  }) => [s.iconButton, {
    opacity: pressed ? 0.6 : 1
  }]}><Icon name={name} /></Pressable>;
}
export function Alan({
  etiket,
  error,
  style,
  ...props
}) {
  return <View style={{
    gap: 6
  }}><Yazi bold style={{
      fontSize: 13
    }}>{etiket}</Yazi><TextInput accessibilityLabel={etiket} placeholderTextColor={C.muted} {...props} style={[s.input, error && {
      borderColor: C.danger
    }, style]} />{error && <Yazi style={{
      color: C.danger,
      fontSize: 12
    }}>{error}</Yazi>}</View>;
}
export function Kart({
  children,
  style
}) {
  return <View style={[s.card, style]}>{children}</View>;
}
export function Sayfa({
  children,
  style
}) {
  return <SafeAreaView edges={['top', 'left', 'right']} style={{
    flex: 1,
    backgroundColor: C.background
  }}><KeyboardAvoidingView style={{
      flex: 1
    }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.page, style]}>{children}</ScrollView></KeyboardAvoidingView></SafeAreaView>;
}
export function Header({
  eyebrow = 'FITTRACK / HAREKETE YER AÇ',
  title,
  subtitle,
  right
}) {
  return <View style={{
    gap: 5,
    marginBottom: 5
  }}><Yazi bold style={s.eyebrow}>{eyebrow}</Yazi><View style={s.row}><Baslik style={{
        flex: 1
      }}>{title}</Baslik>{right}</View>{subtitle && <Yazi style={{
      color: C.muted
    }}>{subtitle}</Yazi>}</View>;
}
export function Row({
  children,
  style
}) {
  return <View style={[s.row, style]}>{children}</View>;
}
export function Grid({
  children
}) {
  return <View style={{
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    gap: 12
  }}>{children}</View>;
}
export function Metric({
  label,
  value,
  unit,
  icon,
  color = C.lavender
}) {
  return <Kart style={{
    backgroundColor: color,
    width: '47%',
    flexGrow: 1,
    flexBasis: '45%',
    minWidth: 0
  }}><Icon name={icon} /><Yazi bold style={{
      fontSize: 25,
      lineHeight: 35
    }}>{value} <Yazi style={{
        fontSize: 12
      }}>{unit}</Yazi></Yazi><Yazi style={{
      fontSize: 12,
      color: C.muted
    }}>{label}</Yazi></Kart>;
}
export function Chips({
  items,
  value,
  onChange,
  disabled = false
}) {
  return <View style={{
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  }}>{items.map(item => <Pressable key={item} accessibilityRole="button" accessibilityState={{
      selected: value === item,
      disabled
    }} disabled={disabled} onPress={() => {
      Haptics.selectionAsync().catch(() => {});
      onChange(item);
    }} style={[s.chip, {
      backgroundColor: value === item ? C.primary : C.surface
    }]}><Yazi bold style={{
        color: value === item ? C.white : C.muted,
        fontSize: 13
      }}>{item}</Yazi></Pressable>)}</View>;
}
export function Empty({
  title = 'Henüz bir kayıt yok',
  body = 'İlk aktiviteni ekleyerek yolculuğuna başla.',
  icon = 'leaf-outline',
  children
}) {
  return <Kart style={{
    alignItems: 'center',
    paddingVertical: 32
  }}><View style={s.emblem}><Icon name={icon} size={32} /></View><Yazi bold style={{
      fontSize: 18,
      textAlign: 'center'
    }}>{title}</Yazi><Yazi style={{
      textAlign: 'center',
      color: C.muted
    }}>{body}</Yazi>{children}</Kart>;
}
export function Notice({
  children,
  error = false
}) {
  return <View accessibilityRole={error ? 'alert' : 'text'} style={{
    padding: 15,
    borderRadius: 16,
    backgroundColor: error ? C.rose : C.blue
  }}><Yazi style={{
      fontSize: 13,
      color: error ? C.danger : C.primary
    }}>{children}</Yazi></View>;
}
export function Yukleniyor() {
  return <View style={{
    flex: 1,
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.background
  }}><ActivityIndicator size="large" color={C.primary} /><Yazi style={{
      marginTop: 12
    }}>Birazdan hazır…</Yazi></View>;
}
export function Sheet({
  visible,
  onClose,
  title,
  children,
  locked = false
}) {
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={() => !locked && onClose()}><View style={s.overlay}><SafeAreaView style={s.sheet}><Row><Baslik style={{
            flex: 1,
            fontSize: 30
          }}>{title}</Baslik>{!locked && <IconButton name="close-outline" label="Kapat" onPress={onClose} />}</Row><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{
          gap: 16,
          paddingBottom: 24
        }}>{children}</ScrollView></SafeAreaView></View></Modal>;
}
export const s = StyleSheet.create({
  text: {
    fontFamily: FONTS.regular,
    color: C.text,
    fontSize: 15,
    lineHeight: 23
  },
  title: {
    fontFamily: FONTS.title,
    color: C.primary,
    fontSize: 39
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 2,
    color: C.muted
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    justifyContent: 'space-between'
  },
  page: {
    padding: 22,
    paddingBottom: 36,
    gap: 18,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center'
  },
  card: {
    backgroundColor: C.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: C.border,
    padding: 20,
    gap: 10,
    shadowColor: C.primary,
    shadowOpacity: 0.05,
    shadowRadius: 18,
    shadowOffset: {
      width: 0,
      height: 8
    },
    elevation: 2
  },
  button: {
    minHeight: 54,
    borderRadius: 18,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flexDirection: 'row'
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: C.lavender,
    alignItems: 'center',
    justifyContent: 'center'
  },
  input: {
    fontFamily: FONTS.regular,
    fontSize: 16,
    minHeight: 52,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 15,
    backgroundColor: C.surface,
    color: C.text
  },
  chip: {
    minHeight: 48,
    paddingHorizontal: 17,
    justifyContent: 'center',
    borderRadius: 16
  },
  emblem: {
    height: 72,
    width: 72,
    backgroundColor: C.lavender,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center'
  },
  overlay: {
    flex: 1,
    backgroundColor: '#292D3D70',
    justifyContent: 'flex-end'
  },
  sheet: {
    maxHeight: '92%',
    backgroundColor: C.background,
    padding: 22,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    gap: 12
  }
});
