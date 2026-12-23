import { api } from '@/lib/api-client'
import type {
  AdminReport,
  AdminStats,
  AgentRequest,
  AgentVerificationBody,
  AuthResponse,
  City,
  ListingCard,
  ListingDetail,
  ListingImage,
  ListingSearchParams,
  ListingStatus,
  ListingWriteBody,
  LoginBody,
  Paginated,
  PublicUser,
  RegisterBody,
  ReportBody,
  UpdateMeBody,
  User,
} from '@/types/api'

/** Strip empty values so they don't end up in the query string. */
function clean<T extends object>(params: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  ) as Partial<T>
}

/** Normalise list responses; tolerate a bare array just in case. */
function toPaginated<T>(body: Paginated<T> | T[]): Paginated<T> {
  if (Array.isArray(body)) {
    return { data: body, meta: { page: 1, limit: body.length, total: body.length, totalPages: 1 } }
  }
  return body
}

export const authApi = {
  login: (body: LoginBody) => api.post<AuthResponse>('/auth/login', body).then((r) => r.data),
  register: (body: RegisterBody) =>
    api.post<AuthResponse>('/auth/register', body).then((r) => r.data),
  me: () => api.get<User>('/auth/me').then((r) => r.data),
}

export const meApi = {
  update: (body: UpdateMeBody) => api.patch<User>('/me', body).then((r) => r.data),
  requestAgentVerification: (body: AgentVerificationBody) =>
    api.post<User>('/me/agent-verification', body).then((r) => r.data),
  listings: (params: { status?: ListingStatus; page?: number; limit?: number }) =>
    api
      .get<Paginated<ListingCard> | ListingCard[]>('/me/listings', { params: clean(params) })
      .then((r) => toPaginated(r.data)),
}

export const usersApi = {
  get: (id: string) => api.get<PublicUser>(`/users/${id}`).then((r) => r.data),
}

export const locationsApi = {
  cities: () =>
    api.get<City[] | { data: City[] }>('/cities').then((r) => (Array.isArray(r.data) ? r.data : r.data.data)),
}

export const listingsApi = {
  search: (params: ListingSearchParams) =>
    api
      .get<Paginated<ListingCard>>('/listings', { params: clean(params) })
      .then((r) => toPaginated(r.data)),
  get: (id: string) => api.get<ListingDetail>(`/listings/${id}`).then((r) => r.data),
  create: (body: ListingWriteBody) =>
    api.post<ListingDetail>('/listings', body).then((r) => r.data),
  update: (id: string, body: Partial<ListingWriteBody>) =>
    api.patch<ListingDetail>(`/listings/${id}`, body).then((r) => r.data),
  remove: (id: string) => api.delete(`/listings/${id}`).then(() => undefined),
  setStatus: (id: string, status: 'SOLD' | 'RENTED') =>
    api.post<ListingDetail>(`/listings/${id}/status`, { status }).then((r) => r.data),
  renew: (id: string) => api.post<ListingDetail>(`/listings/${id}/renew`).then((r) => r.data),
  uploadImages: (id: string, files: File[], onProgress?: (pct: number) => void) => {
    const form = new FormData()
    files.forEach((f) => form.append('images[]', f))
    return api
      .post<ListingImage[] | ListingDetail | { images: ListingImage[] }>(
        `/listings/${id}/images`,
        form,
        {
          onUploadProgress: (e) => {
            if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100))
          },
        },
      )
      .then((r) => r.data)
  },
  deleteImage: (id: string, imageId: string) =>
    api.delete(`/listings/${id}/images/${imageId}`).then(() => undefined),
  reorderImages: (id: string, imageIds: string[]) =>
    api.patch(`/listings/${id}/images/order`, { imageIds }).then((r) => r.data),
  report: (id: string, body: ReportBody) =>
    api.post(`/listings/${id}/report`, body).then((r) => r.data),
}

export const adminApi = {
  stats: () => api.get<AdminStats>('/admin/stats').then((r) => r.data),
  listings: (params: { status?: ListingStatus; page?: number; limit?: number }) =>
    api
      .get<Paginated<ListingCard> | ListingCard[]>('/admin/listings', { params: clean(params) })
      .then((r) => toPaginated(r.data)),
  approveListing: (id: string) => api.post(`/admin/listings/${id}/approve`).then((r) => r.data),
  rejectListing: (id: string, reason: string) =>
    api.post(`/admin/listings/${id}/reject`, { reason }).then((r) => r.data),
  agentRequests: () =>
    api
      .get<Paginated<AgentRequest> | AgentRequest[]>('/admin/agent-requests')
      .then((r) => toPaginated(r.data)),
  approveAgent: (userId: string) =>
    api.post(`/admin/agent-requests/${userId}/approve`).then((r) => r.data),
  rejectAgent: (userId: string) =>
    api.post(`/admin/agent-requests/${userId}/reject`).then((r) => r.data),
  reports: (params: { resolved?: boolean; page?: number; limit?: number }) =>
    api
      .get<Paginated<AdminReport> | AdminReport[]>('/admin/reports', {
        params: clean({ ...params, resolved: params.resolved === undefined ? undefined : String(params.resolved) }),
      })
      .then((r) => toPaginated(r.data)),
  resolveReport: (id: string) => api.post(`/admin/reports/${id}/resolve`).then((r) => r.data),
}
