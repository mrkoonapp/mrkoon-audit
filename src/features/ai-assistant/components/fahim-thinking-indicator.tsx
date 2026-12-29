import { useState, useEffect } from 'react';
import { m, AnimatePresence } from 'framer-motion';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales';

import { useFahimTheme } from '../theme';
import { FahimAvatar } from './fahim-avatar';

import type { AssistantStatusEvent } from '../services/fahim-assistant.api';

// ----------------------------------------------------------------------

const STEP_MS = 1400;

export interface FahimThinkingIndicatorProps {
  liveStatus?: AssistantStatusEvent | null;
}

export function FahimThinkingIndicator({ liveStatus }: FahimThinkingIndicatorProps) {
  const { t } = useTranslate();
  const { palette } = useFahimTheme();
  const [stepIndex, setStepIndex] = useState(0);

  const defaultSteps = [
    t('fahim.statusLabels.thinking', { defaultValue: 'Thinking...' }),
    t('fahim.statusLabels.analyzing', { defaultValue: 'Analyzing your question...' }),
    t('fahim.statusLabels.fetching', { defaultValue: 'Fetching live dashboard data...' }),
    t('fahim.statusLabels.finalizing', { defaultValue: 'Preparing your summary...' }),
  ];

  useEffect(() => {
    if (liveStatus) return undefined;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % defaultSteps.length);
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [defaultSteps.length, liveStatus]);

  const resolveStatusText = (evt: AssistantStatusEvent): string => {
    if (evt.stage === 'finalizing') {
      return t('fahim.statusLabels.finalizing', { defaultValue: 'Preparing your summary...' });
    }
    if (evt.stage === 'checking_faq') {
      return t('fahim.statusLabels.thinking', { defaultValue: 'Checking quick answers...' });
    }
    if (evt.stage === 'tool') {
      const tool = (evt.toolName || '').toLowerCase();
      if (tool.includes('home_kpis') || tool.includes('home_transactions') || tool.includes('home_')) {
        return t('fahim.statusLabels.overviewKpis', { defaultValue: 'Pulling Overview KPIs...' });
      }
      if (tool.includes('clients')) {
        return t('fahim.statusLabels.clients', { defaultValue: 'Querying clients funnel...' });
      }
      if (tool.includes('inspection_board') || tool.includes('inspections')) {
        return t('fahim.statusLabels.inspections', { defaultValue: 'Checking inspection board...' });
      }
      if (tool.includes('tags')) {
        return t('fahim.statusLabels.tags', { defaultValue: 'Loading tag investment report...' });
      }
      if (tool.includes('auction')) {
        return t('fahim.statusLabels.auctions', { defaultValue: 'Analyzing auctions data...' });
      }
      if (tool.includes('search_admin_apis')) {
        return t('fahim.statusLabels.searchingApis', { defaultValue: 'Finding the right API...' });
      }
      if (tool.includes('execute_admin_api')) {
        return t('fahim.statusLabels.executingApi', { defaultValue: 'Fetching live data...' });
      }
      return t('fahim.statusLabels.fetching', { defaultValue: 'Fetching live dashboard data...' });
    }
    return t('fahim.statusLabels.thinking', { defaultValue: 'Thinking...' });
  };

  const activeText = liveStatus
    ? resolveStatusText(liveStatus)
    : defaultSteps[stepIndex % defaultSteps.length];
  const activeKey = liveStatus
    ? `live_${liveStatus.stage}_${liveStatus.toolName || ''}`
    : `step_${stepIndex}`;

  return (
    <Box
      role="status"
      aria-live="polite"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1.25,
        alignSelf: 'flex-start',
        px: 1.5,
        py: 1,
        borderRadius: 99,
        bgcolor: palette.bubble,
        border: `1px solid ${palette.bubbleEdge}`,
        backdropFilter: 'blur(10px)',
      }}
    >
      <FahimAvatar size={28} thinking />
      <Box sx={{ position: 'relative', height: 22, overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
        <AnimatePresence mode="wait">
          <Box
            component={m.div}
            key={activeKey}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
          >
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: palette.main,
                flexShrink: 0,
              }}
            />
            <Typography
              variant="caption"
              sx={{
                color: palette.status,
                fontWeight: 600,
                fontSize: '0.8rem',
                whiteSpace: 'nowrap',
              }}
            >
              {activeText}
            </Typography>
          </Box>
        </AnimatePresence>
      </Box>
    </Box>
  );
}
