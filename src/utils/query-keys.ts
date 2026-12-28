// ----------------------------------------------------------------------
// Query Keys Factory
// Centralized query key management for TanStack Query
// ----------------------------------------------------------------------

/**
 * Query keys factory
 * Provides consistent and type-safe query keys for TanStack Query
 */
export const queryKeys = {
  // Auth queries
  auth: {
    all: ['auth'] as const,
    user: () => [...queryKeys.auth.all, 'user'] as const,
    profile: () => [...queryKeys.auth.all, 'profile'] as const,
  },

  // General
  general: {
    countries: ['general', 'countries'] as const,
    exchangeRate: (from: string, to: string) => ['general', 'exchangeRate', from, to] as const,
  },

  // Audit
  audit: {
    all: ['audit'] as const,
    home: {
      kpis: (filters: any) => [...queryKeys.audit.all, 'home', 'kpis', filters] as const,
      kpisGeneral: (filters: any) =>
        [...queryKeys.audit.all, 'home', 'kpis', 'general', filters] as const,
      kpisSellers: (filters: any) =>
        [...queryKeys.audit.all, 'home', 'kpis', 'sellers', filters] as const,
      kpisBuyers: (filters: any) =>
        [...queryKeys.audit.all, 'home', 'kpis', 'buyers', filters] as const,
      kpisProducts: (filters: any) =>
        [...queryKeys.audit.all, 'home', 'kpis', 'products', filters] as const,
      kpisAuctions: (filters: any) =>
        [...queryKeys.audit.all, 'home', 'kpis', 'auctions', filters] as const,
      kpisTotalMoney: (filters: any) =>
        [...queryKeys.audit.all, 'home', 'kpis', 'totalMoney', filters] as const,
      kpisTopTags: (filters: any) =>
        [...queryKeys.audit.all, 'home', 'kpis', 'topTags', filters] as const,
      kpisPayRequests: (filters: any) =>
        [...queryKeys.audit.all, 'home', 'kpis', 'payRequests', filters] as const,
      kpisCompaniesWithTransactions: (filters: any) =>
        [...queryKeys.audit.all, 'home', 'kpis', 'companiesWithTransactions', filters] as const,
      kpisBuyersWithTransactions: (filters: any) =>
        [...queryKeys.audit.all, 'home', 'kpis', 'buyersWithTransactions', filters] as const,
      transactionsChart: (filters: any) =>
        [...queryKeys.audit.all, 'home', 'transactionsChart', filters] as const,
      transactionTotals: (filters: any) =>
        [...queryKeys.audit.all, 'home', 'transactionTotals', filters] as const,
      topSellers: (filters: any) =>
        [...queryKeys.audit.all, 'home', 'topSellers', filters] as const,
      topCategories: (filters: any) =>
        [...queryKeys.audit.all, 'home', 'topCategories', filters] as const,
      topTags: (filters: any) => [...queryKeys.audit.all, 'home', 'topTags', filters] as const,
      successRate: (filters: any) =>
        [...queryKeys.audit.all, 'home', 'successRate', filters] as const,
      compare: (filters: any) => [...queryKeys.audit.all, 'home', 'compare', filters] as const,
    },
    auctions: {
      kpis: (filters: any) => [...queryKeys.audit.all, 'auctions', 'kpis', filters] as const,
      byCategory: (filters: any) =>
        [...queryKeys.audit.all, 'auctions', 'byCategory', filters] as const,
      participatedClients: (filters: any) =>
        [...queryKeys.audit.all, 'auctions', 'participatedClients', filters] as const,
      list: (filters: any) => [...queryKeys.audit.all, 'auctions', 'list', filters] as const,
      reportByTag: (filters: any) =>
        [...queryKeys.audit.all, 'auctions', 'reportByTag', filters] as const,
      tagsSuccessRate: (filters: any) =>
        [...queryKeys.audit.all, 'auctions', 'tagsSuccessRate', filters] as const,
    },
    inspections: {
      kpis: (filters: any) => [...queryKeys.audit.all, 'inspections', 'kpis', filters] as const,
      byCategory: (filters: any) =>
        [...queryKeys.audit.all, 'inspections', 'byCategory', filters] as const,
      byPaymentMethod: (filters: any) =>
        [...queryKeys.audit.all, 'inspections', 'byPaymentMethod', filters] as const,
      list: (filters: any) => [...queryKeys.audit.all, 'inspections', 'list', filters] as const,
      perAuction: (filters: any) =>
        [...queryKeys.audit.all, 'inspections', 'perAuction', filters] as const,
    },
    sales: {
      kpis: (filters: any) => [...queryKeys.audit.all, 'sales', 'kpis', filters] as const,
      merchantUpdates: (filters: any) =>
        [...queryKeys.audit.all, 'sales', 'merchantUpdates', filters] as const,
      newMerchants: (filters: any) =>
        [...queryKeys.audit.all, 'sales', 'newMerchants', filters] as const,
      topMerchants: (filters: any) =>
        [...queryKeys.audit.all, 'sales', 'topMerchants', filters] as const,
      topSuccess: (filters: any) =>
        [...queryKeys.audit.all, 'sales', 'topSuccess', filters] as const,
    },
    operations: {
      kpis: (filters: any) => [...queryKeys.audit.all, 'operations', 'kpis', filters] as const,
    },
    onboarding: {
      kpis: (filters: any) => [...queryKeys.audit.all, 'onboarding', 'kpis', filters] as const,
    },
    clients: {
      stats: (filters: any) => [...queryKeys.audit.all, 'clients', 'stats', filters] as const,
      list: (filters: any) => [...queryKeys.audit.all, 'clients', 'list', filters] as const,
    },
    tags: {
      scorecard: (params: any) => [...queryKeys.audit.all, 'tags', 'scorecard', params] as const,
      trend: (params: any) => [...queryKeys.audit.all, 'tags', 'trend', params] as const,
    },
    inspectionBoard: {
      all: () => [...queryKeys.audit.all, 'inspectionBoard'] as const,
      board: (params: any) => [...queryKeys.audit.inspectionBoard.all(), 'board', params] as const,
      products: (params: any) =>
        [...queryKeys.audit.inspectionBoard.all(), 'products', params] as const,
    },
    tagsList: (filters: any) => [...queryKeys.audit.all, 'tagsList', filters] as const,
    tagGroups: (filters: any) => [...queryKeys.audit.all, 'tagGroups', filters] as const,
  },
} as const;

// ----------------------------------------------------------------------

/**
 * Helper function to invalidate all queries related to a specific entity
 */
export const invalidateEntityQueries = {
  auth: () => queryKeys.auth.all,
} as const;
