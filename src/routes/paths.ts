// ----------------------------------------------------------------------

const ROOTS = {
  AUTH: '/auth',
  DASHBOARD: '/dashboard',
};

// ----------------------------------------------------------------------

export const paths = {
  faqs: '/faqs',
  comingSoon: '/coming-soon',
  maintenance: '/maintenance',
  page403: '/error/403',
  page404: '/error/404',
  page500: '/error/500',
  docs: 'https://docs.minimals.cc/',
  minimalStore: 'https://mui.com/store/items/minimal-dashboard/',
  // AUTH
  auth: {
    jwt: {
      signIn: `${ROOTS.AUTH}/jwt/sign-in`,
      signUp: `${ROOTS.AUTH}/jwt/sign-up`,
      callback: `${ROOTS.AUTH}/jwt/callback`,
    },
  },
  // DASHBOARD
  dashboard: {
    root: ROOTS.DASHBOARD,
    blank: `${ROOTS.DASHBOARD}/blank`,
    aiAssistant: `${ROOTS.DASHBOARD}/ai-assistant`,
    dataRoom: `${ROOTS.DASHBOARD}/data-room`,
    tagReport: `${ROOTS.DASHBOARD}/tag-report`,
    tagAnalytics: `${ROOTS.DASHBOARD}/tag-analytics`,
    inspectionBoard: `${ROOTS.DASHBOARD}/inspection-board`,
    auctions: `${ROOTS.DASHBOARD}/auctions`,
    auctionsList: `${ROOTS.DASHBOARD}/auctions/list`,
    products: `${ROOTS.DASHBOARD}/products`,
    clients: `${ROOTS.DASHBOARD}/clients`,
    inspections: `${ROOTS.DASHBOARD}/inspections`,
    sales: `${ROOTS.DASHBOARD}/sales`,
    operations: `${ROOTS.DASHBOARD}/operations`,
    user: {
      root: `${ROOTS.DASHBOARD}/user`,
      account: `${ROOTS.DASHBOARD}/user/account`,
    },
  },
};
