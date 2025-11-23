import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useIsEnterprise } from '../../hooks/useRole';
import {
  getHotelsByOwner,
  deleteHotel,
  Hotel,
} from '../../firebase/hotels';
import { formatDateReadable } from '../../utils/formatDate';
import './ManageHotels.css';

const ManageHotels = () => {
  const { user, loading: authLoading } = useAuth();
  const isEnterprise = useIsEnterprise();
  const navigate = useNavigate();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (!user || !isEnterprise) {
        navigate('/hotels');
      } else {
        loadHotels();
      }
    }
  }, [user, isEnterprise, authLoading, navigate]);

  const loadHotels = async () => {
    if (!user) return;
    setLoading(true);
    try {
      console.log('Loading hotels for owner:', user.uid);
      const userHotels = await getHotelsByOwner(user.uid);
      console.log('Loaded hotels:', userHotels.length, userHotels);
      setHotels(userHotels);
    } catch (error: any) {
      console.error('Error loading hotels:', error);
      if (error.code === 'failed-precondition') {
        alert('Database index missing. Please check the browser console for the index creation link.');
      } else {
        alert('Failed to load hotels. Please check console for details.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (hotelId: string, imageUrls: string[]) => {
    if (!window.confirm('Are you sure you want to delete this hotel?')) {
      return;
    }

    try {
      await deleteHotel(hotelId, imageUrls);
      setHotels((prev) => prev.filter((h) => h.id !== hotelId));
    } catch (error) {
      console.error('Error deleting hotel:', error);
      alert('Failed to delete hotel. Please try again.');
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
      <div className="manage-hotels-page">
        <div className="manage-hotels-header">
          <h1 className="page-title">Manage Hotels</h1>
          <Link to="/manage-hotels/new" className="btn btn-primary">
            Add New Hotel
          </Link>
        </div>

        {hotels.length === 0 ? (
          <div className="manage-hotels-empty">
            <p>You haven't added any hotels yet.</p>
            <Link to="/manage-hotels/new" className="btn btn-primary">
              Add Your First Hotel
            </Link>
          </div>
        ) : (
          <div className="manage-hotels-list">
            {hotels.map((hotel) => (
              <div key={hotel.id} className="manage-hotel-card">
                <div className="manage-hotel-image">
                  {hotel.images && hotel.images.length > 0 ? (
                    <img src={hotel.images[0]} alt={hotel.name} />
                  ) : (
                    <div className="manage-hotel-image-placeholder">No Image</div>
                  )}
                </div>
                <div className="manage-hotel-info">
                  <h3>{hotel.name}</h3>
                  <p className="manage-hotel-description">
                    {hotel.description.length > 150
                      ? `${hotel.description.substring(0, 150)}...`
                      : hotel.description}
                  </p>
                  <div className="manage-hotel-details">
                    <span>${hotel.pricePerNight}/night</span>
                    <span>Max Guests: {hotel.maxGuests}</span>
                    <span>Rooms: {hotel.availableRooms}</span>
                    <span className={`badge ${
                      hotel.approved ? 'badge-success' : 'badge-warning'
                    }`}>
                      {hotel.approved ? 'Approved' : 'Pending Approval'}
                    </span>
                  </div>
                  <div className="manage-hotel-meta">
                    Created: {formatDateReadable(hotel.createdAt.toDate().toISOString())}
                  </div>
                </div>
                <div className="manage-hotel-actions">
                  <Link
                    to={`/manage-hotels/edit/${hotel.id}`}
                    className="btn btn-outline"
                  >
                    Edit
                  </Link>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleDelete(hotel.id, hotel.images)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageHotels;

