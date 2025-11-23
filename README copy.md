# Hotel Booking Platform

A complete hotel booking platform built with React + Vite + TypeScript and Firebase.

## Features

### User Roles
- **User**: Search and book hotels, view booking history, receive notifications
- **Enterprise**: Manage hotels, handle booking requests, view notifications
- **Admin**: Approve hotels, manage users, send global notifications

### Core Features
- Firebase Authentication (email + password)
- Firestore Database for hotels, bookings, users, and notifications
- Firebase Storage for hotel images and user avatars
- Role-based routing and access control
- Hotel search with filters (price, guests, dates)
- Booking request system
- Notification system
- Responsive design

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Firebase Setup
1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication (Email/Password)
3. Create a Firestore Database
4. Enable Storage
5. Copy your Firebase configuration
6. Create a `.env` file in the root directory:

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=your-app-id
```

### 3. Firestore Security Rules
Set up your Firestore security rules. Here's a basic example:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Hotels collection
    match /hotels/{hotelId} {
      allow read: if resource.data.approved == true || request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
        (request.auth.uid == resource.data.ownerId || 
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
    }
    
    // Bookings collection
    match /bookings/{bookingId} {
      allow read: if request.auth != null && 
        (request.auth.uid == resource.data.userId || 
         request.auth.uid == resource.data.enterpriseId);
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
        request.auth.uid == resource.data.enterpriseId;
    }
    
    // Notifications collection
    match /notifications/{notificationId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.toUserId;
    }
  }
}
```

### 4. Storage Security Rules
Set up your Storage security rules:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /avatars/{userId}/{fileName} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /hotels/{hotelId}/{fileName} {
      allow read: if true;
      allow write: if request.auth != null;
      allow delete: if request.auth != null;
    }
  }
}
```

### 5. Create Admin User
To create an admin user, you'll need to manually update the user's role in Firestore:
1. Register a user normally
2. Go to Firestore Console
3. Find the user in the `users` collection
4. Update the `role` field to `"admin"`

### 6. Run the Development Server
```bash
npm run dev
```

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── Navbar.tsx
│   ├── HotelCard.tsx
│   ├── HotelGrid.tsx
│   ├── FilterBar.tsx
│   ├── ImageUploader.tsx
│   └── ProtectedRoute.tsx
├── pages/              # Page components
│   ├── Login.tsx
│   ├── Register.tsx
│   ├── Dashboard.tsx
│   ├── Hotels.tsx
│   ├── HotelDetail.tsx
│   ├── Profile.tsx
│   ├── Notifications.tsx
│   ├── enterprise/     # Enterprise pages
│   │   ├── ManageHotels.tsx
│   │   └── ManageBookings.tsx
│   └── admin/          # Admin pages
│       ├── AdminUsers.tsx
│       ├── AdminHotels.tsx
│       └── AdminNotifications.tsx
├── firebase/           # Firebase service modules
│   ├── config.ts
│   ├── auth.ts
│   ├── hotels.ts
│   ├── bookings.ts
│   └── notifications.ts
├── hooks/              # Custom React hooks
│   ├── useAuth.ts
│   └── useRole.ts
├── utils/              # Utility functions
│   ├── formatDate.ts
│   └── validateForm.ts
└── styles/             # Global styles
    └── global.css
```

## Available Routes

- `/` - Redirects to `/hotels`
- `/login` - Login page
- `/register` - Registration page
- `/dashboard` - Role-based dashboard redirect
- `/hotels` - Hotel listing (all users)
- `/hotel/:id` - Hotel detail page
- `/profile` - User profile (authenticated)
- `/notifications` - Notifications (authenticated)
- `/manage-hotels` - Manage hotels (enterprise only)
- `/manage-bookings` - Manage bookings (enterprise only)
- `/admin/users` - Manage users (admin only)
- `/admin/hotels` - Manage hotels (admin only)
- `/admin/notifications` - Send notifications (admin only)

## Technologies Used

- React 19
- TypeScript
- Vite
- React Router v6
- Firebase v10+
  - Authentication
  - Firestore
  - Storage

## License

MIT
