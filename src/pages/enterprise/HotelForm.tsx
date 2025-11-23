import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useIsEnterprise } from '../../hooks/useRole';
import {
  getHotelById,
  createHotel,
  updateHotel,
  uploadHotelImage,
  Hotel,
} from '../../firebase/hotels';
import { notifyAllAdmins } from '../../firebase/notifications';
import { validateHotelForm } from '../../utils/validateForm';
import ImageUploader from '../../components/ImageUploader';
import './HotelForm.css';

const HotelForm = () => {
  const { id } = useParams<{ id?: string }>();
  const { user, userData, loading: authLoading } = useAuth();
  const isEnterprise = useIsEnterprise();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [pricePerNight, setPricePerNight] = useState(0);
  const [maxGuests, setMaxGuests] = useState(1);
  const [availableRooms, setAvailableRooms] = useState(1);
  const [images, setImages] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState<string[]>([]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading) {
      if (!user || !isEnterprise) {
        navigate('/hotels');
      } else if (isEdit && id) {
        loadHotel();
      }
    }
  }, [user, isEnterprise, authLoading, navigate, isEdit, id]);

  const loadHotel = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const hotel = await getHotelById(id);
      if (hotel && hotel.ownerId === user?.uid) {
        setName(hotel.name);
        setDescription(hotel.description);
        setPricePerNight(hotel.pricePerNight);
        setMaxGuests(hotel.maxGuests);
        setAvailableRooms(hotel.availableRooms);
        setImages(hotel.images || []);
      } else {
        navigate('/manage-hotels');
      }
    } catch (error) {
      console.error('Error loading hotel:', error);
      setError('Failed to load hotel.');
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = async (newImages: string[]) => {
    if (!user || !id) {
      // For new hotels, just store base64 images temporarily
      setImages(newImages);
      return;
    }

    // For existing hotels, upload new images
    const newImageFiles = newImages.slice(images.length);
    if (newImageFiles.length === 0) {
      setImages(newImages);
      return;
    }

    setUploadingImages([...uploadingImages, ...newImageFiles]);
    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < newImageFiles.length; i++) {
        // Convert base64 to File
        const base64Data = newImageFiles[i];
        const response = await fetch(base64Data);
        const blob = await response.blob();
        const file = new File([blob], `image-${i}.jpg`, { type: 'image/jpeg' });
        
        const url = await uploadHotelImage(id, file, images.length + i);
        uploadedUrls.push(url);
      }
      setImages([...images, ...uploadedUrls]);
    } catch (error) {
      console.error('Error uploading images:', error);
      setError('Failed to upload some images.');
    } finally {
      setUploadingImages([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setError('');
    setErrors({});

    const validationErrors = validateHotelForm(
      name,
      description,
      pricePerNight,
      maxGuests,
      availableRooms,
      images
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      if (isEdit && id) {
        // Upload any new base64 images first
        let finalImages = images;
        const base64Images = images.filter((img) => img.startsWith('data:'));
        if (base64Images.length > 0) {
          const uploadedUrls: string[] = [];
          for (let i = 0; i < base64Images.length; i++) {
            const base64Data = base64Images[i];
            const response = await fetch(base64Data);
            const blob = await response.blob();
            const file = new File([blob], `image-${i}.jpg`, { type: 'image/jpeg' });
            const url = await uploadHotelImage(id, file, i);
            uploadedUrls.push(url);
          }
          finalImages = uploadedUrls;
        }

        await updateHotel(id, {
          name,
          description,
          pricePerNight,
          maxGuests,
          availableRooms,
          images: finalImages,
        });
        alert('Hotel updated successfully!');
      } else {
        // For new hotels, we'll need to create first, then upload images
        // This is a simplified version - in production, you'd want to handle this better
        const hotelId = await createHotel(user.uid, {
          name,
          description,
          pricePerNight,
          maxGuests,
          availableRooms,
          images: [], // Will be updated after upload
        });

        // Upload images
        const uploadedUrls: string[] = [];
        for (let i = 0; i < images.length; i++) {
          const base64Data = images[i];
          const response = await fetch(base64Data);
          const blob = await response.blob();
          const file = new File([blob], `image-${i}.jpg`, { type: 'image/jpeg' });
          const url = await uploadHotelImage(hotelId, file, i);
          uploadedUrls.push(url);
        }

        // Update hotel with image URLs
        await updateHotel(hotelId, { images: uploadedUrls });

          // Notify all admins about the new hotel submission
        try {
          const ownerName = userData?.name || 'an enterprise';
          await notifyAllAdmins(`New hotel "${name}" submitted for approval by ${ownerName}. Please review it.`);
          console.log('Admin notifications sent successfully');
        } catch (notifError: any) {
          console.error('Failed to send admin notifications (but hotel was created):', notifError);
          // Don't fail the whole operation if notification fails
        }

        alert('Hotel created successfully! It will be reviewed by an admin.');
      }
      navigate('/manage-hotels');
    } catch (err: any) {
      setError(err.message || 'Failed to save hotel. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || (isEdit && loading)) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="hotel-form-page">
        <h1 className="page-title">
          {isEdit ? 'Edit Hotel' : 'Add New Hotel'}
        </h1>

        <div className="hotel-form-card">
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="hotel-form">
            <div className="form-group">
              <label htmlFor="name" className="form-label">
                Hotel Name
              </label>
              <input
                type="text"
                id="name"
                className={`form-input ${errors.name ? 'form-input-error' : ''}`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              {errors.name && <div className="form-error">{errors.name}</div>}
            </div>

            <div className="form-group">
              <label htmlFor="description" className="form-label">
                Description
              </label>
              <textarea
                id="description"
                className={`form-textarea ${
                  errors.description ? 'form-input-error' : ''
                }`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={6}
                required
              />
              {errors.description && (
                <div className="form-error">{errors.description}</div>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="pricePerNight" className="form-label">
                  Price Per Night ($)
                </label>
                <input
                  type="number"
                  id="pricePerNight"
                  className={`form-input ${
                    errors.pricePerNight ? 'form-input-error' : ''
                  }`}
                  value={pricePerNight}
                  onChange={(e) => setPricePerNight(Number(e.target.value))}
                  min="0"
                  step="0.01"
                  required
                />
                {errors.pricePerNight && (
                  <div className="form-error">{errors.pricePerNight}</div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="maxGuests" className="form-label">
                  Max Guests
                </label>
                <input
                  type="number"
                  id="maxGuests"
                  className={`form-input ${
                    errors.maxGuests ? 'form-input-error' : ''
                  }`}
                  value={maxGuests}
                  onChange={(e) => setMaxGuests(Number(e.target.value))}
                  min="1"
                  required
                />
                {errors.maxGuests && (
                  <div className="form-error">{errors.maxGuests}</div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="availableRooms" className="form-label">
                  Available Rooms
                </label>
                <input
                  type="number"
                  id="availableRooms"
                  className={`form-input ${
                    errors.availableRooms ? 'form-input-error' : ''
                  }`}
                  value={availableRooms}
                  onChange={(e) => setAvailableRooms(Number(e.target.value))}
                  min="1"
                  required
                />
                {errors.availableRooms && (
                  <div className="form-error">{errors.availableRooms}</div>
                )}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Images</label>
              <ImageUploader
                images={images}
                onImagesChange={handleImageChange}
                maxImages={5}
              />
              {errors.images && (
                <div className="form-error">{errors.images}</div>
              )}
            </div>

            <div className="hotel-form-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => navigate('/manage-hotels')}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving || uploadingImages.length > 0}
              >
                {saving
                  ? 'Saving...'
                  : uploadingImages.length > 0
                  ? 'Uploading Images...'
                  : isEdit
                  ? 'Update Hotel'
                  : 'Create Hotel'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default HotelForm;

