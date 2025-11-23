import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  Timestamp,
  QueryDocumentSnapshot,
  DocumentData,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from './config';

export interface Hotel {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  pricePerNight: number;
  maxGuests: number;
  images: string[];
  availableRooms: number;
  createdAt: Timestamp;
  approved?: boolean; // For admin approval
}

/**
 * Get all hotels with pagination (requires Firestore index)
 */
export const getHotels = async (
  lastDoc?: QueryDocumentSnapshot<DocumentData>,
  pageSize: number = 18
): Promise<{ hotels: Hotel[]; lastDoc: QueryDocumentSnapshot<DocumentData> | null }> => {
  try {
    let q = query(
      collection(db, 'hotels'),
      where('approved', '==', true),
      orderBy('createdAt', 'desc'),
      limit(pageSize)
    );

    if (lastDoc) {
      q = query(q, startAfter(lastDoc));
    }

    const querySnapshot = await getDocs(q);
    const hotels: Hotel[] = [];

    querySnapshot.forEach((doc) => {
      hotels.push({ id: doc.id, ...doc.data() } as Hotel);
    });

    const newLastDoc = querySnapshot.docs[querySnapshot.docs.length - 1] || null;

    return { hotels, lastDoc: newLastDoc };
  } catch (error: any) {
    console.error('Error getting hotels:', error);
    // If index is missing, log the link
    if (error.code === 'failed-precondition') {
      console.error('Missing Firestore index. Error:', error.message);
      console.error('Please create an index for: hotels collection, fields: approved (Ascending), createdAt (Descending)');
    }
    throw error;
  }
};

/**
 * Fallback: Get approved hotels without orderBy (doesn't require index)
 * This function also handles hotels that might have approved field as undefined
 */
export const getHotelsFallback = async (): Promise<Hotel[]> => {
  try {
    // Get all hotels and filter client-side
    // This avoids the need for an index but loads all hotels
    const q = query(collection(db, 'hotels'));

    const querySnapshot = await getDocs(q);
    const hotels: Hotel[] = [];

    querySnapshot.forEach((doc) => {
      const hotelData = { id: doc.id, ...doc.data() } as Hotel;
      // Only include approved hotels (explicitly true, not false or undefined)
      if (hotelData.approved === true) {
        hotels.push(hotelData);
      }
    });

    // Sort client-side by createdAt
    hotels.sort((a, b) => {
      const aTime = a.createdAt?.toMillis() || 0;
      const bTime = b.createdAt?.toMillis() || 0;
      return bTime - aTime; // Descending order (newest first)
    });

    console.log('Fallback query returned', hotels.length, 'approved hotels');
    return hotels;
  } catch (error) {
    console.error('Error in fallback query:', error);
    throw error;
  }
};

/**
 * Search hotels by name/description
 * Note: Firestore doesn't support full-text search natively
 * This implementation gets all approved hotels and filters client-side
 */
