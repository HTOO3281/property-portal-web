import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { adminApi, listingsApi, locationsApi, meApi, usersApi } from '@/api/endpoints'
import type { ListingSearchParams, ListingStatus } from '@/types/api'

export const queryKeys = {
  me: ['me'] as const,
  cities: ['cities'] as const,
  listings: (params: ListingSearchParams) => ['listings', params] as const,
  listing: (id: string) => ['listing', id] as const,
  user: (id: string) => ['user', id] as const,
  myListings: (status?: ListingStatus) => ['my-listings', status ?? 'ALL'] as const,
  admin: {
    stats: ['admin', 'stats'] as const,
    listings: (status: ListingStatus) => ['admin', 'listings', status] as const,
    agentRequests: ['admin', 'agent-requests'] as const,
    reports: (resolved: boolean) => ['admin', 'reports', resolved] as const,
  },
}

export function useCities() {
  return useQuery({
    queryKey: queryKeys.cities,
    queryFn: locationsApi.cities,
    staleTime: 1000 * 60 * 60,
  })
}

export function useListings(params: ListingSearchParams, enabled = true) {
  return useQuery({
    queryKey: queryKeys.listings(params),
    queryFn: () => listingsApi.search(params),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useListing(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.listing(id ?? ''),
    queryFn: () => listingsApi.get(id!),
    enabled: !!id,
  })
}

export function usePublicUser(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.user(id ?? ''),
    queryFn: () => usersApi.get(id!),
    enabled: !!id,
  })
}

export function useMyListings(status?: ListingStatus) {
  return useQuery({
    queryKey: queryKeys.myListings(status),
    queryFn: () => meApi.listings({ status, limit: 50 }),
  })
}

export function useAdminStats() {
  return useQuery({ queryKey: queryKeys.admin.stats, queryFn: adminApi.stats })
}

export function useAdminListings(status: ListingStatus) {
  return useQuery({
    queryKey: queryKeys.admin.listings(status),
    queryFn: () => adminApi.listings({ status, limit: 50 }),
  })
}

export function useAgentRequests() {
  return useQuery({ queryKey: queryKeys.admin.agentRequests, queryFn: adminApi.agentRequests })
}

export function useAdminReports(resolved: boolean) {
  return useQuery({
    queryKey: queryKeys.admin.reports(resolved),
    queryFn: () => adminApi.reports({ resolved, limit: 50 }),
  })
}
