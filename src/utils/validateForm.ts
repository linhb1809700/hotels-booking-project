/**
 * Validate email format
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate phone number (basic validation)
 */
export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
};

/**
 * Validate password strength
 */
export const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};

/**
 * Validate form fields
 */
export interface ValidationErrors {
  [key: string]: string;
}

export const validateRegisterForm = (
  name: string,
  email: string,
  phone: string,
  password: string,
  confirmPassword: string
): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!name.trim()) {
    errors.name = 'Name is required';
  }

  if (!email.trim()) {
    errors.email = 'Email is required';
  } else if (!validateEmail(email)) {
    errors.email = 'Invalid email format';
  }

  if (!phone.trim()) {
    errors.phone = 'Phone is required';
  } else if (!validatePhone(phone)) {
    errors.phone = 'Invalid phone number';
  }

  if (!password) {
    errors.password = 'Password is required';
  } else if (!validatePassword(password)) {
    errors.password = 'Password must be at least 6 characters';
  }

  if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return errors;
};

export const validateLoginForm = (email: string, password: string): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!email.trim()) {
    errors.email = 'Email is required';
  } else if (!validateEmail(email)) {
    errors.email = 'Invalid email format';
  }

  if (!password) {
    errors.password = 'Password is required';
  }

  return errors;
};

export const validateHotelForm = (
  name: string,
  description: string,
  pricePerNight: number,
  maxGuests: number,
  availableRooms: number,
  images: string[]
): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!name.trim()) {
    errors.name = 'Hotel name is required';
  }

  if (!description.trim()) {
    errors.description = 'Description is required';
  } else if (description.length < 50) {
    errors.description = 'Description must be at least 50 characters';
  }

  if (!pricePerNight || pricePerNight <= 0) {
    errors.pricePerNight = 'Price must be greater than 0';
  }

  if (!maxGuests || maxGuests <= 0) {
    errors.maxGuests = 'Max guests must be greater than 0';
  }

  if (!availableRooms || availableRooms <= 0) {
    errors.availableRooms = 'Available rooms must be greater than 0';
  }

  if (images.length === 0) {
    errors.images = 'At least one image is required';
  }

  return errors;
};

export const validateBookingForm = (
  checkInDate: string,
  checkOutDate: string,
  guests: number
): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!checkInDate) {
    errors.checkInDate = 'Check-in date is required';
  }

  if (!checkOutDate) {
    errors.checkOutDate = 'Check-out date is required';
  }

  if (checkInDate && checkOutDate) {
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    
    if (checkOut <= checkIn) {
      errors.checkOutDate = 'Check-out date must be after check-in date';
    }
  }

  if (!guests || guests <= 0) {
    errors.guests = 'Number of guests must be greater than 0';
  }

  return errors;
};

export const validateChangePasswordForm = (
  currentPassword: string,
  newPassword: string,
  confirmPassword: string
): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!currentPassword) {
    errors.currentPassword = 'Current password is required';
  }

  if (!newPassword) {
    errors.newPassword = 'New password is required';
  } else if (!validatePassword(newPassword)) {
    errors.newPassword = 'Password must be at least 6 characters';
  } else if (currentPassword && newPassword === currentPassword) {
    errors.newPassword = 'New password must be different from current password';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your new password';
  } else if (newPassword !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return errors;
};