export const searchHotels = async (
  searchTerm: string,
  filters?: {
    maxPrice?: number;
    minGuests?: number;
    checkInDate?: string;
    checkOutDate?: string;
  }
): Promise<Hotel[]> => {
  try {
    // Try indexed query first (faster if index exists)
    let hotels: Hotel[] = [];
    
    try {
      let q = query(
        collection(db, 'hotels'),
        where('approved', '==', true),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      
      querySnapshot.forEach((doc) => {
        hotels.push({ id: doc.id, ...doc.data() } as Hotel);
      });
    } catch (indexError: any) {
      // If index is missing, use fallback without orderBy
      if (indexError.code === 'failed-precondition') {
        console.log('Using fallback for search (no index)');
        const q = query(
          collection(db, 'hotels'),
          where('approved', '==', true)
        );

        const querySnapshot = await getDocs(q);
        
        querySnapshot.forEach((doc) => {
          hotels.push({ id: doc.id, ...doc.data() } as Hotel);
        });

        // Sort client-side
        hotels.sort((a, b) => {
          const aTime = a.createdAt?.toMillis() || 0;
          const bTime = b.createdAt?.toMillis() || 0;
          return bTime - aTime;
        });
      } else {
        throw indexError;
      }
    }

    // Apply client-side filters
    const searchTermLower = searchTerm ? searchTerm.toLowerCase().trim() : '';
    
    const filteredHotels = hotels.filter((hotel) => {
      // Text search - check name and description
      const matchesSearch = !searchTermLower ||
        hotel.name.toLowerCase().includes(searchTermLower) ||
        hotel.description.toLowerCase().includes(searchTermLower);

      // Price filter - hotel price must be <= maxPrice
      const matchesPrice = !filters?.maxPrice || hotel.pricePerNight <= filters.maxPrice;

      // Guests filter - hotel maxGuests must be >= minGuests
      const matchesGuests = !filters?.minGuests || hotel.maxGuests >= filters.minGuests;

      return matchesSearch && matchesPrice && matchesGuests;
    });

    console.log(`Search: Found ${filteredHotels.length} hotels matching "${searchTerm}"`, {
      maxPrice: filters?.maxPrice,
      minGuests: filters?.minGuests,
    });

    return filteredHotels;
  } catch (error) {
    console.error('Error searching hotels:', error);
    throw error;
  }
};

/**
 * Get hotel by ID
 */
export const getHotelById = async (hotelId: string): Promise<Hotel | null> => {
  try {
    const hotelDoc = await getDoc(doc(db, 'hotels', hotelId));
    if (hotelDoc.exists()) {
      return { id: hotelDoc.id, ...hotelDoc.data() } as Hotel;
    }
    return null;
  } catch (error) {
    console.error('Error getting hotel:', error);
    throw error;
  }
};

/**
 * Get hotels by owner
 */
export const getHotelsByOwner = async (ownerId: string): Promise<Hotel[]> => {
  try {
    const q = query(
      collection(db, 'hotels'),
      where('ownerId', '==', ownerId),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const hotels: Hotel[] = [];

    querySnapshot.forEach((doc) => {
      hotels.push({ id: doc.id, ...doc.data() } as Hotel);
    });

    console.log(`Found ${hotels.length} hotels for owner ${ownerId}`);
    return hotels;
  } catch (error: any) {
    console.error('Error getting hotels by owner:', error);
    // If index is missing, try fallback query without orderBy
    if (error.code === 'failed-precondition') {
      console.log('Index missing, trying fallback query...');
      return getHotelsByOwnerFallback(ownerId);
    }
    throw error;
  }
};

/**
 * Fallback: Get hotels by owner without orderBy (doesn't require index)
 */
export const getHotelsByOwnerFallback = async (ownerId: string): Promise<Hotel[]> => {
  try {
    const q = query(
      collection(db, 'hotels'),
      where('ownerId', '==', ownerId)
    );

    const querySnapshot = await getDocs(q);
    const hotels: Hotel[] = [];

    querySnapshot.forEach((doc) => {
      hotels.push({ id: doc.id, ...doc.data() } as Hotel);
    });

    // Sort client-side by createdAt
    hotels.sort((a, b) => {
      const aTime = a.createdAt?.toMillis() || 0;
      const bTime = b.createdAt?.toMillis() || 0;
      return bTime - aTime; // Descending order (newest first)
    });

    console.log(`Fallback query found ${hotels.length} hotels for owner ${ownerId}`);
    return hotels;
  } catch (error) {
    console.error('Error in fallback query:', error);
    throw error;
  }
};

/**
 * Create a new hotel
 */
export const createHotel = async (
  ownerId: string,
  hotelData: Omit<Hotel, 'id' | 'ownerId' | 'createdAt' | 'approved'>
): Promise<string> => {
  try {
    const newHotel = {
      ...hotelData,
      ownerId,
      createdAt: Timestamp.now(),
      approved: false, // Requires admin approval
    };

    const docRef = await addDoc(collection(db, 'hotels'), newHotel);
    return docRef.id;
  } catch (error) {
    console.error('Error creating hotel:', error);
    throw error;
  }
};

/**
 * Update hotel
 */
export const updateHotel = async (
  hotelId: string,
  updates: Partial<Omit<Hotel, 'id' | 'ownerId' | 'createdAt'>>
): Promise<void> => {
  try {
    const hotelRef = doc(db, 'hotels', hotelId);
    await updateDoc(hotelRef, updates);
  } catch (error) {
    console.error('Error updating hotel:', error);
    throw error;
  }
};

/**
 * Delete hotel
 */
export const deleteHotel = async (hotelId: string, imageUrls: string[]): Promise<void> => {
  try {
    // Delete hotel document
    await deleteDoc(doc(db, 'hotels', hotelId));

    // Delete images from storage
    for (const imageUrl of imageUrls) {
      try {
        const imageRef = ref(storage, imageUrl);
        await deleteObject(imageRef);
      } catch (error) {
        console.error('Error deleting image:', error);
      }
    }
  } catch (error) {
    console.error('Error deleting hotel:', error);
    throw error;
  }
};

/**
 * Upload hotel image
 */
export const uploadHotelImage = async (
  hotelId: string,
  file: File,
  index: number
): Promise<string> => {
  try {
    const storageRef = ref(storage, `hotels/${hotelId}/${index}_${file.name}`);
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading hotel image:', error);
    throw error;
  }
};

/**
 * Get all hotels (admin only)
 */
export const getAllHotels = async (): Promise<Hotel[]> => {
  try {
    const q = query(collection(db, 'hotels'), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    const hotels: Hotel[] = [];

    querySnapshot.forEach((doc) => {
      hotels.push({ id: doc.id, ...doc.data() } as Hotel);
    });

    return hotels;
  } catch (error) {
    console.error('Error getting all hotels:', error);
    throw error;
  }
};

/**
 * Approve or remove hotel (admin only)
 */
export const approveHotel = async (hotelId: string, approved: boolean): Promise<void> => {
  try {
    const hotelRef = doc(db, 'hotels', hotelId);
    await updateDoc(hotelRef, { approved });
  } catch (error) {
    console.error('Error approving hotel:', error);
    throw error;
  }
};

