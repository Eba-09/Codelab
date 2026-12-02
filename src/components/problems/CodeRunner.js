'use client';

import dynamic from 'next/dynamic';
import { Box, Button, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import TerminalRounded from '@mui/icons-material/TerminalRounded';
import LockRounded from '@mui/icons-material/LockRounded';
import LoginRounded from '@mui/icons-material/LoginRounded';
import { useAuth } from '@/context/AuthContext';
import { runnerConfig } from '@/config/runner';

/**
 * Бодлогын хуудсан дахь "Код бичих" хэсэг.
 * Энэ файл хөнгөн — эрхийг шалгаад, эрхтэй бол л засварлагчийг (CodeMirror, ~150 KB) ачаална.
 */
const CodeWorkspace = dynamic(() => import('./CodeWorkspace'), {
  ssr: false,
  loading: () => (
    <Box sx={{ display: 'grid', placeItems: 'center', height: 420 }}>
      <CircularProgress />
    </Box>
  ),
});

export default function CodeRunner({ problem }) {
  const { enabled, user, loading, isStudent, isAdmin, progressReady, openAuth } = useAuth();
  if (!enabled || !runnerConfig.enabled) return null;

  const allowed = Boolean(user) && (!runnerConfig.studentsOnly || isStudent || isAdmin);

  return (
    <Paper variant="outlined" sx={{ mt: 2.5, overflow: 'hidden' }}>
      <Stack direction="row" alignItems="center" spacing={1.25} sx={{ px: { xs: 2, md: 3 }, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <TerminalRounded color="primary" />
        <Typography variant="h6" component="h2" sx={{ flex: 1 }}>
          Код бичиж шалгах
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
          C++17 · g++ -O2
        </Typography>
      </Stack>

      {loading || (user && !progressReady) ? (
        <Box sx={{ display: 'grid', placeItems: 'center', height: 160 }}>
          <CircularProgress size={28} />
        </Box>
      ) : allowed ? (
        <CodeWorkspace problem={problem} />
      ) : (
        <Gate
          icon={user ? <LockRounded /> : <LoginRounded />}
          title={user ? 'Сургалтын сурагчдад зориулагдсан' : 'Код ажиллуулахын тулд нэвтэрнэ үү'}
          text={
            user
              ? 'Кодоо сайт дээрээ бичиж, жишээ тестүүдээр шалгах боломж манай сургалтад хамрагдаж буй сурагчдад нээлттэй. Багшдаа хандаж эрхээ нээлгээрэй.'
              : 'Нэвтэрсэн сурагчид кодоо энд бичээд жишээ тестүүдээр шууд шалгах боломжтой.'
          }
          action={
            !user && (
              <Button variant="contained" startIcon={<LoginRounded />} onClick={() => openAuth('signin')}>
                Нэвтрэх
              </Button>
            )
          }
        />
      )}
    </Paper>
  );
}

function Gate({ icon, title, text, action }) {
  return (
    <Box sx={{ p: { xs: 3, md: 4 }, textAlign: 'center' }}>
      <Box sx={{ width: 52, height: 52, mx: 'auto', mb: 1.5, borderRadius: 3, display: 'grid', placeItems: 'center', bgcolor: 'rgba(30,99,233,0.1)', color: 'primary.main' }}>
        {icon}
      </Box>
      <Typography fontWeight={700}>{title}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, mb: action ? 2.5 : 0, maxWidth: 440, mx: 'auto' }}>
        {text}
      </Typography>
      {action}
    </Box>
  );
}
