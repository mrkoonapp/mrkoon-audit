import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales';

import { useFahimTheme } from '../theme';

// ----------------------------------------------------------------------

export interface FahimMessageRatingProps {
  rating?: 'up' | 'down' | null;
  onRate: (rating: 'up' | 'down') => void;
}

function ThumbUpSvg({ filled }: { filled: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 10v12" />
      <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
    </svg>
  );
}

function ThumbDownSvg({ filled }: { filled: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 14V2" />
      <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
    </svg>
  );
}

export function FahimMessageRating({ rating, onRate }: FahimMessageRatingProps) {
  const { t } = useTranslate();
  const { palette } = useFahimTheme();

  const isUp = rating === 'up';
  const isDown = rating === 'down';

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.75 }}>
      <Typography variant="caption" sx={{ color: palette.muted, fontSize: '0.72rem' }}>
        {t('fahim.wasHelpful', { defaultValue: 'Was Fahim helpful?' })}
      </Typography>
      <IconButton
        size="small"
        aria-label="Helpful"
        aria-pressed={isUp}
        onClick={() => onRate('up')}
        sx={{
          width: 26,
          height: 26,
          color: isUp ? palette.main : palette.muted,
          bgcolor: isUp ? 'rgba(74,185,105,0.14)' : 'transparent',
          border: `1px solid ${isUp ? 'rgba(74,185,105,0.5)' : 'transparent'}`,
          '&:hover': { bgcolor: 'rgba(74,185,105,0.16)', color: palette.main },
        }}
      >
        <ThumbUpSvg filled={isUp} />
      </IconButton>
      <IconButton
        size="small"
        aria-label="Not helpful"
        aria-pressed={isDown}
        onClick={() => onRate('down')}
        sx={{
          width: 26,
          height: 26,
          color: isDown ? palette.error : palette.muted,
          bgcolor: isDown ? 'rgba(238,52,39,0.14)' : 'transparent',
          border: `1px solid ${isDown ? 'rgba(238,52,39,0.45)' : 'transparent'}`,
          '&:hover': { bgcolor: 'rgba(238,52,39,0.14)', color: palette.error },
        }}
      >
        <ThumbDownSvg filled={isDown} />
      </IconButton>
    </Box>
  );
}
