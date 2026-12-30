import type { IconifyName } from 'src/components/iconify';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import { useFahimTheme } from '../theme';
import { FahimHero } from './fahim-hero';

// ----------------------------------------------------------------------

interface FeaturedCard {
  icon: IconifyName;
  titleKey: string;
  defaultTitle: string;
  questionKey: string;
  defaultQuestion: string;
}

const FEATURED_CARDS: FeaturedCard[] = [
  {
    icon: 'solar:chart-square-outline',
    titleKey: 'fahim.featured.overview',
    defaultTitle: 'Overview KPIs & GMV',
    questionKey: 'fahim.suggestions.overviewSummary',
    defaultQuestion: 'Give me a summary of our Overview KPIs, GMV, and active users.',
  },
  {
    icon: 'solar:users-group-rounded-bold',
    titleKey: 'fahim.featured.clients',
    defaultTitle: 'Clients Funnel',
    questionKey: 'fahim.suggestions.clientsFunnel',
    defaultQuestion: 'Show the clients funnel stats: registered, verified, paid insurance, and transacted.',
  },
  {
    icon: 'solar:file-check-bold-duotone',
    titleKey: 'fahim.featured.inspections',
    defaultTitle: 'Inspection Board',
    questionKey: 'fahim.suggestions.inspectionBoard',
    defaultQuestion: 'Summarize the current inspection board and overdue products.',
  },
];

const SUGGESTION_CHIPS = [
  {
    key: 'fahim.suggestions.topTags',
    fallback: 'Top tags by GMV',
  },
  {
    key: 'fahim.suggestions.auctionsRate',
    fallback: 'Auctions success rate',
  },
  {
    key: 'fahim.suggestions.topSellers',
    fallback: 'Top performing sellers',
  },
  {
    key: 'fahim.suggestions.compareCountries',
    fallback: 'Compare Egypt vs Saudi Arabia',
  },
];

export interface FahimWelcomeProps {
  adminName?: string;
  disabled?: boolean;
  compact?: boolean;
  onAsk: (question: string) => void;
}

