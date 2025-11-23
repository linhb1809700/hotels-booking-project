import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getHotelById } from '../firebase/hotels';
import { createBooking } from '../firebase/bookings';
import { createNotification } from '../firebase/notifications';
import { Hotel } from '../firebase/hotels';
import { useAuth } from '../hooks/useAuth';
import { validateBookingForm } from '../utils/validateForm';
import { getMinCheckInDate, getTomorrowDate } from '../utils/formatDate';
import './HotelDetail.css';

const HotelDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, userData } = useAuth();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [guests, setGuests] = useState(1);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      loadHotel();
    }
  }, [id]);

  const loadHotel = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const hotelData = await getHotelById(id);
      setHotel(hotelData);
    } catch (error) {
      console.error('Error loading hotel:', error);
      setError('Failed to load hotel details.');
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setErrors({});

    if (!user || !userData) {
      navigate('/login');
      return;
    }

    if (!hotel || !id) return;

    const validationErrors = validateBookingForm(
      checkInDate,
      checkOutDate,
      guests
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (guests > hotel.maxGuests) {
      setErrors({ guests: `Maximum ${hotel.maxGuests} guests allowed.` });
      return;
    }

    setBookingLoading(true);
    try {
      console.log('Creating booking:', {
        userId: user.uid,
        hotelId: id,
        enterpriseId: hotel.ownerId,
        checkInDate,
        checkOutDate,
        guests,
      });

      // Create booking
      const bookingId = await createBooking(
        user.uid,
        id,
        hotel.ownerId,
        checkInDate,
        checkOutDate,
        guests
      );
      console.log('Booking created successfully:', bookingId);

      // Create notification for enterprise (separate try-catch to ensure booking still works)
      try {
        await createNotification(
          hotel.ownerId,
          `New booking request from ${userData.name} for ${hotel.name}`,
          'booking'
        );
        console.log('Notification sent to enterprise owner:', hotel.ownerId);
      } catch (notifError: any) {
        console.error('Failed to send notification (but booking was created):', notifError);
        // Don't fail the whole operation if notification fails
      }

      alert('Booking request sent successfully!');
      navigate('/hotels');
    } catch (err: any) {
      console.error('Error creating booking:', err);
      setError(err.message || 'Failed to create booking. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="container">
        <div className="hotel-detail-error">
          <p>Hotel not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="hotel-detail">
        <div className="hotel-detail-header">
          <h1>{hotel.name}</h1>
          <div className="hotel-detail-price">
            ${hotel.pricePerNight}/night
          </div>
        </div>

        {hotel.images && hotel.images.length > 0 && (
          <div className="hotel-detail-gallery">
            {hotel.images.map((image, index) => (
              <img key={index} src={image} alt={`${hotel.name} ${index + 1}`} />
            ))}
          </div>
        )}

        <div className="hotel-detail-content">
          <div className="hotel-detail-info">
            <h2>Description</h2>
            <p>{hotel.description}</p>

            <div className="hotel-detail-specs">
              <div className="hotel-detail-spec">
                <strong>Max Guests:</strong> {hotel.maxGuests}
              </div>
              <div className="hotel-detail-spec">
                <strong>Available Rooms:</strong> {hotel.availableRooms}
              </div>
            </div>
          </div>

          <div className="hotel-detail-booking">
            <h2>Book Now</h2>
            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleBooking} className="booking-form">
              <div className="form-group">
                <label htmlFor="checkIn" className="form-label">
                  Check-in Date
                </label>
                <input
                  type="date"
                  id="checkIn"
                  className={`form-input ${
                    errors.checkInDate ? 'form-input-error' : ''
                  }`}
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  min={getMinCheckInDate()}
                  required
                />
                {errors.checkInDate && (
                  <div className="form-error">{errors.checkInDate}</div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="checkOut" className="form-label">
                  Check-out Date
                </label>
                <input
                  type="date"
                  id="checkOut"
                  className={`form-input ${
                    errors.checkOutDate ? 'form-input-error' : ''
                  }`}
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  min={checkInDate || getTomorrowDate()}
                  required
                />
                {errors.checkOutDate && (
                  <div className="form-error">{errors.checkOutDate}</div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="guests" className="form-label">
                  Number of Guests
                </label>
                <input
                  type="number"
                  id="guests"
                  className={`form-input ${
                    errors.guests ? 'form-input-error' : ''
                  }`}
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  min="1"
                  max={hotel.maxGuests}
                  required
                />
                {errors.guests && (
                  <div className="form-error">{errors.guests}</div>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary booking-submit"
                disabled={bookingLoading || !user}
              >
                {bookingLoading
                  ? 'Processing...'
                  : user
                  ? 'Request Booking'
                  : 'Login to Book'}
              </button>

              {!user && (
                <p className="booking-login-hint">
                  Please <a href="/login">login</a> to make a booking.
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelDetail;

