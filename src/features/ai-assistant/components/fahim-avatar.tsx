import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';

import { CONFIG } from 'src/global-config';

import { useFahimTheme } from '../theme';

// ----------------------------------------------------------------------

const ASSETS_BASE = `${CONFIG.assetsDir}/assets/images/fahim`;

const blinkKeyframes = keyframes`
  0%, 91%, 100% { opacity: 0; }
  93.5%, 98% { opacity: 1; }
`;

export interface FahimAvatarProps {
  size?: number;
  thinking?: boolean;
}

export function FahimAvatar({ size = 28, thinking = false }: FahimAvatarProps) {
  const { isDark } = useFahimTheme();

  if (thinking) {
    return (
      <Box
        component="img"
        src={`${ASSETS_BASE}/avatar-thinking.png`}
        alt="Fahim thinking"
        sx={{ width: size, height: size, objectFit: 'contain', flexShrink: 0, display: 'block' }}
      />
    );
  }

  const baseSrc = isDark ? `${ASSETS_BASE}/avatar.png` : `${ASSETS_BASE}/avatar-light.png`;
  const blinkSrc = isDark
    ? `${ASSETS_BASE}/avatar-blink.png`
    : `${ASSETS_BASE}/avatar-blink-light.png`;

  return (
    <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <Box
        component="img"
        src={baseSrc}
        alt="Fahim"
        sx={{ width: size, height: size, objectFit: 'contain', display: 'block' }}
      />
      <Box
        component="img"
        src={blinkSrc}
        alt=""
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          width: size,
          height: size,
          objectFit: 'contain',
          pointerEvents: 'none',
          animation: `${blinkKeyframes} 2.65s ease-in-out infinite`,
        }}
      />
    </Box>
  );
}
