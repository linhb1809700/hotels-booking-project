# Firestore Security Rules Fix

## Problem
When a user tries to create a booking, they get "Missing or insufficient permissions" error.

## Root Cause
The notification security rules only allow users to create notifications for themselves, but when creating a booking, the system tries to create a notification for the enterprise owner (a different user).

## Solution
Update your Firestore Security Rules to allow authenticated users to create notifications for other users (needed for booking notifications and admin notifications).

## Updated Firestore Rules

Go to **Firebase Console** → **Firestore Database** → **Rules** tab and replace your rules with this:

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
    
    // Notifications collection - FIXED
    match /notifications/{notificationId} {
      // Allow users to read their own notifications
      allow read: if request.auth != null && 
        request.auth.uid == resource.data.toUserId;
      
      // Allow any authenticated user to create notifications (for booking notifications, admin notifications, etc.)
      allow create: if request.auth != null;
      
      // Allow users to update their own notifications (mark as read)
      allow update: if request.auth != null && 
        request.auth.uid == resource.data.toUserId;
      
      // Don't allow delete (optional - you can remove this if you want to allow deletion)
      allow delete: if false;
    }
  }
}
```

## Changes Made

**Before (broken):**
```javascript
match /notifications/{notificationId} {
  allow read, write: if request.auth != null && 
    request.auth.uid == resource.data.toUserId;
}
```

**After (fixed):**
```javascript
match /notifications/{notificationId} {
  allow read: if request.auth != null && 
    request.auth.uid == resource.data.toUserId;
  allow create: if request.auth != null;  // ✅ Any authenticated user can create
  allow update: if request.auth != null && 
    request.auth.uid == resource.data.toUserId;  // ✅ Only owner can update
  allow delete: if false;  // ✅ Prevent deletion
}
```

## Why This Fix Works

1. **Create**: Any authenticated user can create notifications. This allows:
   - Users to create booking notifications for enterprise owners
   - Admins to create global notifications for any user
   - System notifications

2. **Read**: Users can only read their own notifications (unchanged)

3. **Update**: Users can only update (mark as read) their own notifications (unchanged)

4. **Delete**: Notifications cannot be deleted (optional security measure)

## Steps to Apply

1. Copy the updated rules above
2. Go to Firebase Console → Firestore Database → Rules
3. Paste the updated rules
4. Click **"Publish"**
5. Wait a few seconds for the rules to update
6. Try creating a booking again

## Test

After updating the rules:
1. Log in as a user
2. Go to a hotel detail page
3. Fill in booking details
4. Click "Request Booking"
5. Should work without permission errors!

