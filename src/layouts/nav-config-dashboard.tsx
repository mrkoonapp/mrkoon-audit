import type { TFunction } from 'i18next';
import type { NavSectionProps } from 'src/components/nav-section';

import Box from '@mui/material/Box';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';

import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

const icon = (name: string) => (
  <SvgColor src={`${CONFIG.assetsDir}/assets/icons/navbar/${name}.svg`} />
);

const ICONS = {
  dashboard: icon('ic-dashboard'),
  clients: icon('ic-user'),
  auctions: icon('ic-order'),
  inspections: icon('ic-file'),
  sales: icon('ic-analytics'),
  operations: icon('ic-settings'),
  dataRoom: icon('ic-lock'),
  tagReport: icon('ic-label'),
  tagAnalytics: icon('ic-label'),
  inspectionBoard: icon('ic-file'),
  aiAssistant: (
    <Box
      component="img"
      src={`${CONFIG.assetsDir}/assets/images/fahim/avatar.png`}
      alt="Fahim"
      sx={{ width: 24, height: 24, objectFit: 'contain' }}
    />
  ),
  blank: icon('ic-blank'),
};

// ----------------------------------------------------------------------

/**
 * Input nav data is an array of navigation section items used to define the structure and content of a navigation bar.
 * Each section contains a subheader and an array of items, which can include nested children items.
 */
export function navData(t: TFunction<any, any>): NavSectionProps['data'] {
  return [
    /**
     * Overview
     */
    {
      subheader: t('overview'),
      items: [
        { title: t('dashboard'), path: paths.dashboard.root, icon: ICONS.dashboard },
        { title: t('clients'), path: paths.dashboard.clients, icon: ICONS.clients },
        // { title: t('auctions'), path: paths.dashboard.auctions, icon: ICONS.auctions },
        // { title: t('inspections'), path: paths.dashboard.inspections, icon: ICONS.inspections },
        // { title: t('sales'), path: paths.dashboard.sales, icon: ICONS.sales },
        // { title: t('operations'), path: paths.dashboard.operations, icon: ICONS.operations },
        // { title: t('dataRoom'), path: paths.dashboard.dataRoom, icon: ICONS.dataRoom },
        { title: t('tagReport'), path: paths.dashboard.tagReport, icon: ICONS.tagReport },
        {
          title: t('inspectionBoard'),
          path: paths.dashboard.inspectionBoard,
          icon: ICONS.inspectionBoard,
        },
        {
          title: t('aiAssistant'),
          path: paths.dashboard.aiAssistant,
          icon: ICONS.aiAssistant,
          info: (
            <Box
              component="span"
              sx={{
                px: 0.75,
                py: 0.15,
                borderRadius: 0.75,
                fontSize: '0.65rem',
                fontWeight: 700,
                lineHeight: 1.4,
                bgcolor: 'rgba(255, 171, 0, 0.18)',
                color: 'warning.main',
                border: '1px solid rgba(255, 171, 0, 0.4)',
              }}
            >
              {t('aiAssistantBeta', { defaultValue: 'Beta' })}
            </Box>
          ),
        },
      ],
    },
  ];
}
