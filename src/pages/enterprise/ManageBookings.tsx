import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useIsEnterprise } from '../../hooks/useRole';
import {
  getBookingsByEnterprise,
  updateBookingStatus,
  Booking,
} from '../../firebase/bookings';
import { getHotelById } from '../../firebase/hotels';
import { createNotification } from '../../firebase/notifications';
import { formatDateReadable } from '../../utils/formatDate';
import './ManageBookings.css';

const ManageBookings = () => {
  const { user, loading: authLoading } = useAuth();
  const isEnterprise = useIsEnterprise();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<(Booking & { hotelName: string })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (!user || !isEnterprise) {
        navigate('/hotels');
      } else {
        loadBookings();
      }
    }
  }, [user, isEnterprise, authLoading, navigate]);

  const loadBookings = async () => {
    if (!user) return;
    setLoading(true);
    try {
      console.log('Loading bookings for enterprise:', user.uid);
      const enterpriseBookings = await getBookingsByEnterprise(user.uid);
      console.log('Loaded bookings:', enterpriseBookings.length, enterpriseBookings);
      
      // Fetch hotel names for each booking
      const bookingsWithHotelNames = await Promise.all(
        enterpriseBookings.map(async (booking) => {
          const hotel = await getHotelById(booking.hotelId);
          return {
            ...booking,
            hotelName: hotel?.name || 'Unknown Hotel',
          };
        })
      );

      console.log('Bookings with hotel names:', bookingsWithHotelNames);
      setBookings(bookingsWithHotelNames);
    } catch (error: any) {
      console.error('Error loading bookings:', error);
      if (error.code === 'failed-precondition') {
        alert('Database index missing. Please check the browser console for the index creation link.');
      } else {
        alert('Failed to load bookings. Please check console for details.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (
    bookingId: string,
    status: 'accepted' | 'declined',
    userId: string
  ) => {
    try {
      await updateBookingStatus(bookingId, status);
      
      // Create notification for user
      const message =
        status === 'accepted'
          ? 'Your booking request has been accepted!'
          : 'Your booking request has been declined.';
      await createNotification(userId, message, 'booking');

      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId ? { ...b, status } : b
        )
      );
    } catch (error) {
      console.error('Error updating booking status:', error);
      alert('Failed to update booking status. Please try again.');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  const pendingBookings = bookings.filter((b) => b.status === 'pending');
  const otherBookings = bookings.filter((b) => b.status !== 'pending');

  return (
    <div className="container">
      <div className="manage-bookings-page">
        <h1 className="page-title">Manage Bookings</h1>

        {bookings.length === 0 ? (
          <div className="manage-bookings-empty">
            <p>No bookings yet.</p>
          </div>
        ) : (
          <>
            {pendingBookings.length > 0 && (
              <div className="manage-bookings-section">
                <h2>Pending Requests</h2>
                <div className="manage-bookings-list">
                  {pendingBookings.map((booking) => (
                    <div key={booking.id} className="manage-booking-card">
                      <div className="manage-booking-info">
                        <h3>{booking.hotelName}</h3>
                        <div className="manage-booking-details">
                          <div>
                            <strong>Check-in:</strong>{' '}
                            {formatDateReadable(booking.checkInDate)}
                          </div>
                          <div>
                            <strong>Check-out:</strong>{' '}
                            {formatDateReadable(booking.checkOutDate)}
                          </div>
                          <div>
                            <strong>Guests:</strong> {booking.guests}
                          </div>
                          <div>
                            <strong>Requested:</strong>{' '}
                            {formatDateReadable(
                              booking.createdAt.toDate().toISOString()
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="manage-booking-actions">
                        <button
                          className="btn btn-success"
                          onClick={() =>
                            handleStatusUpdate(
                              booking.id,
                              'accepted',
                              booking.userId
                            )
                          }
                        >
                          Accept
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() =>
                            handleStatusUpdate(
                              booking.id,
                              'declined',
                              booking.userId
                            )
                          }
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {otherBookings.length > 0 && (
              <div className="manage-bookings-section">
                <h2>All Bookings</h2>
                <div className="manage-bookings-list">
                  {otherBookings.map((booking) => (
                    <div key={booking.id} className="manage-booking-card">
                      <div className="manage-booking-info">
                        <h3>{booking.hotelName}</h3>
                        <div className="manage-booking-details">
                          <div>
                            <strong>Check-in:</strong>{' '}
                            {formatDateReadable(booking.checkInDate)}
                          </div>
                          <div>
                            <strong>Check-out:</strong>{' '}
                            {formatDateReadable(booking.checkOutDate)}
                          </div>
                          <div>
                            <strong>Guests:</strong> {booking.guests}
                          </div>
                          <div>
                            <strong>Status:</strong>{' '}
                            <span
                              className={`badge ${
                                booking.status === 'accepted'
                                  ? 'badge-success'
                                  : 'badge-danger'
                              }`}
                            >
                              {booking.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ManageBookings;