export function FahimWelcome({ adminName, disabled = false, compact = false, onAsk }: FahimWelcomeProps) {
  const { t } = useTranslate();
  const { palette, isDark } = useFahimTheme();

  const firstName = (adminName || '').trim().split(/\s+/)[0];
  const isolatedName = firstName ? `\u2068${firstName}\u2069` : '';
  const greeting = isolatedName
    ? t('fahim.greeting', { name: isolatedName, defaultValue: `Hi ${isolatedName}!` })
    : t('fahim.greetingGuest', { defaultValue: 'Hi there!' });

  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: compact ? 440 : 680,
        mx: 'auto',
        my: 'auto',
        py: compact ? 2 : 4,
        px: compact ? 0.5 : 2,
      }}
    >
      {/* Greeting + Waving Fahim */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1.5}
        sx={{ mb: 1, mt: 2 }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant={compact ? 'h4' : 'h3'}
            sx={{ color: palette.ink, fontWeight: 700, lineHeight: 1.25 }}
          >
            {greeting}
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: palette.muted, mt: 0.75, lineHeight: 1.6 }}
          >
            {t('fahim.intro', {
              defaultValue:
                "I'm Fahim, your Mrkoon Audit assistant. Ask me anything about KPIs, clients, inspections, tags, or auctions.",
            })}
          </Typography>
        </Box>
        <FahimHero />
      </Stack>

      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{
          mt: 1.5,
          px: 1.5,
          py: 0.9,
          borderRadius: 1.5,
          bgcolor: isDark ? 'rgba(255,171,0,0.12)' : 'rgba(255,171,0,0.10)',
          border: `1px solid ${isDark ? 'rgba(255,214,102,0.35)' : 'rgba(255,171,0,0.35)'}`,
        }}
      >
        <Box
          component="span"
          sx={{
            px: 0.75,
            py: 0.15,
            borderRadius: 99,
            fontSize: '0.68rem',
            fontWeight: 700,
            letterSpacing: '0.03em',
            bgcolor: isDark ? 'rgba(255,171,0,0.24)' : 'rgba(255,171,0,0.22)',
            color: isDark ? '#FFD666' : '#9A5B00',
            flexShrink: 0,
          }}
        >
          {t('fahim.betaShort', { defaultValue: 'Beta' })}
        </Box>
        <Typography
          variant="caption"
          sx={{
            color: isDark ? '#FFE7A3' : '#7A4800',
            lineHeight: 1.45,
            fontWeight: 500,
          }}
        >
          {t('fahim.betaNotice', {
            defaultValue: 'Beta version — currently under testing (read-only live production data).',
          })}
        </Typography>
      </Stack>

      <Typography
        variant="overline"
        sx={{
          display: 'block',
          color: palette.muted,
          letterSpacing: '0.08em',
          mt: 2.5,
          mb: 1.25,
          fontWeight: 600,
        }}
      >
        {t('fahim.mostAsked', { defaultValue: 'MOST ASKED' })}
      </Typography>

      {/* Featured Cards */}
      <Stack spacing={1.25}>
        {FEATURED_CARDS.map((card) => {
          const title = t(card.titleKey, { defaultValue: card.defaultTitle });
          const question = t(card.questionKey, { defaultValue: card.defaultQuestion });
          return (
            <Box
              key={card.titleKey}
              component="button"
              type="button"
              disabled={disabled}
              onClick={() => onAsk(question)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.75,
                width: '100%',
                textAlign: 'start',
                p: 1.75,
                borderRadius: 2.25,
                bgcolor: palette.card,
                border: `1px solid ${palette.bubbleEdge}`,
                cursor: disabled ? 'not-allowed' : 'pointer',
                opacity: disabled ? 0.55 : 1,
                transition: 'border-color 150ms ease, background-color 150ms ease, transform 150ms ease',
                '&:hover': disabled
                  ? undefined
                  : {
                      borderColor: palette.mainEdge,
                      bgcolor: palette.mainSoft,
                      transform: 'translateY(-1px)',
                    },
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1.5,
                  bgcolor: palette.mainTile,
                  color: palette.main,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Iconify icon={card.icon} width={22} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  variant="subtitle2"
                  sx={{ color: palette.ink, fontWeight: 600 }}
                >
                  {title}
                </Typography>
                <Typography
                  variant="caption"
                  noWrap
                  sx={{ color: palette.muted, display: 'block', mt: 0.25 }}
                >
                  {question}
                </Typography>
              </Box>
            </Box>
          );
        })}
      </Stack>

      {/* Suggestion Chips */}
      <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mt: 2.5 }}>
        {SUGGESTION_CHIPS.map((chip) => {
          const label = t(chip.key, { defaultValue: chip.fallback });
          return (
            <Chip
              key={chip.key}
              variant="outlined"
              label={label}
              clickable
              disabled={disabled}
              onClick={() => onAsk(label)}
              sx={{
                height: 36,
                px: 0.75,
                bgcolor: isDark ? 'rgba(255,255,255,0.08)' : palette.chip,
                color: isDark ? '#F1F7F9' : palette.ink,
                borderColor: isDark ? 'rgba(255,255,255,0.22)' : palette.chipEdge,
                borderRadius: 99,
                fontSize: '0.825rem',
                fontWeight: 500,
                transition: 'border-color 150ms ease, background-color 150ms ease, transform 150ms ease',
                '& .MuiChip-label': {
                  color: 'inherit',
                  px: 1.5,
                },
                '&:hover': {
                  bgcolor: isDark ? 'rgba(74,185,105,0.18)' : palette.mainSoft,
                  borderColor: palette.mainEdge,
                  color: isDark ? '#FFFFFF' : palette.ink,
                  transform: 'translateY(-1px)',
                },
              }}
            />
          );
        })}
      </Stack>
    </Box>
  );
}
