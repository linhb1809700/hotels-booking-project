import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useIsAdmin } from '../../hooks/useRole';
import { getAllHotels, approveHotel, getHotelById, deleteHotel, Hotel } from '../../firebase/hotels';
import { createNotification } from '../../firebase/notifications';
import { formatDateReadable } from '../../utils/formatDate';
import './Admin.css';

const AdminHotels = () => {
  const { user, loading: authLoading } = useAuth();
  const isAdmin = useIsAdmin();
  const navigate = useNavigate();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (!user || !isAdmin) {
        navigate('/hotels');
      } else {
        loadHotels();
      }
    }
  }, [user, isAdmin, authLoading, navigate]);

  const loadHotels = async () => {
    setLoading(true);
    try {
      const allHotels = await getAllHotels();
      setHotels(allHotels);
    } catch (error) {
      console.error('Error loading hotels:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (hotelId: string, approved: boolean) => {
    try {
      // Get hotel data to find owner
      const hotel = await getHotelById(hotelId);
      if (!hotel) {
        alert('Hotel not found.');
        return;
      }

      console.log('Approving hotel:', hotelId, 'Owner:', hotel.ownerId);

      // Update hotel approval status
      await approveHotel(hotelId, approved);
      console.log('Hotel approval status updated');

      // Send notification to hotel owner (separate try-catch to ensure approval still works)
      try {
        await createNotification(
          hotel.ownerId,
          `Your hotel "${hotel.name}" has been approved and is now visible to users!`,
          'admin'
        );
        console.log('Approval notification sent to owner:', hotel.ownerId);
      } catch (notifError: any) {
        console.error('Failed to send notification (but hotel was approved):', notifError);
        // Don't fail the whole operation if notification fails
      }

      // Reload hotels to reflect changes
      await loadHotels();
      
      alert('Hotel approved successfully! Notification sent to owner.');
    } catch (error: any) {
      console.error('Error approving hotel:', error);
      alert(`Failed to update hotel approval: ${error.message || 'Unknown error'}. Please try again.`);
    }
  };

  const handleDelete = async (hotelId: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this hotel? This action cannot be undone.')) {
      return;
    }

    try {
      // Get hotel data to find owner and images
      const hotel = await getHotelById(hotelId);
      if (!hotel) {
        alert('Hotel not found.');
        return;
      }

      console.log('Deleting hotel:', hotelId, 'Owner:', hotel.ownerId);

      // Actually delete the hotel document and images
      await deleteHotel(hotelId, hotel.images || []);
      console.log('Hotel deleted successfully');

      // Send notification to hotel owner (separate try-catch to ensure deletion still works)
      try {
        await createNotification(
          hotel.ownerId,
          `Your hotel "${hotel.name}" has been permanently deleted by an admin.`,
          'admin'
        );
        console.log('Deletion notification sent to owner:', hotel.ownerId);
      } catch (notifError: any) {
        console.error('Failed to send notification (but hotel was deleted):', notifError);
        // Don't fail the whole operation if notification fails
      }

      // Reload hotels to reflect changes
      await loadHotels();
      
      alert('Hotel deleted successfully!');
    } catch (error: any) {
      console.error('Error deleting hotel:', error);
      alert(`Failed to delete hotel: ${error.message || 'Unknown error'}. Please try again.`);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  // Filter hotels: pending are those where approved is false or undefined
  const pendingHotels = hotels.filter((h) => h.approved !== true);
  const approvedHotels = hotels.filter((h) => h.approved === true);

  return (
    <div className="container">
      <div className="admin-page">
        <h1 className="page-title">Manage Hotels</h1>

        {hotels.length === 0 ? (
          <div className="admin-empty">
            <p>No hotels found.</p>
          </div>
        ) : (
          <>
            {pendingHotels.length > 0 && (
              <div className="admin-section">
                <h2>Pending Approval ({pendingHotels.length})</h2>
                <div className="admin-hotels-list">
                  {pendingHotels.map((hotel) => (
                    <div key={hotel.id} className="admin-hotel-card">
                      <div className="admin-hotel-image">
                        {hotel.images && hotel.images.length > 0 ? (
                          <img src={hotel.images[0]} alt={hotel.name} />
                        ) : (
                          <div className="admin-hotel-image-placeholder">No Image</div>
                        )}
                      </div>
                      <div className="admin-hotel-info">
                        <h3>{hotel.name}</h3>
                        <p>{hotel.description}</p>
                        <div className="admin-hotel-details">
                          <span>${hotel.pricePerNight}/night</span>
                          <span>Max Guests: {hotel.maxGuests}</span>
                          <span>Rooms: {hotel.availableRooms}</span>
                          <span>
                            Created:{' '}
                            {formatDateReadable(
                              hotel.createdAt.toDate().toISOString()
                            )}
                          </span>
                        </div>
                      </div>
                      <div className="admin-hotel-actions">
                        <button
                          className="btn btn-success"
                          onClick={() => handleApprove(hotel.id, true)}
                        >
                          Approve
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDelete(hotel.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {approvedHotels.length > 0 && (
              <div className="admin-section">
                <h2>Approved Hotels ({approvedHotels.length})</h2>
                <div className="admin-hotels-list">
                  {approvedHotels.map((hotel) => (
                    <div key={hotel.id} className="admin-hotel-card">
                      <div className="admin-hotel-image">
                        {hotel.images && hotel.images.length > 0 ? (
                          <img src={hotel.images[0]} alt={hotel.name} />
                        ) : (
                          <div className="admin-hotel-image-placeholder">No Image</div>
                        )}
                      </div>
                      <div className="admin-hotel-info">
                        <h3>{hotel.name}</h3>
                        <p>{hotel.description}</p>
                        <div className="admin-hotel-details">
                          <span>${hotel.pricePerNight}/night</span>
                          <span>Max Guests: {hotel.maxGuests}</span>
                          <span>Rooms: {hotel.availableRooms}</span>
                        </div>
                      </div>
                      <div className="admin-hotel-actions">
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDelete(hotel.id)}
                        >
                          Delete
                        </button>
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

export default AdminHotels;

