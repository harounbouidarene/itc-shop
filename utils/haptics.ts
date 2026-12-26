import * as Haptics from 'expo-haptics';

// Wrapped once so a missing haptic engine (simulators, some Androids) never crashes a user flow.
const safe = (p: Promise<void>) => p.catch(() => undefined);

export const haptic = {
  light: () => safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  success: () => safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  error: () => safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};
