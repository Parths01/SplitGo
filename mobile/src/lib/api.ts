import { appConfig } from './config';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface RequestOtpResponse {
  email: string;
  displayName: string;
  otpCode: string;
  expiresAt: string;
}

export interface VerifyOtpResponse {
  verified: boolean;
  token?: string;
  issuedAt?: string;
}

export interface UserProfile {
  email: string;
  displayName: string;
  token: string;
  isStudentVerified: boolean;
  loggedInAt: string;
}

/**
 * Fetch helper with timeout and fallback logic for Expo Go
 */
async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error(`Request timed out after ${timeoutMs / 1000}s. Check if server IP is reachable.`);
    }
    throw err;
  }
}

export async function checkBackendHealth(baseUrl?: string): Promise<{ ok: boolean; message: string }> {
  const url = `${baseUrl || appConfig.apiUrl}/health`;
  try {
    const res = await fetchWithTimeout(url, { method: 'GET' }, 4000);
    if (res.ok) {
      const data = await res.json();
      return { ok: true, message: data.message || 'Backend server is online' };
    }
    return { ok: false, message: `Backend responded with HTTP status ${res.status}` };
  } catch (error: any) {
    return { ok: false, message: error.message || 'Cannot reach backend server' };
  }
}

export async function requestOtpApi(
  email: string,
  displayName: string,
  baseUrl?: string
): Promise<{ success: boolean; message: string; data?: RequestOtpResponse }> {
  const targetUrl = `${baseUrl || appConfig.apiUrl}/auth/request-otp`;

  try {
    const response = await fetchWithTimeout(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), displayName: displayName.trim() }),
    });

    const json: ApiResponse<RequestOtpResponse> = await response.json();
    if (!response.ok || !json.success) {
      return { success: false, message: json.message || 'Failed to request OTP from server.' };
    }

    return {
      success: true,
      message: json.message,
      data: json.data,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || 'Network error connecting to backend API.',
    };
  }
}

export async function verifyOtpApi(
  email: string,
  otpCode: string,
  baseUrl?: string
): Promise<{ success: boolean; message: string; data?: VerifyOtpResponse }> {
  const targetUrl = `${baseUrl || appConfig.apiUrl}/auth/verify-otp`;

  try {
    const response = await fetchWithTimeout(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), otpCode: otpCode.trim() }),
    });

    const json: ApiResponse<VerifyOtpResponse> = await response.json();
    if (!response.ok || !json.success) {
      return { success: false, message: json.message || 'Invalid or expired OTP.' };
    }

    return {
      success: true,
      message: json.message,
      data: json.data,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || 'Network error verifying OTP.',
    };
  }
}

export interface Trip {
  id?: number;
  title: string;
  description?: string;
  source: string;
  destination: string;
  travelDate: string;
  travelTime: string;
  tripType: string;
  seatsNeeded: number;
  status?: string;
}

export async function fetchTrips(baseUrl?: string): Promise<Trip[]> {
  const targetUrl = `${baseUrl || appConfig.apiUrl}/trips`;
  const res = await fetchWithTimeout(targetUrl, { method: 'GET' });
  return res.json();
}

export async function createTrip(trip: Partial<Trip>, userId: number, baseUrl?: string): Promise<Trip> {
  const targetUrl = `${baseUrl || appConfig.apiUrl}/trips?userId=${userId}`;
  const res = await fetchWithTimeout(targetUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(trip),
  });
  return res.json();
}

export async function joinTrip(tripId: number, userId: number, baseUrl?: string): Promise<any> {
  const targetUrl = `${baseUrl || appConfig.apiUrl}/trips/${tripId}/participants?userId=${userId}`;
  const res = await fetchWithTimeout(targetUrl, { method: 'POST' });
  return res.json();
}

export async function getTripParticipants(tripId: number, baseUrl?: string): Promise<any[]> {
  const targetUrl = `${baseUrl || appConfig.apiUrl}/trips/${tripId}/participants`;
  const res = await fetchWithTimeout(targetUrl, { method: 'GET' });
  return res.json();
}

export async function getFareSplit(tripId: number, baseUrl?: string): Promise<any> {
  const targetUrl = `${baseUrl || appConfig.apiUrl}/trips/${tripId}/fares/split`;
  const res = await fetchWithTimeout(targetUrl, { method: 'GET' });
  return res.json();
}
