# Firebase Setup Guide

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or "Create a project"
3. Enter a project name (e.g., "hotel-booking-platform")
4. Follow the setup wizard

## Step 2: Get Your Firebase Configuration

1. In Firebase Console, click the **gear icon** ⚙️ next to "Project Overview"
2. Select **"Project settings"**
3. Scroll down to **"Your apps"** section
4. Click the **Web icon** `</>` to add a web app
5. Register your app (give it a name like "Hotel Booking Web")
6. Copy the `firebaseConfig` object values

## Step 3: Update .env File

1. Open the `.env` file in the project root
2. Replace the placeholder values with your actual Firebase config:

```env
VITE_FIREBASE_API_KEY=AIzaSy... (your actual API key)
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789 (your actual sender ID)
VITE_FIREBASE_APP_ID=1:123456789:web:abc123 (your actual app ID)
```

## Step 4: Enable Firebase Services

### Enable Authentication

1. In Firebase Console, go to **Build** > **Authentication**
2. Click **"Get started"**
3. Go to **"Sign-in method"** tab
4. Enable **"Email/Password"** provider
5. Click **"Save"**

### Create Firestore Database

1. Go to **Build** > **Firestore Database**
2. Click **"Create database"**
3. Choose **"Start in test mode"** (we'll add security rules later)
4. Select a location (choose closest to your users)
5. Click **"Enable"**

### Enable Storage

1. Go to **Build** > **Storage**
2. Click **"Get started"**
3. Choose **"Start in test mode"** (we'll add security rules later)
4. Select the same location as Firestore
5. Click **"Done"**

## Step 5: Set Up Firestore Security Rules

1. Go to **Firestore Database** > **Rules** tab
2. Replace with these rules (for development - update for production):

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
      // Allow users to read their own notifications
      allow read: if request.auth != null &&
        request.auth.uid == resource.data.toUserId;

      // Allow any authenticated user to create notifications (needed for booking notifications, admin notifications)
      allow create: if request.auth != null;

      // Allow users to update their own notifications (mark as read)
      allow update: if request.auth != null &&
        request.auth.uid == resource.data.toUserId;
    }
  }
}
```

3. Click **"Publish"**

## Step 6: Set Up Storage Security Rules

1. Go to **Storage** > **Rules** tab
2. Replace with these rules:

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

3. Click **"Publish"**

## Step 7: Create Indexes in Firestore (Important!)

1. Go to **Firestore Database** > **Indexes** tab
2. Click **"Create Index"**
3. Create these indexes:

**Index 1:**

- Collection ID: `hotels`
- Fields: `approved` (Ascending), `createdAt` (Descending)
- Query scope: Collection

**Index 2:**

- Collection ID: `bookings`
- Fields: `userId` (Ascending), `createdAt` (Descending)
- Query scope: Collection

**Index 3:**

- Collection ID: `bookings`
- Fields: `enterpriseId` (Ascending), `createdAt` (Descending)
- Query scope: Collection

**Index 4:**

- Collection ID: `notifications`
- Fields: `toUserId` (Ascending), `createdAt` (Descending)
- Query scope: Collection

## Step 8: Create Your First Admin User

1. Run the app: `npm run dev`
2. Register a new user through the app
3. Go to Firebase Console > Firestore Database
4. Find the user document in the `users` collection
5. Click on it and edit the `role` field
6. Change `role` from `"user"` to `"admin"`
7. Save the changes

## Step 9: Test the Application

1. Run: `npm run dev`
2. Open http://localhost:5173
3. Register a new account
4. Try logging in
5. Navigate through the app

## Troubleshooting

- **Error: "Firebase: Error (auth/invalid-api-key)"**: Check your `.env` file values
- **Error: "Missing or insufficient permissions"**: Check your Firestore security rules
- **Images not uploading**: Check Storage rules and make sure Storage is enabled
- **Can't query hotels**: Create the Firestore indexes mentioned above

## Next Steps

Once Firebase is configured, you can:

- Start the dev server: `npm run dev`
- Build for production: `npm run build`
- Test locally: `npm run preview`
