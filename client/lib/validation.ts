/**
 * QR ID Validation Utilities
 * Ensures greeting IDs are in the correct format (GREETING_XXXXX)
 * and not URLs or paths
 */

/**
 * Validates that qrId is in correct format (GREETING_XXXXX)
 * and not a URL or path
 */
export function isValidGreetingId(qrId: string | null | undefined): boolean {
  if (!qrId) return false;
  
  // Check for null/undefined strings
  if (qrId === 'null' || qrId === 'undefined') return false;
  
  // Check for URL or path indicators
  if (qrId.includes('/')) return false;
  if (qrId.includes('http://')) return false;
  if (qrId.includes('https://')) return false;
  if (qrId.includes('.')) return false;
  
  // Must start with GREETING_
  if (!qrId.startsWith('GREETING_')) return false;
  
  // Extract the numeric part after GREETING_
  const numericPart = qrId.substring('GREETING_'.length);
  
  // Must have a numeric part
  if (!numericPart) return false;
  
  // Numeric part should only contain digits
  if (!/^\d+$/.test(numericPart)) return false;
  
  return true;
}

/**
 * Extracts greeting ID from a scanned QR code URL
 * Handles various URL formats:
 * - https://celebrations.tanishq.co.in/qr?id=GREETING_123
 * - https://celebrations.tanishq.co.in/greetings/GREETING_123/view
 * - GREETING_123 (direct ID)
 */
export function extractGreetingId(qrData: string): string | null {
  if (!qrData) return null;
  
  // If it's already in the correct format, return it
  if (isValidGreetingId(qrData)) {
    return qrData;
  }
  
  try {
    const url = new URL(qrData);
    
    // Try to get ID from URL parameters (id or qrId)
    const idParam = url.searchParams.get('id') || url.searchParams.get('qrId');
    if (idParam && isValidGreetingId(idParam)) {
      return idParam;
    }
    
    // Try to extract from path (e.g., /greetings/GREETING_123/view)
    const pathMatch = url.pathname.match(/GREETING_\d+/);
    if (pathMatch && isValidGreetingId(pathMatch[0])) {
      return pathMatch[0];
    }
  } catch {
    // If it's not a valid URL, try to extract GREETING_ pattern directly
    const directMatch = qrData.match(/GREETING_\d+/);
    if (directMatch && isValidGreetingId(directMatch[0])) {
      return directMatch[0];
    }
  }
  
  return null;
}

/**
 * Cleans invalid greeting IDs from storage
 */
export function cleanInvalidStoredGreetingIds(): void {
  try {
    const localQrId = localStorage.getItem('greeting_qrId');
    if (localQrId && !isValidGreetingId(localQrId)) {
      console.warn('Clearing invalid qrId from localStorage:', localQrId);
      localStorage.removeItem('greeting_qrId');
    }
    
    const sessionQrId = sessionStorage.getItem('greeting_qrId');
    if (sessionQrId && !isValidGreetingId(sessionQrId)) {
      console.warn('Clearing invalid qrId from sessionStorage:', sessionQrId);
      sessionStorage.removeItem('greeting_qrId');
    }
  } catch (error) {
    console.error('Error cleaning storage:', error);
  }
}
