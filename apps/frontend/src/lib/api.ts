import type { BlogCategory, BlogPostDetail, BlogPostSummary } from '../data/blogs';
import type { GalleryItem } from '../data/gallery';
import type { GoogleReviewItem } from '../data/googleReviews';
import type { MedicalServiceItem } from '../data/services';
import type { YoutubeVideoItem } from '../data/youtube';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

export interface ApiDepartment {
  id: number;
  slug: string;
  name: string;
  shortTitle: string;
  category: string;
  tagline: string;
  displayOrder: number;
}

export interface ApiDoctor {
  id: number;
  slug: string | null;
  departmentId: number;
  departmentName: string;
  departmentSlug?: string;
  fullName: string;
  designation: string | null;
  qualifications: string;
  speciality: string;
  fellowship: string | null;
  tnmcRegNo: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  consultationFee: number | null;
  hasConfiguredSchedule?: boolean;
  isActive?: boolean;
  confirmedSchedule?: Array<{
    dayOfWeek: number;
    sessionType: 'Morning' | 'Evening';
    startTime: string;
    endTime: string;
  }>;
}

export interface ApiTimeSlot {
  time: string;
  label: string;
  session: 'Morning' | 'Evening';
  available: boolean;
  reason?: 'booked' | 'past';
}

export interface ApiAvailabilityResponse {
  date: string;
  departmentId: number;
  doctorId: number | null;
  scheduleConfigured: boolean;
  isBlockedDate: boolean;
  blockedReason: string | null;
  morningSlots: ApiTimeSlot[];
  eveningSlots: ApiTimeSlot[];
}

export type AppointmentStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Completed'
  | 'Cancelled'
  | 'Rejected'
  | 'No Show';

export interface AppointmentRecord {
  id: number;
  referenceId: string;
  status: AppointmentStatus;
  appointmentDate: string;
  appointmentTime: string;
  appointmentTimeLabel: string;
  sessionType: 'Morning' | 'Evening';
  reasonForVisit: string | null;
  visitType?: 'New Patient' | 'Previous Patient' | string;
  adminNotes?: string | null;
  createdAt: string;
  patientName: string;
  age: number;
  gender: string;
  mobileNumber: string;
  email: string | null;
  departmentId: number;
  departmentName: string;
  serviceId?: number | null;
  serviceTitle?: string | null;
  doctorId: number | null;
  doctorName: string;
  doctorQualifications: string | null;
  consultationFee?: number | null;
}

export interface CreateAppointmentPayload {
  patientFullName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  mobileNumber: string;
  email?: string;
  departmentId: number;
  serviceId?: number | null;
  doctorId?: number | null;
  appointmentDate: string;
  appointmentTime: string;
  reasonForVisit?: string;
  visitType?: 'New Patient' | 'Previous Patient';
  consentAccepted: true;
}

export interface PublicAppointmentPayload {
  patientName: string;
  phoneNumber: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  email?: string;
  reason?: string;
  service: string;
  appointmentDate: string;
  timeSlot: string;
}

export interface AdminUser {
  id: number;
  email: string;
  fullName: string;
  role: 'super_admin' | 'admin' | 'desk_staff';
}

export interface AdminDashboardSummary {
  totalAppointments: number;
  todaysAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  cancelledAppointments: number;
  completedAppointments: number;
}

export interface AdminScheduleRule {
  id: number;
  departmentId: number;
  departmentName: string;
  serviceId?: number | null;
  serviceTitle?: string | null;
  doctorId: number | null;
  doctorName: string;
  dayOfWeek: number;
  sessionType: 'Morning' | 'Evening';
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  isActive: boolean;
}

export class ApiError extends Error {
  status: number;
  details?: Record<string, string[]>;

  constructor(status: number, message: string, details?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(
      0,
      'Unable to connect to the clinic booking server. Please verify the backend API is running or call 97914 86151.'
    );
  }

  const rawText = await res.text();
  let data: { error?: string; message?: string; details?: Record<string, string[]> } = {};
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = {};
    }
  }

  if (!res.ok) {
    const serverMessage =
      data.error ||
      data.message ||
      (res.status >= 500
        ? `Clinic booking server is unavailable (HTTP ${res.status}). Ensure the backend server is running.`
        : `Booking API returned HTTP ${res.status}.`);
    throw new ApiError(res.status, serverMessage, data.details);
  }

  if (rawText && Object.keys(data).length === 0 && !rawText.trim().startsWith('{')) {
    throw new ApiError(
      502,
      'Received an unexpected non-JSON response from the server. Ensure API proxy / VITE_API_BASE_URL is configured.'
    );
  }

  return data as T;
}

