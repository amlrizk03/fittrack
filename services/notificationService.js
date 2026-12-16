import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
const CHANNEL = 'fittrack';
if (Platform.OS !== 'web') Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false
  })
});
export async function bildirimIzniAl() {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'FitTrack',
    importance: Notifications.AndroidImportance.DEFAULT
  });
  let p = await Notifications.getPermissionsAsync();
  if (!p.granted) p = await Notifications.requestPermissionsAsync();
  return p.granted;
}
export async function hatirlaticiIptal(uid) {
  if (Platform.OS === 'web') return;
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(all.filter(n => n.content.data?.kind === 'fittrack-reminder' && n.content.data?.uid === uid).map(n => Notifications.cancelScheduledNotificationAsync(n.identifier)));
}
export async function hatirlaticiAyarla(uid, hour, minute) {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23 || !Number.isInteger(minute) || minute < 0 || minute > 59) throw new Error('Saat 0–23, dakika 0–59 olmalı.');
  if (!(await bildirimIzniAl())) return false;
  await hatirlaticiIptal(uid);
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Hareket zamanı!',
      body: 'Kendine küçük bir hareket molası ver.',
      data: {
        kind: 'fittrack-reminder',
        uid
      }
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL
    }
  });
  return true;
}
export async function anlikBildirim(title, body) {
  if (Platform.OS === 'web' || !(await Notifications.getPermissionsAsync()).granted) return false;
  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body
    },
    trigger: Platform.OS === 'android' ? {
      channelId: CHANNEL
    } : null
  });
  return true;
}
export async function testBildirimi() {
  if (!(await bildirimIzniAl())) return false;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'FitTrack',
      body: 'Bildirim sistemi hazır. Her adım bir başlangıç!'
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      repeats: false,
      channelId: CHANNEL
    }
  });
  return true;
}
