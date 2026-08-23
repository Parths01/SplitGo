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

export interface EmergencyContact {
  name: string;
  phone: string;
  relation: string;
}

export interface UserProfile {
  email: string;
  displayName: string;
  token: string;
  isStudentVerified: boolean;
  loggedInAt: string;
  phone?: string;
  collegeName?: string;
  branchYear?: string;
  gender?: 'male' | 'female' | 'other';
  upiId?: string;
  emergencyContact?: EmergencyContact;
  uid?: string;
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
  estimatedFare?: number;
  creatorName?: string;
}

export const SAMPLE_TRIPS: Trip[] = [
  {
    id: 1,
    title: 'Pune Airport (PNQ) Uber XL Split',
    description: 'Catching flight to Delhi for Hackathon. Sharing Uber XL / Cab from MIT-WPU Kothrud. Plenty of luggage space!',
    source: 'MIT-WPU Campus, Kothrud',
    destination: 'Pune International Airport (PNQ)',
    travelDate: 'Tomorrow',
    travelTime: '05:30 AM',
    tripType: 'cab',
    seatsNeeded: 3,
    status: 'Open',
    estimatedFare: 280,
    creatorName: 'Parth',
  },
  {
    id: 2,
    title: 'Hinjawadi IT Park Morning Carpool',
    description: 'Daily tech internship carpool from Kothrud depot to Hinjawadi Phase 1 / Tech Mahindra circle. AC Sedan.',
    source: 'Kothrud Stand / Paud Road',
    destination: 'Hinjawadi Phase 1, IT Park',
    travelDate: 'Tomorrow',
    travelTime: '08:45 AM',
    tripType: 'car',
    seatsNeeded: 2,
    status: 'Open',
    estimatedFare: 120,
    creatorName: 'Aarav Sharma',
  },
  {
    id: 3,
    title: 'Lonavala Weekend Chill & Treks',
    description: 'Weekend road trip in Ertiga SUV. Splitting expressway toll + petrol equally. 4 spots available.',
    source: 'Pune Station / Wakad',
    destination: 'Lonavala Bhushi Dam & Tiger Point',
    travelDate: 'This Saturday',
    travelTime: '07:00 AM',
    tripType: 'suv',
    seatsNeeded: 4,
    status: 'Open',
    estimatedFare: 450,
    creatorName: 'Sneha Patil',
  },
  {
    id: 4,
    title: 'Phoenix Marketcity Evening Auto Pool',
    description: 'Going for shopping & cinema at Phoenix Viman Nagar. Looking for 2 students to share Ola Auto.',
    source: 'MIT-WPU Main Gate',
    destination: 'Phoenix Marketcity, Viman Nagar',
    travelDate: 'Today',
    travelTime: '06:30 PM',
    tripType: 'auto',
    seatsNeeded: 2,
    status: 'Open',
    estimatedFare: 80,
    creatorName: 'Rohan Joshi',
  },
  {
    id: 5,
    title: 'Mumbai Dadar Express Ride Share',
    description: 'Going home for long weekend to Mumbai. AC Cab via Expressway. Dropping at Dadar TT circle.',
    source: 'Bhumkar Chowk, Wakad',
    destination: 'Dadar TT Circle, Mumbai',
    travelDate: 'Friday',
    travelTime: '06:30 AM',
    tripType: 'cab',
    seatsNeeded: 3,
    status: 'Open',
    estimatedFare: 550,
    creatorName: 'Ananya Desai',
  },
];

/**
 * Fetch helper with timeout and fallback logic for Expo Go
 */
async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs = 6000): Promise<Response> {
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
      throw new Error(`Request timed out after ${timeoutMs / 1000}s.`);
    }
    throw err;
  }
}

export async function checkBackendHealth(baseUrl?: string): Promise<{ ok: boolean; message: string }> {
  const url = `${baseUrl || appConfig.apiUrl}/health`;
  try {
    const res = await fetchWithTimeout(url, { method: 'GET' }, 3500);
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

export async function fetchTrips(baseUrl?: string): Promise<Trip[]> {
  const targetUrl = `${baseUrl || appConfig.apiUrl}/trips`;
  try {
    const res = await fetchWithTimeout(targetUrl, { method: 'GET' }, 4000);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return data;
      }
    }
  } catch (e) {
    console.log('Backend trips fetch error, using sample trips fallback:', e);
  }
  return SAMPLE_TRIPS;
}

export async function createTrip(trip: Partial<Trip>, userId: number = 1, baseUrl?: string): Promise<Trip> {
  const targetUrl = `${baseUrl || appConfig.apiUrl}/trips?userId=${userId}`;
  try {
    const res = await fetchWithTimeout(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(trip),
    }, 4000);
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.log('Failed to post to backend, returning local trip object:', e);
  }
  // Local fallback response
  return {
    ...trip,
    id: Date.now(),
    status: 'Open',
    title: trip.title || 'New Ride',
    source: trip.source || '',
    destination: trip.destination || '',
    travelDate: trip.travelDate || 'Today',
    travelTime: trip.travelTime || 'Now',
    tripType: trip.tripType || 'cab',
    seatsNeeded: trip.seatsNeeded || 2,
  };
}

export async function joinTrip(tripId: number, userId: number = 1, baseUrl?: string): Promise<any> {
  const targetUrl = `${baseUrl || appConfig.apiUrl}/trips/${tripId}/participants?userId=${userId}`;
  try {
    const res = await fetchWithTimeout(targetUrl, { method: 'POST' }, 4000);
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.log('Join trip error:', e);
  }
  return { success: true, message: 'Joined trip successfully!' };
}

export async function getTripParticipants(tripId: number, baseUrl?: string): Promise<any[]> {
  const targetUrl = `${baseUrl || appConfig.apiUrl}/trips/${tripId}/participants`;
  try {
    const res = await fetchWithTimeout(targetUrl, { method: 'GET' }, 4000);
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.log('Participants fetch error:', e);
  }
  return [];
}

export async function fetchTripMessages(tripId: number, baseUrl?: string): Promise<any[]> {
  const targetUrl = `${baseUrl || appConfig.apiUrl}/trips/${tripId}/messages`;
  try {
    const res = await fetchWithTimeout(targetUrl, { method: 'GET' }, 3000);
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    // console.log('Messages fetch error:', e);
  }
  return [];
}

export async function sendTripMessage(tripId: number, senderName: string, messageText: string, baseUrl?: string): Promise<any> {
  const targetUrl = `${baseUrl || appConfig.apiUrl}/trips/${tripId}/messages`;
  try {
    const res = await fetchWithTimeout(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ senderName, messageText }),
    }, 4000);
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.log('Send message error:', e);
  }
  return null;
}

