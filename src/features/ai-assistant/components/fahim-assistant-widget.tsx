import { m, AnimatePresence } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import { useTheme } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { usePathname } from 'src/routes/hooks';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { useFahimTheme } from '../theme';
import { FahimWave } from './fahim-wave';
import { FahimChatPanel } from './fahim-chat-panel';

// ----------------------------------------------------------------------

const BUTTON_SIZE = 62;
const FAHIM_WIDTH = 74;
const FAHIM_HEIGHT = 58;
const NUDGE_DISMISSED_KEY = 'mrkoon_audit_fahim_nudge_dismissed';
const FAB_FAHIM_SRC = `${CONFIG.assetsDir}/assets/images/fahim/fab-fahim.png`;

export function FahimAssistantWidget() {
  const theme = useTheme();
  const pathname = usePathname();
  const { t, currentLang } = useTranslate();
  const { palette } = useFahimTheme();
  const isArabic = currentLang.value.startsWith('ar');

  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [waving, setWaving] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [showNudge, setShowNudge] = useState(() => {
    try {
      return sessionStorage.getItem(NUDGE_DISMISSED_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const waveTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (waveTimerRef.current) window.clearTimeout(waveTimerRef.current);
    },
    []
  );

  // Hide the floating widget when already viewing the full AI Assistant page
  if (pathname === paths.dashboard.aiAssistant) {
    return null;
  }

  const handleOpen = () => {
    setBurstKey((prev) => prev + 1);
    setShowNudge(false);
    try {
      sessionStorage.setItem(NUDGE_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setWaving(true);
    if (waveTimerRef.current) window.clearTimeout(waveTimerRef.current);
    waveTimerRef.current = window.setTimeout(() => setWaving(false), 1800);
  };

  const handleDismissNudge = () => {
    setShowNudge(false);
    try {
      sessionStorage.setItem(NUDGE_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  const isWaving = hovered || waving;

  return (
    <>
      <Box
        sx={{
          direction: 'ltr',
          position: 'fixed',
          right: { xs: 16, sm: 24 },
          bottom: { xs: 16, sm: 24 },
          zIndex: theme.zIndex.speedDial,
          width: BUTTON_SIZE,
          height: BUTTON_SIZE,
        }}
      >
        {/* Expanding green ring burst on open */}
        <AnimatePresence>
          {burstKey > 0 && (
            <Box
              component={m.div}
              key={burstKey}
              initial={{ scale: 1, opacity: 0.75 }}
              animate={{ scale: 1.85, opacity: 0 }}
              transition={{ duration: 0.48, ease: 'easeOut' }}
              sx={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                border: `2px solid ${palette.main}`,
                pointerEvents: 'none',
              }}
            />
          )}
        </AnimatePresence>

        {/* Nudge bubble beside the button */}
        <AnimatePresence>
          {showNudge && !open && (
            <Box
              component={m.div}
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              sx={{
                position: 'absolute',
                right: BUTTON_SIZE + 10,
                bottom: 4,
                width: 224,
                borderRadius: '16px 16px 0 16px',
                border: `1px solid ${palette.nudgeEdge}`,
                bgcolor: palette.nudge,
                backdropFilter: 'blur(12px)',
                boxShadow: `0 8px 24px rgba(0,0,0,0.32), 0 0 18px rgba(74,185,105,0.18)`,
                px: 1.75,
                py: 1.25,
                direction: isArabic ? 'rtl' : 'ltr',
              }}
            >
              <Box
                onClick={handleOpen}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleOpen();
                }}
                sx={{ cursor: 'pointer', paddingInlineEnd: 2 }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{ color: '#FFFFFF', fontWeight: 700, fontSize: '0.84rem', lineHeight: 1.35 }}
                  >
                    {t('fahim.fabTitle', { defaultValue: "Hi, I'm Fahim 👋" })}
                  </Typography>
                  <Box
                    component="span"
                    sx={{
                      px: 0.65,
                      py: 0.1,
                      borderRadius: 99,
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      lineHeight: 1.3,
                      bgcolor: 'rgba(255,171,0,0.24)',
                      color: '#FFD666',
                      border: '1px solid rgba(255,214,102,0.45)',
                      flexShrink: 0,
                    }}
                  >
                    {t('fahim.betaShort', { defaultValue: 'Beta' })}
                  </Box>
                </Box>
                <Typography
                  variant="caption"
                  sx={{ color: 'rgba(255,255,255,0.86)', display: 'block', mt: 0.25, lineHeight: 1.4 }}
                >
                  {t('fahim.fabSubtitle', {
                    defaultValue: 'Ask me anything about your Audit Dashboard.',
                  })}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: '#FFD666',
                    display: 'block',
                    mt: 0.35,
                    fontSize: '0.66rem',
                    fontWeight: 600,
                    lineHeight: 1.3,
                  }}
                >
                  {t('fahim.betaBadge', { defaultValue: 'Beta · Under Testing' })}
                </Typography>
              </Box>
              <IconButton
                size="small"
                aria-label="Close"
                onClick={handleDismissNudge}
                sx={{
                  position: 'absolute',
                  top: 4,
                  ...(isArabic ? { left: 4 } : { right: 4 }),
                  color: 'rgba(255,255,255,0.7)',
                  p: 0.35,
                  '&:hover': { color: '#FFFFFF' },
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </IconButton>
            </Box>
          )}
        </AnimatePresence>

        {/* Floating Fahim button */}
        <Box
          component={m.button}
          type="button"
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.9, y: -6 }}
          transition={{ type: 'spring', stiffness: 320, damping: 18 }}
          onClick={handleOpen}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          aria-label={t('fahim.name', { defaultValue: 'Fahim' })}
          sx={{
            position: 'relative',
            width: BUTTON_SIZE,
            height: BUTTON_SIZE,
            p: 0,
            borderRadius: '50%',
            border: `2px solid ${palette.main}`,
            bgcolor: palette.fab,
            backdropFilter: 'blur(12px)',
            boxShadow: `0 8px 24px rgba(0,0,0,0.45), 0 0 20px rgba(74,185,105,0.35)`,
            overflow: 'hidden',
            cursor: 'pointer',
            outline: 'none',
            display: 'block',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              left: -8,
              top: 2,
              width: FAHIM_WIDTH,
              height: FAHIM_HEIGHT,
            }}
          >
            <Box
              component="img"
              src={FAB_FAHIM_SRC}
              alt="Fahim"
              sx={{
                width: FAHIM_WIDTH,
                height: FAHIM_HEIGHT,
                objectFit: 'contain',
                opacity: isWaving ? 0 : 1,
                display: 'block',
              }}
            />
            {isWaving && (
              <Box sx={{ position: 'absolute', inset: 0 }}>
                <FahimWave width={FAHIM_WIDTH} height={FAHIM_HEIGHT} />
              </Box>
            )}
          </Box>
        </Box>
        <Box
          component="span"
          sx={{
            position: 'absolute',
            top: -6,
            right: -4,
            pointerEvents: 'none',
            px: 0.65,
            py: 0.1,
            borderRadius: 99,
            bgcolor: '#FFAB00',
            color: '#1C252E',
            fontSize: '0.58rem',
            fontWeight: 800,
            letterSpacing: '0.04em',
            lineHeight: 1.4,
            boxShadow: '0 2px 8px rgba(0,0,0,0.35)',
          }}
        >
          BETA
        </Box>
      </Box>

      {/* Slide-over chat drawer */}
      <Drawer
        anchor={isArabic ? 'left' : 'right'}
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            sx: {
              width: { xs: '100vw', sm: 460, md: 480 },
              maxWidth: '100vw',
              p: 0,
              bgcolor: palette.page,
              backgroundImage: 'none',
            },
          },
        }}
      >
        <FahimChatPanel variant="drawer" onClose={handleClose} />
      </Drawer>
    </>
  );
}
