import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from './config';

export interface Notification {
  id: string;
  toUserId: string;
  message: string;
  type: 'booking' | 'admin';
  createdAt: Timestamp;
  read: boolean;
}

/**
 * Create a notification
 */
export const createNotification = async (
  toUserId: string,
  message: string,
  type: 'booking' | 'admin' = 'booking'
): Promise<string> => {
  try {
    const notificationData: Omit<Notification, 'id'> = {
      toUserId,
      message,
      type,
      createdAt: Timestamp.now(),
      read: false,
    };

    const docRef = await addDoc(collection(db, 'notifications'), notificationData);
    return docRef.id;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

/**
 * Get notifications by user
 * Note: This query REQUIRES a composite index: toUserId (Ascending), createdAt (Descending)
 */
export const getNotificationsByUser = async (userId: string): Promise<Notification[]> => {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('toUserId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const notifications: Notification[] = [];

    querySnapshot.forEach((doc) => {
      notifications.push({ id: doc.id, ...doc.data() } as Notification);
    });

    return notifications;
  } catch (error: any) {
    console.error('Error getting notifications:', error);
    // If index is missing, try fallback without orderBy
    if (error.code === 'failed-precondition') {
      console.log('Index missing, trying fallback query...');
      return getNotificationsByUserFallback(userId);
    }
    throw error;
  }
};

/**
 * Fallback: Get notifications by user without orderBy (doesn't require index)
 */
export const getNotificationsByUserFallback = async (userId: string): Promise<Notification[]> => {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('toUserId', '==', userId)
    );

    const querySnapshot = await getDocs(q);
    const notifications: Notification[] = [];

    querySnapshot.forEach((doc) => {
      notifications.push({ id: doc.id, ...doc.data() } as Notification);
    });

    // Sort client-side by createdAt
    notifications.sort((a, b) => {
      const aTime = a.createdAt?.toMillis() || 0;
      const bTime = b.createdAt?.toMillis() || 0;
      return bTime - aTime; // Descending order (newest first)
    });

    return notifications;
  } catch (error) {
    console.error('Error in fallback query:', error);
    throw error;
  }
};

/**
 * Mark notification as read
 */
export const markNotificationAsRead = async (notificationId: string): Promise<void> => {
  try {
    const notificationRef = doc(db, 'notifications', notificationId);
    await updateDoc(notificationRef, { read: true });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};

/**
 * Mark all notifications as read for a user
 */
export const markAllNotificationsAsRead = async (userId: string): Promise<void> => {
  try {
    const notifications = await getNotificationsByUser(userId);
    const unreadNotifications = notifications.filter((n) => !n.read);

    for (const notification of unreadNotifications) {
      await markNotificationAsRead(notification.id);
    }
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    throw error;
  }
};

/**
 * Get all admin users
 * Note: This query does NOT require an index - single field equality queries are automatically indexed
 */
export const getAllAdminUsers = async (): Promise<string[]> => {
  try {
    const q = query(
      collection(db, 'users'),
      where('role', '==', 'admin')
    );

    const querySnapshot = await getDocs(q);
    const adminIds: string[] = [];

    querySnapshot.forEach((doc) => {
      adminIds.push(doc.id);
    });

    console.log(`Found ${adminIds.length} admin users`);
    return adminIds;
  } catch (error: any) {
    console.error('Error getting admin users:', error);
    // This query shouldn't fail, but just in case
    throw error;
  }
};

/**
 * Notify all admins
 */
export const notifyAllAdmins = async (message: string): Promise<void> => {
  try {
    const adminIds = await getAllAdminUsers();
    if (adminIds.length > 0) {
      await createGlobalNotification(adminIds, message);
      console.log(`Notification sent to ${adminIds.length} admin(s)`);
    } else {
      console.warn('No admin users found to notify');
    }
  } catch (error) {
    console.error('Error notifying admins:', error);
    throw error;
  }
};

/**
 * Create global notification (admin only)
 */
export const createGlobalNotification = async (
  userIds: string[],
  message: string
): Promise<void> => {
  try {
    // Create notification for each user
    const promises = userIds.map((userId) =>
      createNotification(userId, message, 'admin')
    );
    await Promise.all(promises);
  } catch (error) {
    console.error('Error creating global notification:', error);
    throw error;
  }
};

