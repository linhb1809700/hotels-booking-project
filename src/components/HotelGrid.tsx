import { Hotel } from '../firebase/hotels';
import HotelCard from './HotelCard';
import './HotelGrid.css';

interface HotelGridProps {
  hotels: Hotel[];
  loading?: boolean;
}

const HotelGrid = ({ hotels, loading }: HotelGridProps) => {
  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (hotels.length === 0) {
    return (
      <div className="hotel-grid-empty">
        <p>No hotels found.</p>
      </div>
    );
  }

  return (
    <div className="hotel-grid">
      {hotels.map((hotel) => (
        <HotelCard key={hotel.id} hotel={hotel} />
      ))}
    </div>
  );
};

export default HotelGrid;

