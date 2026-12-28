// ----------------------------------------------------------------------
// API Endpoints Configuration
// ----------------------------------------------------------------------

export const endpoints = {
  // Authentication (mirrors mrkoon-admin: login with password -> OTP code verify)
  auth: {
    login: 'auth/login',
    checkLoginCode: 'auth/check_code_to_login',
    logout: 'auth/logout',
    forgetPassword: 'auth/forget_password',
    resetPassword: 'auth/reset_password',
    signup: 'auth/register',
    checkCode: 'auth/check_active_code',
    resendCode: 'auth/resend_code',
    getUserInfo: 'auth/my_info',
  },

  // General
  countries: {
    list: 'home/get_countries', // Website API endpoint for login/register screens
  },

  // Images Bucket
  imagesBucket: {
    upload: 'aws/saveImageInBucket',
    deleteFromAws: 'aws/delete_image_from_aws_using_link',
  },

  // Audit Module
  audit: {
    home: {
      kpis: 'audit/home/kpis',
      kpisParts: {
        general: 'audit/home/kpis/general',
        sellers: 'audit/home/kpis/sellers',
        buyers: 'audit/home/kpis/buyers',
        products: 'audit/home/kpis/products',
        auctions: 'audit/home/kpis/auctions',
        totalMoney: 'audit/home/kpis/total-money',
        topTags: 'audit/home/kpis/top-tags',
        payRequests: 'audit/home/kpis/pay-requests',
        companiesWithTransactions: 'audit/home/kpis/companies-with-transactions',
        buyersWithTransactions: 'audit/home/kpis/buyers-with-transactions',
      },
      transactionsChart: 'audit/home/transactions-chart',
      transactionTotals: 'audit/home/transaction-totals',
      topSellers: 'audit/home/top-sellers',
      topCategories: 'audit/home/top-categories',
      topTags: 'audit/home/top-tags',
      successRate: 'audit/home/success-rate',
      compare: 'audit/home/compare',
    },
    auctions: {
      kpis: 'audit/auctions/kpis',
      byCategory: 'audit/auctions/by-category',
      participatedClients: 'audit/auctions/participated-clients',
      list: 'audit/auctions/list',
      reportByTag: 'audit/auctions/report-by-tag',
      tagsSuccessRate: 'audit/auctions/tags-success-rate',
    },
    inspections: {
      kpis: 'audit/inspections/kpis',
      byCategory: 'audit/inspections/by-category',
      byPaymentMethod: 'audit/inspections/by-payment-method',
      list: 'audit/inspections/list',
      perAuction: 'audit/inspections/per-auction',
    },
    sales: {
      kpis: 'audit/sales/kpis',
      merchantUpdates: 'audit/sales/merchant-updates',
      newMerchants: 'audit/sales/new-merchants',
      topMerchants: 'audit/sales/top-merchants',
      topSuccess: 'audit/sales/top-success',
    },
    operations: {
      kpis: 'audit/operations/kpis',
    },
    onboarding: {
      kpis: 'audit/onboarding/kpis',
    },
    clients: {
      stats: 'audit/clients/stats',
      list: 'audit/clients/list',
    },
    tags: {
      scorecard: 'audit/tags/scorecard',
      trend: 'audit/tags/trend',
    },
    inspectionBoard: {
      board: 'audit/inspection-board',
      products: 'audit/inspection-board/products',
    },
    tagsList: 'audit/tags',
    tagGroups: 'audit/tag-groups',
  },
};