function authHeaders(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

export const api = {
  getDepartments: () => request<{ departments: ApiDepartment[] }>('/departments'),

  getDoctors: (params?: { departmentId?: number; departmentSlug?: string }) => {
    const qs = new URLSearchParams();
    if (params?.departmentId) qs.set('departmentId', String(params.departmentId));
    if (params?.departmentSlug) qs.set('departmentSlug', params.departmentSlug);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ doctors: ApiDoctor[] }>(`/doctors${suffix}`);
  },

  getDoctorBySlug: (slug: string) =>
    request<{ doctor: ApiDoctor }>(`/doctors/${encodeURIComponent(slug)}`),

  getServices: () => request<{ services: MedicalServiceItem[] }>('/services'),

  getServiceBySlug: (slug: string) =>
    request<{
      service: MedicalServiceItem;
      relatedServices: Array<{
        id: number;
        slug: string;
        title: string;
        subtitle: string | null;
        shortDescription: string;
        imageUrl: string | null;
        imageAlt: string | null;
      }>;
      doctors: ApiDoctor[];
    }>(`/services/${encodeURIComponent(slug)}`),

  getAvailability: (params: {
    departmentId: number;
    doctorId?: number | null;
    date: string;
  }) => {
    const qs = new URLSearchParams({
      departmentId: String(params.departmentId),
      date: params.date,
    });
    if (params.doctorId) {
      qs.set('doctorId', String(params.doctorId));
    }
    return request<ApiAvailabilityResponse>(`/availability?${qs.toString()}`);
  },

  createAppointment: (payload: CreateAppointmentPayload) =>
    request<{
      message: string;
      appointment: AppointmentRecord;
      receiptToken: string;
    }>('/appointments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submitPublicAppointment: (payload: PublicAppointmentPayload, idempotencyKey: string) =>
    request<{ received: true; referenceId: string; message: string }>('/public/appointments', {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
      body: JSON.stringify(payload),
    }),

  getAppointmentByReference: (referenceId: string, receiptToken: string) =>
    request<{ appointment: AppointmentRecord }>(`/appointments/${encodeURIComponent(referenceId)}`, {
      headers: { 'x-booking-token': receiptToken },
    }),

  cancelAppointmentByPatient: (
    referenceId: string,
    receiptToken: string,
    mobileNumber: string,
    reason?: string
  ) =>
    request<{ message: string; appointment: { id: number; referenceId: string; status: string } }>(
      `/appointments/${encodeURIComponent(referenceId)}/cancel`,
      {
        method: 'POST',
        headers: { 'x-booking-token': receiptToken },
        body: JSON.stringify({ mobileNumber, reason }),
      }
    ),

  // Admin endpoints
  adminLogin: (email: string, password: string) =>
    request<{ token: string; admin: AdminUser }>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  adminMe: (token: string) =>
    request<{ admin: AdminUser }>('/admin/me', { headers: authHeaders(token) }),

  adminDashboard: (token: string) =>
    request<{ summary: AdminDashboardSummary; todayDate: string }>('/admin/dashboard', {
      headers: authHeaders(token),
    }),

  adminGetAppointments: (
    token: string,
    filters?: {
      search?: string;
      departmentId?: string;
      serviceId?: string;
      doctorId?: string;
      status?: string;
      date?: string;
    }
  ) => {
    const qs = new URLSearchParams();
    if (filters?.search) qs.set('search', filters.search);
    if (filters?.departmentId) qs.set('departmentId', filters.departmentId);
    if (filters?.serviceId) qs.set('serviceId', filters.serviceId);
    if (filters?.doctorId) qs.set('doctorId', filters.doctorId);
    if (filters?.status) qs.set('status', filters.status);
    if (filters?.date) qs.set('date', filters.date);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ appointments: AppointmentRecord[] }>(`/appointments${suffix}`, {
      headers: authHeaders(token),
    });
  },

  adminGetAppointmentDetails: (token: string, id: number) =>
    request<{
      appointment: AppointmentRecord;
      statusHistory: Array<{
        previousStatus: string | null;
        newStatus: string;
        remarks: string | null;
        changedAt: string;
      }>;
    }>(`/appointments/${id}`, {
      headers: authHeaders(token),
    }),

  adminUpdateAppointmentStatus: (
    token: string,
    id: number,
    payload: { status: AppointmentStatus; remarks?: string; doctorId?: number | null }
  ) =>
    request<{ message: string }>(`/appointments/${id}/status`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    }),

  adminExportExcel: async (
    token: string,
    filters?: {
      search?: string;
      departmentId?: string;
      doctorId?: string;
      status?: string;
      date?: string;
    }
  ) => {
    const qs = new URLSearchParams();
    if (filters?.search) qs.set('search', filters.search);
    if (filters?.departmentId) qs.set('departmentId', filters.departmentId);
    if (filters?.doctorId) qs.set('doctorId', filters.doctorId);
    if (filters?.status) qs.set('status', filters.status);
    if (filters?.date) qs.set('date', filters.date);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';

    const res = await fetch(`${API_BASE}/admin/appointments/export${suffix}`, {
      headers: authHeaders(token),
    });
    if (!res.ok) {
      throw new ApiError(res.status, 'Failed to export Excel report.');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ksk-orthocare-appointments.xlsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },

  adminGetDoctors: (token: string) =>
    request<{ doctors: ApiDoctor[] }>('/admin/doctors', {
      headers: authHeaders(token),
    }),

  adminCreateDoctor: (
    token: string,
    payload: {
      departmentId: number;
      slug?: string;
      fullName: string;
      designation?: string | null;
      qualifications: string;
      speciality: string;
      fellowship?: string | null;
      tnmcRegNo?: string | null;
      bio?: string;
      profileImageUrl?: string | null;
      consultationFee?: number | null;
      isActive?: boolean;
    }
  ) =>
    request<{ doctor: ApiDoctor }>('/admin/doctors', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    }),

  adminUpdateDoctor: (
    token: string,
    id: number,
    payload: Partial<{
      departmentId: number;
      slug: string;
      fullName: string;
      designation: string | null;
      qualifications: string;
      speciality: string;
      fellowship: string | null;
      tnmcRegNo: string | null;
      bio: string;
      profileImageUrl: string | null;
      consultationFee: number | null;
      isActive: boolean;
    }>
  ) =>
    request<{ doctor: ApiDoctor }>(`/admin/doctors/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    }),

  adminUploadDoctorImage: async (token: string, file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch(`${API_BASE}/admin/doctors/upload-image`, {
      method: 'POST',
      headers: authHeaders(token),
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new ApiError(res.status, data.error || 'Doctor portrait upload failed.');
    }
    return data as { imageUrl: string };
  },

  adminGetServices: (token: string) =>
    request<{ services: MedicalServiceItem[] }>('/services/admin/all', {
      headers: authHeaders(token),
    }),

  adminUploadServiceImage: async (token: string, file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch(`${API_BASE}/services/admin/upload-image`, {
      method: 'POST',
      headers: authHeaders(token),
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new ApiError(res.status, data.error || 'Service image upload failed.');
    }
    return data as { imageUrl: string };
  },

  adminCreateService: (
    token: string,
    payload: {
      title: string;
      slug?: string;
      subtitle?: string | null;
      shortDescription: string;
      overview: string;
      whatItInvolves: string[];
      whenToSeekCare: string[];
      facilitiesNote?: string | null;
      imageUrl?: string | null;
      imageAlt?: string | null;
      linkedDepartmentId?: number | null;
      displayOrder?: number;
      isFeatured?: boolean;
      isPublished?: boolean;
    }
  ) =>
    request<{ service: { id: number; slug: string } }>('/services/admin', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    }),

  adminUpdateService: (
    token: string,
    id: number,
    payload: Partial<{
      title: string;
      slug: string;
      subtitle: string | null;
      shortDescription: string;
      overview: string;
      whatItInvolves: string[];
      whenToSeekCare: string[];
      facilitiesNote: string | null;
      imageUrl: string | null;
      imageAlt: string | null;
      linkedDepartmentId: number | null;
      displayOrder: number;
      isFeatured: boolean;
      isPublished: boolean;
    }>
  ) =>
    request<{ message: string }>(`/services/admin/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    }),

  adminDeleteService: (token: string, id: number) =>
    request<{ message: string }>(`/services/admin/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  adminGetAvailability: (token: string) =>
    request<{ schedules: AdminScheduleRule[] }>('/admin/availability', {
      headers: authHeaders(token),
    }),

  adminCreateAvailability: (
    token: string,
    payload: {
      departmentId: number;
      doctorId?: number | null;
      daysOfWeek: number[];
      sessionType: 'Morning' | 'Evening';
      startTime: string;
      endTime: string;
      slotDurationMinutes: number;
    }
  ) =>
    request<{ message: string; scheduleIds: number[] }>('/admin/availability', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    }),

  adminDeleteAvailability: (token: string, id: number) =>
    request<{ message: string }>(`/admin/availability/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  adminAddBlockedDate: (
    token: string,
    payload: { doctorId: number; blockedDate: string; reason?: string }
  ) =>
    request<{ id: number }>('/admin/blocked-dates', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    }),

  // Health Insights (Blog) endpoints
  getBlogCategories: () =>
    request<{ categories: BlogCategory[] }>('/blogs/categories'),

  getBlogPosts: (params?: { category?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category) qs.set('category', params.category);
    if (params?.search) qs.set('search', params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ posts: BlogPostSummary[] }>(`/blogs${suffix}`);
  },

  getBlogPostBySlug: (slug: string) =>
    request<{ post: BlogPostDetail; related: BlogPostSummary[] }>(
      `/blogs/${encodeURIComponent(slug)}`
    ),

  adminGetBlogPosts: (token: string) =>
    request<{ posts: BlogPostDetail[] }>('/blogs/admin/all', {
      headers: authHeaders(token),
    }),

  adminCreateBlogCategory: (token: string, name: string) =>
    request<{ category: BlogCategory }>('/blogs/admin/categories', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify({ name }),
    }),

  adminUploadBlogImage: async (token: string, file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch(`${API_BASE}/blogs/admin/upload-image`, {
      method: 'POST',
      headers: authHeaders(token),
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new ApiError(res.status, data.error || 'Image upload failed.');
    }
    return data as { imageUrl: string };
  },

  adminCreateBlogPost: (
    token: string,
    payload: {
      title: string;
      slug?: string;
      excerpt: string;
      content: string;
      featuredImage?: string | null;
      categoryId: number;
      authorName?: string | null;
      isFeatured?: boolean;
      isSample?: boolean;
      status: 'draft' | 'published';
      seoTitle?: string | null;
      seoDescription?: string | null;
    }
  ) =>
    request<{ post: { id: number; slug: string; status: string } }>(
      '/blogs/admin/posts',
      {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify(payload),
      }
    ),

  adminUpdateBlogPost: (
    token: string,
    id: number,
    payload: Partial<{
      title: string;
      slug: string;
      excerpt: string;
      content: string;
      featuredImage: string | null;
      categoryId: number;
      authorName: string | null;
      isFeatured: boolean;
      isSample: boolean;
      status: 'draft' | 'published';
      seoTitle: string | null;
      seoDescription: string | null;
    }>
  ) =>
    request<{ post: { id: number; slug: string; status: string } }>(
      `/blogs/admin/posts/${id}`,
      {
        method: 'PATCH',
        headers: authHeaders(token),
        body: JSON.stringify(payload),
      }
    ),

  adminDeleteBlogPost: (token: string, id: number) =>
    request<{ message: string }>(`/blogs/admin/posts/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  // Clinic Photo Gallery endpoints
  getGalleryImages: (category?: string) => {
    const qs = category ? `?category=${encodeURIComponent(category)}` : '';
    return request<{ images: GalleryItem[] }>(`/gallery${qs}`);
  },

  adminGetGalleryImages: (token: string) =>
    request<{ images: GalleryItem[] }>('/gallery/admin/all', {
      headers: authHeaders(token),
    }),

  adminUploadGalleryImage: async (
    token: string,
    payload: {
      file: File;
      title: string;
      caption?: string;
      altText?: string;
      category: string;
      displayOrder?: number;
      isPublished?: boolean;
    }
  ) => {
    const formData = new FormData();
    formData.append('image', payload.file);
    formData.append('title', payload.title);
    if (payload.caption) formData.append('caption', payload.caption);
    if (payload.altText) formData.append('altText', payload.altText);
    formData.append('category', payload.category);
    formData.append('displayOrder', String(payload.displayOrder ?? 0));
    formData.append('isPublished', String(payload.isPublished ?? true));

    const res = await fetch(`${API_BASE}/gallery/admin/upload`, {
      method: 'POST',
      headers: authHeaders(token),
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new ApiError(res.status, data.error || 'Gallery photo upload failed.');
    }
    return data as { image: GalleryItem };
  },

  adminUpdateGalleryImage: (
    token: string,
    id: number,
    payload: Partial<{
      title: string;
      caption: string | null;
      altText: string;
      category: string;
      displayOrder: number;
      isPublished: boolean;
    }>
  ) =>
    request<{ message: string }>(`/gallery/admin/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    }),

  adminDeleteGalleryImage: (token: string, id: number) =>
    request<{ message: string }>(`/gallery/admin/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  // Official YouTube channel videos
  getYoutubeVideos: () =>
    request<{ source: 'youtube_api' | 'database'; videos: YoutubeVideoItem[] }>(
      '/youtube/videos'
    ),

  // Verified Google Business Profile reviews (when Google Places API is configured on backend)
  getGoogleReviews: () =>
    request<{
      configured: boolean;
      summary: {
        rating: number;
        totalReviews: number;
        googleMapsUrl: string | null;
      };
      reviews: GoogleReviewItem[];
    }>('/reviews'),
};
