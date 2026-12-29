import type { DashboardFilters } from 'src/components/dashboard';

import dayjs from 'dayjs';
import { useQuery, keepPreviousData } from '@tanstack/react-query';

import { endpoints } from 'src/utils/endpoints';
import { queryKeys } from 'src/utils/query-keys';
import { fIsAfter } from 'src/utils/format-time';
import { DATE_PERIODS } from 'src/utils/constants';

import axiosInstance from 'src/lib/axios';

// ----------------------------------------------------------------------
// Types
// ----------------------------------------------------------------------

export type ClientStage = 'all' | 'registered' | 'verified' | 'paid_insurance' | 'transacted';

export type ClientSortBy =
  | 'id'
  | 'name'
  | 'register_date'
  | 'first_action_date'
  | 'insurance_date'
  | 'transaction_date';

export type SortDir = 'asc' | 'desc';

export type ClientTagType = 1 | 3;

export type LocalizedLabel = string | { en?: string; ar?: string; 'ar-EG'?: string; 'ar-SA'?: string };

export interface ClientsAuditFilters extends DashboardFilters {
  tagType?: ClientTagType | null;
  tagId: number | null;
  stage: ClientStage;
  search: string;
  sortBy: ClientSortBy;
  sortDir: SortDir;
  page: number; // 1-based for backend
  perPage: number;
}

export interface ClientsStatsResponse {
  registered_users: number;
  verified_users: number;
  paid_insurance_users: number;
  transacted_users: number;
}

export interface ClientTagOption {
  id: number;
  name: LocalizedLabel;
  is_primary?: boolean;
  type?: number | null;
}

export interface ClientCategoryFallback {
  id: number;
  name: LocalizedLabel;
}

export interface ClientAuditItem {
  id: number;
  name: string | null;
  phone: string | null;
  image: string | null;
  country_id: number | null;
  register_date: string | null;
  first_action_date: string | null;
  insurance_date: string | null;
  transaction_date: string | null;
  main_tag: ClientTagOption | null;
  tags: ClientTagOption[];
  category_fallback: ClientCategoryFallback | null;
}

export interface ClientsListResponse {
  data: ClientAuditItem[];
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
}

// ----------------------------------------------------------------------
// Query Param Builders
// ----------------------------------------------------------------------

export function isValidClientsDateRange(
  filters: Pick<ClientsAuditFilters, 'period' | 'startDate' | 'endDate'>
): boolean {
  if (filters.period !== DATE_PERIODS.CUSTOM) {
    return true;
  }

  return Boolean(filters.startDate && filters.endDate && !fIsAfter(filters.startDate, filters.endDate));
}

export function buildClientsStatsParams(
  filters: Pick<
    ClientsAuditFilters,
    'period' | 'startDate' | 'endDate' | 'country' | 'tagType' | 'tagId'
  >
): Record<string, string | number> {
  const params: Record<string, string | number> = {};

  if (filters.period === DATE_PERIODS.ALL_TIME) {
    params.period = 'all_time';
  } else {
    if (filters.startDate) {
      params.date_from = dayjs(filters.startDate).format('YYYY-MM-DD');
    }
    if (filters.endDate) {
      params.date_to = dayjs(filters.endDate).format('YYYY-MM-DD');
    }
  }

  if (filters.country) {
    params.country_id = filters.country;
  }

  if (filters.tagType !== null && filters.tagType !== undefined) {
    params.tag_type = filters.tagType;
  }

  if (filters.tagId !== null && filters.tagId !== undefined) {
    params.tag_id = filters.tagId;
  }

  return params;
}

export function buildClientsListParams(
  filters: ClientsAuditFilters
): Record<string, string | number> {
  const params: Record<string, string | number> = {
    ...buildClientsStatsParams(filters),
    stage: filters.stage,
    sort_by: filters.sortBy,
    sort_dir: filters.sortDir,
    page: filters.page,
    per_page: filters.perPage,
  };

  const trimmedSearch = filters.search.trim();
  if (trimmedSearch) {
    params.search = trimmedSearch;
  }

  return params;
}

// ----------------------------------------------------------------------
// Hooks
// ----------------------------------------------------------------------

export function useGetClientsAuditStats(
  filters: Pick<
    ClientsAuditFilters,
    'period' | 'startDate' | 'endDate' | 'country' | 'tagType' | 'tagId'
  >,
  options?: { enabled?: boolean }
) {
  const params = buildClientsStatsParams(filters);

  return useQuery({
    queryKey: queryKeys.audit.clients.stats(params),
    queryFn: async ({ signal }) => {
      const response = await axiosInstance.get<{ data: ClientsStatsResponse }>(
        endpoints.audit.clients.stats,
        { params, signal }
      );
      return response.data.data;
    },
    enabled: options?.enabled ?? true,
    staleTime: 0,
    placeholderData: keepPreviousData,
  });
}

export function useGetClientsAuditList(
  filters: ClientsAuditFilters,
  options?: { enabled?: boolean }
) {
  const params = buildClientsListParams(filters);

  return useQuery({
    queryKey: queryKeys.audit.clients.list(params),
    queryFn: async ({ signal }) => {
      const response = await axiosInstance.get<{ data: ClientsListResponse }>(
        endpoints.audit.clients.list,
        { params, signal }
      );
      return response.data.data;
    },
    enabled: options?.enabled ?? true,
    staleTime: 0,
    placeholderData: keepPreviousData,
  });
}
