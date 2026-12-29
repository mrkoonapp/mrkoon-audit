import type { IconifyName } from 'src/components/iconify';
import type { DashboardFilters } from 'src/components/dashboard';
import type { ClientStage, ClientSortBy, ClientTagType } from 'src/api/clients-audit';

import { DATE_PERIODS } from 'src/utils/constants';

import { getPeriodRange, defaultDashboardFilters } from 'src/components/dashboard';

// ----------------------------------------------------------------------

export const CLIENT_STAGES: Exclude<ClientStage, 'all'>[] = [
  'registered',
  'verified',
  'paid_insurance',
  'transacted',
];

export function getClientsDefaultFilters(): DashboardFilters {
  return {
    ...defaultDashboardFilters,
    period: DATE_PERIODS.ALL_TIME,
    ...getPeriodRange(DATE_PERIODS.ALL_TIME),
  };
}

export type ClientSortOption = {
  value: ClientSortBy;
  labelKey: string;
};

export const CLIENT_SORT_OPTIONS: ClientSortOption[] = [
  { value: 'register_date', labelKey: 'dashboard.clientsList.columns.registerDate' },
  { value: 'first_action_date', labelKey: 'dashboard.clientsList.columns.firstActionDate' },
  { value: 'insurance_date', labelKey: 'dashboard.clientsList.columns.insuranceDate' },
  { value: 'transaction_date', labelKey: 'dashboard.clientsList.columns.transactionDate' },
  { value: 'id', labelKey: 'dashboard.clientsList.columns.id' },
  { value: 'name', labelKey: 'dashboard.clientsList.columns.name' },
];

export type ClientKpiColor = 'primary' | 'info' | 'warning' | 'success';

export type ClientKpiConfigItem = {
  key: 'registered' | 'verified' | 'paidInsurance' | 'transacted';
  stage: Exclude<ClientStage, 'all'>;
  responseField:
    | 'registered_users'
    | 'verified_users'
    | 'paid_insurance_users'
    | 'transacted_users';
  icon: IconifyName;
  color: ClientKpiColor;
};

export const CLIENT_KPI_CONFIG: ClientKpiConfigItem[] = [
  {
    key: 'registered',
    stage: 'registered',
    responseField: 'registered_users',
    icon: 'solar:users-group-rounded-bold-duotone',
    color: 'primary',
  },
  {
    key: 'verified',
    stage: 'verified',
    responseField: 'verified_users',
    icon: 'solar:verified-check-bold',
    color: 'info',
  },
  {
    key: 'paidInsurance',
    stage: 'paid_insurance',
    responseField: 'paid_insurance_users',
    icon: 'solar:shield-check-bold-duotone',
    color: 'warning',
  },
  {
    key: 'transacted',
    stage: 'transacted',
    responseField: 'transacted_users',
    icon: 'solar:transfer-horizontal-bold-duotone',
    color: 'success',
  },
];

export const CLIENT_TAG_TYPE_OPTIONS: {
  value: 'all' | ClientTagType;
  key: 'all' | 'scrap' | 'stagnant';
}[] = [
  { value: 'all', key: 'all' },
  { value: 1, key: 'scrap' },
  { value: 3, key: 'stagnant' },
];

export const CLIENT_ROWS_PER_PAGE_OPTIONS = [10, 15, 25, 50];
export const CLIENT_DEFAULT_ROWS_PER_PAGE = 15;
