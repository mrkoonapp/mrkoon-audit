import { m, AnimatePresence } from 'framer-motion';
import { useRef, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales';

import { useFahimTheme } from '../theme';
import { FahimWave } from './fahim-wave';

// ----------------------------------------------------------------------

const HERO_WIDTH = 156;
const HERO_HEIGHT = 123;

export function FahimHero() {
  const { t } = useTranslate();
  const { palette } = useFahimTheme();
  const [tickled, setTickled] = useState(false);
  const [tickleKey, setTickleKey] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    []
  );

  const handleTickle = useCallback(() => {
    setTickled(true);
    setTickleKey((prev) => prev + 1);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setTickled(false), 1200);
  }, []);

  return (
    <Box
      role="button"
      tabIndex={0}
      aria-label={t('fahim.name', { defaultValue: 'Fahim' })}
      onClick={handleTickle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleTickle();
        }
      }}
      sx={{
        position: 'relative',
        width: HERO_WIDTH,
        height: HERO_HEIGHT,
        flexShrink: 0,
        cursor: 'pointer',
        userSelect: 'none',
        outline: 'none',
        '&:focus-visible': {
          borderRadius: 2,
          boxShadow: `0 0 0 2px ${palette.main}`,
        },
      }}
    >
      <AnimatePresence>
        {tickled && (
          <Box
            component={m.div}
            key={tickleKey}
            initial={{ opacity: 0, y: 6, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.92 }}
            transition={{ duration: 0.18 }}
            sx={{
              position: 'absolute',
              top: -26,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              pointerEvents: 'none',
              zIndex: 2,
            }}
          >
            <Box
              sx={{
                px: 1.25,
                py: 0.4,
                borderRadius: 2,
                bgcolor: palette.bubble,
                border: `1px solid ${palette.bubbleEdge}`,
                backdropFilter: 'blur(8px)',
                boxShadow: '0 6px 16px rgba(0,0,0,0.18)',
              }}
            >
              <Typography variant="caption" sx={{ color: palette.ink, fontWeight: 600 }}>
                {t('fahim.tickle', { defaultValue: 'Hehe, that tickles!' })}
              </Typography>
            </Box>
          </Box>
        )}
      </AnimatePresence>

      <Box
        component={m.div}
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        sx={{ position: 'relative', width: HERO_WIDTH, height: HERO_HEIGHT }}
      >
        {/* Ground shadow */}
        <Box
          component={m.div}
          animate={{ scaleX: [1, 0.86, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          sx={{
            position: 'absolute',
            left: '50%',
            bottom: 2,
            width: 82,
            height: 11,
            ml: '-41px',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0) 72%)',
            pointerEvents: 'none',
          }}
        />

        <Box
          component={m.div}
          key={tickleKey}
          animate={
            tickleKey > 0
              ? {
                  rotate: [0, 10, -10, 8, -8, 4, 0],
                  y: [0, -12, 0],
                  scale: [1, 0.92, 1.04, 1],
                }
              : undefined
          }
          transition={{ duration: 0.55, ease: 'easeInOut' }}
          sx={{ position: 'relative', width: HERO_WIDTH, height: HERO_HEIGHT }}
        >
          <FahimWave width={HERO_WIDTH} height={HERO_HEIGHT} />
        </Box>
      </Box>
    </Box>
  );
}
