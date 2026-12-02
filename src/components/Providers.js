'use client';

import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { MotionConfig } from 'framer-motion';
import theme from '@/theme/theme';
import { AuthProvider } from '@/context/AuthContext';

export default function Providers({ children }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {/* Хэрэглэгч "reduce motion" тохиргоотой бол анимацыг багасгана */}
      <MotionConfig reducedMotion="user">
        <AuthProvider>{children}</AuthProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
