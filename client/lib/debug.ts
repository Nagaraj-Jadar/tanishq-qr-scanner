/**
 * Debug utilities for local testing without backend
 */

import { isValidGreetingId } from "./validation";

/**
 * Enable debug mode - set to true to mock API calls
 */
export const DEBUG_MODE = import.meta.env.VITE_DEBUG_MODE === 'true';

/**
 * Mock successful video upload for testing
 */
export function mockVideoUpload(qrId: string, name: string, message: string) {
  console.group('🧪 MOCK VIDEO UPLOAD (Debug Mode)');
  console.log('✅ Would upload to:', `https://celebrations.tanishq.co.in/greetings/${qrId}/upload`);
  console.log('📝 Form Data:', { name, message });
  console.log('✅ QR ID Validation:', {
    qrId,
    isValid: isValidGreetingId(qrId),
    format: qrId?.startsWith('GREETING_') ? '✅ Correct format' : '❌ Wrong format',
    hasUrl: qrId?.includes('http') || qrId?.includes('/') ? '❌ Contains URL/path' : '✅ Clean ID',
  });
  console.groupEnd();

  // Return mock successful response with the same qrId
  // (Backend typically returns the same greeting ID)
  return {
    id: qrId,  // Use the same qrId for sharing
    status: 'success',
    message: 'Mock upload successful',
  };
}

/**
 * Test various QR ID formats
 */
export function testQrIdValidation() {
  console.group('🧪 QR ID VALIDATION TESTS');
  
  const testCases = [
    { input: 'GREETING_1772426972650', expected: true, description: 'Valid greeting ID' },
    { input: 'GREETING_123', expected: true, description: 'Valid short ID' },
    { input: 'https://celebrations.tanishq.co.in/qr/create-video', expected: false, description: 'Full URL' },
    { input: '/qr/create-video?qrId=GREETING_123', expected: false, description: 'Path with param' },
    { input: 'https://celebrations.tanishq.co.in/qr?id=GREETING_123', expected: false, description: 'URL (not extracted)' },
    { input: 'null', expected: false, description: 'String "null"' },
    { input: null, expected: false, description: 'Actual null' },
    { input: '', expected: false, description: 'Empty string' },
    { input: 'GREETING_ABC', expected: false, description: 'Non-numeric suffix' },
    { input: 'OTHER_123', expected: false, description: 'Wrong prefix' },
  ];

  testCases.forEach(({ input, expected, description }) => {
    const result = isValidGreetingId(input as any);
    const icon = result === expected ? '✅' : '❌';
    console.log(`${icon} ${description}:`, input, '→', result);
  });
  
  console.groupEnd();
}

/**
 * Simulate QR code scan for testing
 */
export function simulateQrScan(testUrl: string) {
  console.group('🧪 SIMULATING QR SCAN');
  console.log('Input URL:', testUrl);
  
  // Try to extract greeting ID
  const urlParams = new URLSearchParams(new URL(testUrl).search);
  const qrId = urlParams.get('id') || urlParams.get('qrId');
  
  console.log('Extracted qrId:', qrId);
  console.log('Is Valid:', isValidGreetingId(qrId));
  console.groupEnd();
  
  return qrId;
}
