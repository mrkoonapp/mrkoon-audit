import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';

import { CONFIG } from 'src/global-config';

// ----------------------------------------------------------------------

const ASSETS_BASE = `${CONFIG.assetsDir}/assets/images/fahim`;
const WAVE_FRAMES = [
  `${ASSETS_BASE}/wave-1.png`,
  `${ASSETS_BASE}/wave-2.png`,
  `${ASSETS_BASE}/wave-3.png`,
  `${ASSETS_BASE}/wave-4.png`,
] as const;

const FRAME_ORDER = [0, 1, 2, 3, 2, 1];
const FRAME_MS = 100;

export interface FahimWaveProps {
  width: number;
  height: number;
}

export function FahimWave({ width, height }: FahimWaveProps) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStep((prev) => (prev + 1) % FRAME_ORDER.length);
    }, FRAME_MS);

    return () => window.clearInterval(timer);
  }, []);

  const visible = FRAME_ORDER[step];

  return (
    <Box sx={{ position: 'relative', width, height, flexShrink: 0 }}>
      {WAVE_FRAMES.map((src, idx) => (
        <Box
          key={src}
          component="img"
          src={src}
          alt={idx === 0 ? 'Fahim waving' : ''}
          aria-hidden={idx !== 0}
          sx={{
            position: 'absolute',
            inset: 0,
            width,
            height,
            objectFit: 'contain',
            opacity: idx === visible ? 1 : 0,
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        />
      ))}
    </Box>
  );
}
