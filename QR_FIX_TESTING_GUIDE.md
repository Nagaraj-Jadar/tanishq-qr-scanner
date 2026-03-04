# QR ID Bug Fix - Testing Guide

## ✅ What Was Fixed

### Files Modified:
1. **client/lib/validation.ts** (NEW) - Centralized validation utilities
2. **client/hooks/use-scan.ts** - Updated QR extraction logic
3. **client/contexts/VideoContext.tsx** - Enhanced validation
4. **client/pages/Index.tsx** - Uses validation utility
5. **client/pages/UserForm.tsx** - Added pre-submission validation
6. **client/lib/api.ts** - Enhanced API validation
7. **client/App.tsx** - Added storage cleanup on app load

### Key Improvements:
- ✅ Proper QR ID extraction from URL parameters
- ✅ Validation that qrId matches `GREETING_\d+` format
- ✅ Rejects URLs, paths, and invalid formats
- ✅ Multi-layered validation (context, API, submission)
- ✅ Automatic cleanup of invalid stored IDs

## 🔍 How to Test

### Step 1: Start Dev Server
```bash
pnpm dev
```

### Step 2: Test QR Code Scan Flow
1. Generate a greeting with QR code (if you have access)
2. Scan the QR code with your mobile device
3. **Check browser console** for these logs:
   ```
   Scanned QR Data: <URL>
   Extracted qrId: GREETING_XXXXX
   Is valid: true
   Valid qrId set: GREETING_XXXXX
   ```

### Step 3: Test Form Submission
1. Record a video
2. Fill in name and message
3. Click Submit
4. **Check browser console**:
   ```
   Submitting with qrId: GREETING_XXXXX
   Submitting to: https://celebrations.tanishq.co.in/greetings/GREETING_XXXXX/upload
   ```
5. **Check Network tab**: Should see `200 OK` response (not 405)

### Step 4: Verify qrId Format
Open browser console and run:
```javascript
// Should show only GREETING_XXXXX (not a URL)
console.log(localStorage.getItem('greeting_qrId'));
console.log(sessionStorage.getItem('greeting_qrId'));
```

### Step 5: Test Invalid ID Rejection
Open browser console and test invalid IDs:
```javascript
// Try to set invalid IDs
localStorage.setItem('greeting_qrId', 'https://invalid.com');
// Reload page - should be cleared automatically
location.reload();
// Check - should be null
console.log(localStorage.getItem('greeting_qrId')); // null
```

## 📊 Expected Behavior

### ✅ CORRECT (After Fix):
| What | Value |
|------|-------|
| Scanned QR | `https://celebrations.tanishq.co.in/qr?id=GREETING_123` |
| Extracted qrId | `GREETING_123` |
| Stored qrId | `GREETING_123` |
| API URL | `POST /greetings/GREETING_123/upload` |
| Response | `200 OK` |

### ❌ INCORRECT (Before Fix):
| What | Value |
|------|-------|
| Scanned QR | `https://celebrations.tanishq.co.in/qr?id=GREETING_123` |
| Extracted qrId | `https://celebrations.tanishq.co.in/qr/create-video` |
| Stored qrId | `https://celebrations.tanishq.co.in/qr/create-video` |
| API URL | `POST /greetings/https:/celebrations.../upload` |
| Response | `405 Method Not Allowed` or validation error |

## 🐛 Debugging Checklist

If you still see errors:

1. **Check qrId in console**:
   ```javascript
   // All should show GREETING_XXXXX (not URL)
   console.log('Context:', window.__videoContext?.qrId);
   console.log('LocalStorage:', localStorage.getItem('greeting_qrId'));
   console.log('SessionStorage:', sessionStorage.getItem('greeting_qrId'));
   ```

2. **Check validation**:
   ```javascript
   // Import validation in console
   import { isValidGreetingId } from './lib/validation';
   
   // Test your qrId
   console.log(isValidGreetingId('GREETING_123')); // true
   console.log(isValidGreetingId('https://...')); // false
   console.log(isValidGreetingId('/path/to')); // false
   ```

3. **Check Network Request**:
   - Open DevTools → Network tab
   - Submit form
   - Find POST request
   - URL should be: `/greetings/GREETING_XXXXX/upload`
   - Request Payload should contain name, message, video
   - Headers should show `Content-Type: multipart/form-data`

4. **Check for Console Errors**:
   - Red errors? Note the message
   - "Invalid qrId rejected"? The ID format is wrong
   - "Invalid session"? qrId is null or invalid

## ✅ Success Indicators

You've fixed the bug when:
- ✅ Console shows: `Valid qrId stored: GREETING_XXXXX`
- ✅ Console shows: `Submitting with qrId: GREETING_XXXXX`
- ✅ Network tab shows: `POST .../greetings/GREETING_XXXXX/upload`
- ✅ Response is: `200 OK`
- ✅ Navigation to success page works
- ✅ No "Invalid session" errors

## 🎯 Validation Logic Summary

The new `isValidGreetingId()` function checks:
1. ❌ Not null/undefined
2. ❌ Not string 'null' or 'undefined'
3. ❌ No '/' characters
4. ❌ No 'http://' or 'https://'
5. ❌ No '.' characters
6. ✅ Must start with 'GREETING_'
7. ✅ Must end with digits only

Example:
```typescript
isValidGreetingId('GREETING_123')        // true ✅
isValidGreetingId('GREETING_1772426972650') // true ✅
isValidGreetingId('https://...')         // false ❌
isValidGreetingId('/path/to')            // false ❌
isValidGreetingId('GREETING_ABC')        // false ❌
isValidGreetingId('OTHER_123')           // false ❌
```

## 📞 Need Help?

If still facing issues:
1. Share the browser console logs
2. Share the Network tab screenshot of the failed request
3. Share the value of `localStorage.getItem('greeting_qrId')`
4. Check if backend logs show any specific error messages
