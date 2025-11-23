# Firestore Indexes Guide

## Important: Which Queries Need Indexes?

### ✅ NO INDEX NEEDED (Automatic Single-Field Indexes)

Firestore automatically creates single-field indexes for these queries:

1. **Get Admin Users** - `where('role', '==', 'admin')`
   - ✅ Works automatically - NO INDEX NEEDED
   - Don't try to create an index for this!

2. **Get Hotels by Owner** - `where('ownerId', '==', ownerId)` (without orderBy)
   - ✅ Works automatically - NO INDEX NEEDED

3. **Get Approved Hotels** - `where('approved', '==', true)` (without orderBy)
   - ✅ Works automatically - NO INDEX NEEDED

### ⚠️ INDEX REQUIRED (Composite Indexes)

These queries combine `where` and `orderBy` on different fields, requiring composite indexes:

1. **Get Notifications** - `where('toUserId', '==', userId)` + `orderBy('createdAt', 'desc')`
   - ⚠️ **REQUIRES INDEX**: Collection `notifications`, Fields: `toUserId` (Ascending), `createdAt` (Descending)

2. **Get Hotels (with pagination)** - `where('approved', '==', true)` + `orderBy('createdAt', 'desc')`
   - ⚠️ **REQUIRES INDEX**: Collection `hotels`, Fields: `approved` (Ascending), `createdAt` (Descending)

3. **Get Hotels by Owner (with sorting)** - `where('ownerId', '==', ownerId)` + `orderBy('createdAt', 'desc')`
   - ⚠️ **REQUIRES INDEX**: Collection `hotels`, Fields: `ownerId` (Ascending), `createdAt` (Descending)

4. **Get Bookings** - `where('userId', '==', userId)` + `orderBy('createdAt', 'desc')`
   - ⚠️ **REQUIRES INDEX**: Collection `bookings`, Fields: `userId` (Ascending), `createdAt` (Descending)

5. **Get Bookings by Enterprise** - `where('enterpriseId', '==', enterpriseId)` + `orderBy('createdAt', 'desc')`
   - ⚠️ **REQUIRES INDEX**: Collection `bookings`, Fields: `enterpriseId` (Ascending), `createdAt` (Descending)

## How to Create Required Indexes

### Method 1: Automatic Link (Recommended)

1. Run the app and perform an action that triggers the query
2. Check the browser console (F12) for an error message
3. If the index is missing, Firebase will show an error with a clickable link
4. Click the link to automatically create the index
5. Wait a few minutes for the index to build

### Method 2: Manual Creation

1. Go to Firebase Console → Firestore Database → Indexes
2. Click "Create Index"
3. Fill in the details:

**For Notifications:**
- Collection ID: `notifications`
- Fields to index:
  - Field 1: `toUserId` (Ascending)
  - Field 2: `createdAt` (Descending)
- Query scope: Collection
- Click "Create"

**For Hotels (Approved List):**
- Collection ID: `hotels`
- Fields to index:
  - Field 1: `approved` (Ascending)
  - Field 2: `createdAt` (Descending)
- Query scope: Collection
- Click "Create"

**For Hotels (By Owner):**
- Collection ID: `hotels`
- Fields to index:
  - Field 1: `ownerId` (Ascending)
  - Field 2: `createdAt` (Descending)
- Query scope: Collection
- Click "Create"

**For Bookings (By User):**
- Collection ID: `bookings`
- Fields to index:
  - Field 1: `userId` (Ascending)
  - Field 2: `createdAt` (Descending)
- Query scope: Collection
- Click "Create"

**For Bookings (By Enterprise):**
- Collection ID: `bookings`
- Fields to index:
  - Field 1: `enterpriseId` (Ascending)
  - Field 2: `createdAt` (Descending)
- Query scope: Collection
- Click "Create"

## Fallback Queries

The code now includes fallback queries that work without indexes. These:
- Get all documents matching the `where` clause
- Sort the results client-side (in JavaScript)
- Work immediately but may be slower for large datasets

## When You See "Index Not Necessary"

If Firebase shows "this index is not necessary", it means:
- The query only uses single-field queries (like `where('role', '==', 'admin')`)
- Firestore automatically handles these - no manual index needed
- You can ignore this message and continue

## Troubleshooting

**Q: Why can't I create an index for `role`?**
- A: Single-field equality queries don't need indexes. Firestore handles them automatically. Don't create one.

**Q: I see errors about missing indexes.**
- A: Use the automatic link from the error message, or create the composite index manually using Method 2 above.

**Q: The fallback query is too slow.**
- A: Create the proper composite index for better performance. Fallbacks are just for getting things working quickly.

**Q: How long does index creation take?**
- A: Usually 1-5 minutes for small collections. Larger collections may take longer.

