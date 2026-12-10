import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { AppState } from './model';
import { planNotifications } from './notifyPlan';

const CHANNEL = 'daily';

export async function setupNotifications(ask = true): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Daily Light', importance: Notifications.AndroidImportance.DEFAULT });
  }
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  if (!ask || !cur.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

let chain: Promise<unknown> = Promise.resolve();

/** Cancel everything and schedule the fresh plan. Runs one at a time. */
export function rescheduleAll(state: AppState): Promise<number> {
  if (Platform.OS === 'web') return Promise.resolve(0);
  const plan = planNotifications(state);
  const job = chain.then(async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const n of plan) {
      await Notifications.scheduleNotificationAsync({
        identifier: n.id,
        content: { title: n.title, body: n.body, data: { screen: n.screen } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: n.date, channelId: CHANNEL },
      });
    }
    return plan.length;
  });
  chain = job.catch(() => {});
  return job;
}

export async function sendTest() {
  if (Platform.OS === 'web') return;
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Daily Light', body: 'Notifications are working. See you in the morning ☀️' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: CHANNEL },
  });
}
