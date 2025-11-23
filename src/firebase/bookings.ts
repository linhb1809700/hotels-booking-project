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

export interface Booking {
  id: string;
  userId: string;
  hotelId: string;
  enterpriseId: string;
  status: 'pending' | 'accepted' | 'declined';
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  createdAt: Timestamp;
}

/**
 * Create a booking request
 */
export const createBooking = async (
  userId: string,
  hotelId: string,
  enterpriseId: string,
  checkInDate: string,
  checkOutDate: string,
  guests: number
): Promise<string> => {
  try {
    const bookingData: Omit<Booking, 'id'> = {
      userId,
      hotelId,
      enterpriseId,
      status: 'pending',
      checkInDate,
      checkOutDate,
      guests,
      createdAt: Timestamp.now(),
    };

    console.log('Creating booking document:', bookingData);
    const docRef = await addDoc(collection(db, 'bookings'), bookingData);
    console.log('Booking created with ID:', docRef.id);
    return docRef.id;
  } catch (error: any) {
    console.error('Error creating booking:', error);
    throw error;
  }
};

/**
 * Get booking by ID
 */
export const getBookingById = async (bookingId: string): Promise<Booking | null> => {
  try {
    const bookingDoc = await getDoc(doc(db, 'bookings', bookingId));
    if (bookingDoc.exists()) {
      return { id: bookingDoc.id, ...bookingDoc.data() } as Booking;
    }
    return null;
  } catch (error) {
    console.error('Error getting booking:', error);
    throw error;
  }
};

/**
 * Get bookings by user
 * Note: This query REQUIRES a composite index: userId (Ascending), createdAt (Descending)
 */
export const getBookingsByUser = async (userId: string): Promise<Booking[]> => {
  try {
    const q = query(
      collection(db, 'bookings'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const bookings: Booking[] = [];

    querySnapshot.forEach((doc) => {
      bookings.push({ id: doc.id, ...doc.data() } as Booking);
    });

    console.log(`Found ${bookings.length} bookings for user ${userId}`);
    return bookings;
  } catch (error: any) {
    console.error('Error getting bookings by user:', error);
    // If index is missing, try fallback without orderBy
    if (error.code === 'failed-precondition') {
      console.log('Index missing, trying fallback query...');
      return getBookingsByUserFallback(userId);
    }
    throw error;
  }
};

/**
 * Fallback: Get bookings by user without orderBy (doesn't require index)
 */
export const getBookingsByUserFallback = async (userId: string): Promise<Booking[]> => {
  try {
    const q = query(
      collection(db, 'bookings'),
      where('userId', '==', userId)
    );

    const querySnapshot = await getDocs(q);
    const bookings: Booking[] = [];

    querySnapshot.forEach((doc) => {
      bookings.push({ id: doc.id, ...doc.data() } as Booking);
    });

    // Sort client-side by createdAt
    bookings.sort((a, b) => {
      const aTime = a.createdAt?.toMillis() || 0;
      const bTime = b.createdAt?.toMillis() || 0;
      return bTime - aTime; // Descending order (newest first)
    });

    console.log(`Fallback query found ${bookings.length} bookings for user ${userId}`);
    return bookings;
  } catch (error) {
    console.error('Error in fallback query:', error);
    throw error;
  }
};

/**
 * Get bookings by enterprise
 * Note: This query REQUIRES a composite index: enterpriseId (Ascending), createdAt (Descending)
 */
export const getBookingsByEnterprise = async (enterpriseId: string): Promise<Booking[]> => {
  try {
    const q = query(
      collection(db, 'bookings'),
      where('enterpriseId', '==', enterpriseId),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const bookings: Booking[] = [];

    querySnapshot.forEach((doc) => {
      bookings.push({ id: doc.id, ...doc.data() } as Booking);
    });

    console.log(`Found ${bookings.length} bookings for enterprise ${enterpriseId}`);
    return bookings;
  } catch (error: any) {
    console.error('Error getting bookings by enterprise:', error);
    // If index is missing, try fallback without orderBy
    if (error.code === 'failed-precondition') {
      console.log('Index missing, trying fallback query...');
      return getBookingsByEnterpriseFallback(enterpriseId);
    }
    throw error;
  }
};

/**
 * Fallback: Get bookings by enterprise without orderBy (doesn't require index)
 */
export const getBookingsByEnterpriseFallback = async (enterpriseId: string): Promise<Booking[]> => {
  try {
    const q = query(
      collection(db, 'bookings'),
      where('enterpriseId', '==', enterpriseId)
    );

    const querySnapshot = await getDocs(q);
    const bookings: Booking[] = [];

    querySnapshot.forEach((doc) => {
      bookings.push({ id: doc.id, ...doc.data() } as Booking);
    });

    // Sort client-side by createdAt
    bookings.sort((a, b) => {
      const aTime = a.createdAt?.toMillis() || 0;
      const bTime = b.createdAt?.toMillis() || 0;
      return bTime - aTime; // Descending order (newest first)
    });

    console.log(`Fallback query found ${bookings.length} bookings for enterprise ${enterpriseId}`);
    return bookings;
  } catch (error) {
    console.error('Error in fallback query:', error);
    throw error;
  }
};

/**
 * Update booking status (accept/decline)
 */
export const updateBookingStatus = async (
  bookingId: string,
  status: 'accepted' | 'declined'
): Promise<void> => {
  try {
    const bookingRef = doc(db, 'bookings', bookingId);
    await updateDoc(bookingRef, { status });
  } catch (error) {
    console.error('Error updating booking status:', error);
    throw error;
  }
};

