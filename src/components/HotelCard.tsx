import { Link } from 'react-router-dom';
import { Hotel } from '../firebase/hotels';
import './HotelCard.css';

interface HotelCardProps {
  hotel: Hotel;
}

const HotelCard = ({ hotel }: HotelCardProps) => {
  return (
    <Link to={`/hotel/${hotel.id}`} className="hotel-card">
      <div className="hotel-card-image">
        {hotel.images && hotel.images.length > 0 ? (
          <img src={hotel.images[0]} alt={hotel.name} />
        ) : (
          <div className="hotel-card-image-placeholder">No Image</div>
        )}
      </div>
      <div className="hotel-card-body">
        <h3 className="hotel-card-name">{hotel.name}</h3>
        <p className="hotel-card-description">
          {hotel.description.length > 100
            ? `${hotel.description.substring(0, 100)}...`
            : hotel.description}
        </p>
        <div className="hotel-card-details">
          <div className="hotel-card-detail">
            <span className="hotel-card-label">Price:</span>
            <span className="hotel-card-value">${hotel.pricePerNight}/night</span>
          </div>
          <div className="hotel-card-detail">
            <span className="hotel-card-label">Max Guests:</span>
            <span className="hotel-card-value">{hotel.maxGuests}</span>
          </div>
          <div className="hotel-card-detail">
            <span className="hotel-card-label">Rooms:</span>
            <span className="hotel-card-value">{hotel.availableRooms}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default HotelCard;

