import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getBookingsByUser, getBookingsByUserFallback, Booking } from '../firebase/bookings';
import { getHotelById, Hotel } from '../firebase/hotels';
import { formatDateReadable } from '../utils/formatDate';
import './Requests.css';

interface BookingWithHotel extends Booking {
  hotel: Hotel | null;
  totalPrice: number;
  nights: number;
}

const Requests = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<BookingWithHotel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    } else if (user) {
      loadBookings();
    }
  }, [user, authLoading, navigate]);

  const calculateNights = (checkIn: string, checkOut: string): number => {
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const diffTime = Math.abs(checkOutDate.getTime() - checkInDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const calculateTotalPrice = (hotel: Hotel | null, nights: number): number => {
    if (!hotel) return 0;
    return hotel.pricePerNight * nights;
  };

  const loadBookings = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const userBookings = await getBookingsByUser(user.uid);
      console.log('Loaded bookings:', userBookings.length);

      // Fetch hotel details for each booking
      const bookingsWithHotels = await Promise.all(
        userBookings.map(async (booking) => {
          const hotel = await getHotelById(booking.hotelId);
          const nights = calculateNights(booking.checkInDate, booking.checkOutDate);
          const totalPrice = calculateTotalPrice(hotel, nights);

          return {
            ...booking,
            hotel,
            totalPrice,
            nights,
          };
        })
      );

      setBookings(bookingsWithHotels);
    } catch (error: any) {
      console.error('Error loading bookings:', error);
      // Fallback is already handled in getBookingsByUser
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="requests-page">
        <h1 className="page-title">My Booking Requests</h1>

        {bookings.length === 0 ? (
          <div className="requests-empty">
            <p>You haven't made any booking requests yet.</p>
          </div>
        ) : (
          <div className="requests-list">
            {bookings.map((booking) => (
              <div key={booking.id} className="request-card">
                {booking.hotel && booking.hotel.images && booking.hotel.images.length > 0 && (
                  <div className="request-image">
                    <img
                      src={booking.hotel.images[0]}
                      alt={booking.hotel.name}
                    />
                  </div>
                )}
                <div className="request-content">
                  <div className="request-header">
                    <h2 className="request-hotel-name">
                      {booking.hotel?.name || 'Unknown Hotel'}
                    </h2>
                    <span
                      className={`badge ${
                        booking.status === 'accepted'
                          ? 'badge-success'
                          : booking.status === 'declined'
                          ? 'badge-danger'
                          : 'badge-warning'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="request-details">
                    <div className="request-detail-item">
                      <strong>Check-in Date:</strong>
                      <span>{formatDateReadable(booking.checkInDate)}</span>
                    </div>
                    <div className="request-detail-item">
                      <strong>Check-out Date:</strong>
                      <span>{formatDateReadable(booking.checkOutDate)}</span>
                    </div>
                    <div className="request-detail-item">
                      <strong>Number of Nights:</strong>
                      <span>{booking.nights} night{booking.nights !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="request-detail-item">
                      <strong>Max Guests:</strong>
                      <span>{booking.hotel?.maxGuests || booking.guests} guests</span>
                    </div>
                    <div className="request-detail-item">
                      <strong>Guests:</strong>
                      <span>{booking.guests} guest{booking.guests !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="request-detail-item request-total">
                      <strong>Total Price:</strong>
                      <span className="request-price">
                        ${booking.totalPrice.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="request-meta">
                    <span>
                      Requested:{' '}
                      {formatDateReadable(
                        booking.createdAt.toDate().toISOString()
                      )}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Requests;

