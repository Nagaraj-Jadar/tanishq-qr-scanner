# Local Testing Guide (Without Backend)

## 🎯 Goal
Test the QR ID extraction fix locally without needing the backend server or actually uploading videos.

## 🚀 Quick Start

### Option 1: Debug Mode (Recommended for Testing)

1. **Create `.env.local` file:**
   ```bash
   # In project root
   cp .env.local.example .env.local
   ```

2. **Enable debug mode in `.env.local`:**
   ```env
   VITE_DEBUG_MODE=true
   ```

3. **Start the dev server:**
   ```bash
   pnpm dev
   ```

4. **What happens in debug mode:**
   - ✅ QR ID validation still runs (this is what we're testing!)
   - ✅ All frontend logic executes normally
   - ✅ Video uploads are **mocked** (not sent to server)
   - ✅ Console shows detailed validation info
   - ✅ You see if the qrId is extracted correctly
   - ❌ No actual backend calls made

### Option 2: Console Testing (No Code Changes)

1. **Start dev server normally:**
   ```bash
   pnpm dev
   ```

2. **Open browser console and run tests:**
   ```javascript
   // Import validation utility
   import { isValidGreetingId, extractGreetingId } from './client/lib/validation';
   
   // Test validation
   console.log(isValidGreetingId('GREETING_123')); // Should be true
   console.log(isValidGreetingId('https://...')); // Should be false
   
   // Test extraction
   const qrId = extractGreetingId('https://celebrations.tanishq.co.in/qr?id=GREETING_123');
   console.log(qrId); // Should be 'GREETING_123'
   ```

3. **Check current qrId in app:**
   ```javascript
   // Check what's stored
   console.log(localStorage.getItem('greeting_qrId'));
   console.log(sessionStorage.getItem('greeting_qrId'));
   ```

## 🧪 Testing the Fix (Step by Step)

### Test 1: Manual QR ID Simulation

Open browser console and paste:

```javascript
// Simulate scanning a QR code with embedded greeting ID
const testUrl = 'https://celebrations.tanishq.co.in/qr?id=GREETING_1772426972650';

// Manually extract like the app does
const urlParams = new URLSearchParams(new URL(testUrl).search);
const qrId = urlParams.get('id');

console.log('Extracted qrId:', qrId);
console.log('Format:', qrId); // Should be GREETING_XXXXX (not URL!)

// Store it
localStorage.setItem('greeting_qrId', qrId);

// Verify it's valid
import { isValidGreetingId } from './client/lib/validation';
console.log('Is valid:', isValidGreetingId(qrId));
```

### Test 2: Navigate with QR ID

1. **Manually add qrId to URL:**
   ```
   http://localhost:8080/qr/create-video?qrId=GREETING_1772426972650
   ```

2. **Check console logs:**
   - Should see: `Valid qrId set: GREETING_1772426972650`
   - Should NOT see: URLs or paths

3. **Check storage:**
   ```javascript
   localStorage.getItem('greeting_qrId') // Should be 'GREETING_XXXXX'
   ```

### Test 3: Form Submission (Debug Mode)

1. **Enable debug mode** (see above)
2. Navigate to form with qrId parameter
3. Record a video (or skip if you can)
4. Fill in name and message
5. Click Submit

**Expected Console Output:**
```
🧪 DEBUG MODE: Mocking video upload (not sending to server)
🧪 MOCK VIDEO UPLOAD (Debug Mode)
  ✅ Would upload to: https://celebrations.tanishq.co.in/greetings/GREETING_123/upload
  📝 Form Data: { name: '...', message: '...' }
  ✅ QR ID Validation:
    qrId: 'GREETING_123'
    isValid: true
    format: '✅ Correct format'
    hasUrl: '✅ Clean ID'
```

### Test 4: Invalid ID Rejection

Open console and test:

```javascript
// Try to store an invalid ID (should be rejected)
import { isValidGreetingId } from './client/lib/validation';

// Test various invalid formats
const invalidIds = [
  'https://celebrations.tanishq.co.in/qr/create-video',
  '/qr/create-video',
  'null',
  '',
  'GREETING_ABC',
  'OTHER_123',
];

invalidIds.forEach(id => {
  const valid = isValidGreetingId(id);
  console.log(id, '→', valid); // All should be false
});

// Try to manually store invalid ID
localStorage.setItem('greeting_qrId', 'https://invalid.com');

// Reload page
location.reload();

// Check - should be cleared
console.log(localStorage.getItem('greeting_qrId')); // Should be null
```

## 📊 What You Can Verify Locally

### ✅ Can Test Without Backend:
- QR ID extraction from URLs
- QR ID validation (format checking)
- Storage of valid IDs
- Rejection of invalid IDs
- Cleanup of invalid stored IDs
- Console logging and debugging
- UI flow up to submission

### ❌ Cannot Test Without Backend:
- Actual video upload
- Server-side validation
- Video URL fetching
- Final success/error from API

## 🔍 Key Things to Check

### 1. Check Console Logs
When you navigate with a qrId parameter, you should see:
```
Valid qrId set: GREETING_1772426972650
qrId sources: {
  context: "GREETING_1772426972650",
  url: "GREETING_1772426972650",
  storage: "GREETING_1772426972650",
  final: "GREETING_1772426972650",
  isValid: true
}
```

### 2. Check Storage
```javascript
// Should contain ONLY greeting ID, not URLs
localStorage.getItem('greeting_qrId')     // GREETING_XXXXX
sessionStorage.getItem('greeting_qrId')   // GREETING_XXXXX
```

### 3. Check Form Submission Validation
In debug mode, before the mock upload, you should see:
```
Submitting with qrId: GREETING_XXXXX
```

## 🎯 Success Criteria (Local Testing)

You can be confident the fix works if:

1. ✅ Console shows `GREETING_XXXXX` (not URLs)
2. ✅ Storage contains `GREETING_XXXXX` (not URLs)
3. ✅ Invalid IDs are rejected (check console warnings)
4. ✅ Invalid stored IDs are cleaned on page load
5. ✅ In debug mode, mock upload shows correct API URL
6. ✅ No "Invalid session" errors when qrId is present

## 🚫 When You WILL Need Backend

You'll need the actual backend when:
- Testing the complete upload flow
- Verifying video storage
- Testing greeting retrieval
- Testing share functionality
- Ready for production deployment

## 💡 Pro Tips

### Quick Test Script
Add this to your browser console bookmarks:

```javascript
// Quick validation test
(() => {
  const qrId = localStorage.getItem('greeting_qrId');
  console.group('🔍 QR ID Check');
  console.log('Current qrId:', qrId);
  console.log('Starts with GREETING_:', qrId?.startsWith('GREETING_'));
  console.log('Is numeric suffix:', /^\d+$/.test(qrId?.replace('GREETING_', '') || ''));
  console.log('Has URL:', qrId?.includes('http') || qrId?.includes('/'));
  console.log('✅ Valid:', qrId?.startsWith('GREETING_') && /^\d+$/.test(qrId.replace('GREETING_', '')));
  console.groupEnd();
})();
```

### Debug Mode Toggle
Set up a shortcut to toggle debug mode:

```javascript
// In console
localStorage.setItem('debugMode', 'true');  // Enable
localStorage.setItem('debugMode', 'false'); // Disable
location.reload();
```

## 📝 Summary

**For local testing:**
1. Enable debug mode (`.env.local`)
2. Navigate with qrId parameter
3. Check console logs
4. Check storage values
5. Submit form (gets mocked)
6. Verify qrId format is correct

**The fix is working if:**
- You see `GREETING_XXXXX` everywhere (not URLs)
- Invalid IDs are rejected
- Console shows validation passing
- Mock upload shows correct API URL

The actual upload will fail without backend, but you can still verify that the **qrId extraction and validation** (the bug we fixed) is working correctly!
