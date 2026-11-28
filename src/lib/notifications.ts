/**
 * CivilOS Operational Notifications & Shift Reminders
 * Ensures site supervisors log daily worker check-outs and DPR entries at 5:00 PM.
 */

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator;
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!isNotificationSupported()) return false;
  try {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  } catch (err) {
    console.warn('Failed to request notification permission:', err);
    return false;
  }
}

export async function sendOperationalNotification(title: string, options?: NotificationOptions): Promise<void> {
  if (!isNotificationSupported()) return;

  if (Notification.permission !== 'granted') {
    const granted = await requestNotificationPermission();
    if (!granted) return;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    if (registration && registration.showNotification) {
      await registration.showNotification(title, {
        icon: '/sbb-icon-mark.png',
        badge: '/sbb-icon-mark.png',
        tag: 'civilos-shift-reminder',
        ...options,
      } as any);
    } else {
      new Notification(title, options);
    }
  } catch (err) {
    console.warn('Could not display notification:', err);
  }
}

export function setupDailyShiftCloseReminder(onTrigger?: () => void): () => void {
  if (typeof window === 'undefined') return () => {};

  // Check every 60 seconds if it is between 17:00 and 17:05 (5:00 PM shift end)
  const interval = setInterval(() => {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();

    // Check if 5:00 PM (17:00) and hasn't been triggered today
    const todayStr = now.toISOString().split('T')[0];
    const lastTriggered = localStorage.getItem('civilos_last_shift_reminder');

    if (hours === 17 && minutes <= 5 && lastTriggered !== todayStr) {
      localStorage.setItem('civilos_last_shift_reminder', todayStr);
      sendOperationalNotification('SBB CivilOS: 5:00 PM Shift Close Reminder', {
        body: 'Please verify all worker check-outs, daily material consumption, and export the WhatsApp DPR before closing site.',
        data: { url: '/?tab=reports' },
      });
      onTrigger?.();
    }
  }, 60000);

  return () => clearInterval(interval);
}
