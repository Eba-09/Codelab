'use client';

import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  Divider,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import CloseRounded from '@mui/icons-material/CloseRounded';
import VisibilityRounded from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRounded from '@mui/icons-material/VisibilityOffRounded';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import MarkEmailReadRounded from '@mui/icons-material/MarkEmailReadRounded';
import { useAuth } from '@/context/AuthContext';
import { authErrorMessage, isSilentAuthError } from '@/lib/authErrors';
import { siteConfig } from '@/config/site';

const TITLES = {
  signin: { title: 'Нэвтрэх', sub: 'Нэвтэрвэл таны ахиц бүх төхөөрөмж дээр хадгалагдана.' },
  signup: { title: 'Бүртгүүлэх', sub: 'Бүртгэл үнэгүй. Ахиц тань бүх төхөөрөмж дээр хадгалагдана.' },
  reset: { title: 'Нууц үг сэргээх', sub: 'Бүртгэлтэй и-мэйлээ оруулбал сэргээх холбоос илгээнэ.' },
};

export default function AuthDialog({ open, initialMode = 'signin', onClose }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const { signInWithGoogle, signInWithEmail, signUp, resetPassword, notify } = useAuth();

  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(null); // 'google' | 'email' | null
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError('');
      setResetSent(false);
      setForm((f) => ({ ...f, password: '', confirm: '' }));
    }
  }, [open, initialMode]);

  const switchMode = (m) => {
    setMode(m);
    setError('');
    setResetSent(false);
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const run = async (kind, fn) => {
    setError('');
    setBusy(kind);
    try {
      await fn();
    } catch (err) {
      if (!isSilentAuthError(err)) setError(authErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const handleGoogle = () =>
    run('google', async () => {
      await signInWithGoogle();
      onClose();
      notify('Амжилттай нэвтэрлээ!');
    });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'signup') {
      if (!form.name.trim()) return setError('Нэрээ оруулна уу.');
      if (form.password.length < 6) return setError('Нууц үг дор хаяж 6 тэмдэгт байна.');
      if (form.password !== form.confirm) return setError('Нууц үг таарахгүй байна.');
      return run('email', async () => {
        await signUp(form);
        onClose();
        notify(`Тавтай морил, ${form.name.trim()}!`);
      });
    }
    if (mode === 'reset') {
      return run('email', async () => {
        try {
          await resetPassword(form.email);
        } catch (err) {
          // Бүртгэл байгаа эсэхийг задруулахгүйн тулд энэ алдааг амжилт гэж үзнэ
          if (err?.code !== 'auth/user-not-found') throw err;
        }
        setResetSent(true);
      });
    }
    return run('email', async () => {
      await signInWithEmail(form.email, form.password);
      onClose();
      notify('Амжилттай нэвтэрлээ!');
    });
  };

  const t = TITLES[mode];
  const disabled = Boolean(busy);

  return (
    <Dialog
      open={open}
      onClose={disabled ? undefined : onClose}
      fullScreen={fullScreen}
      maxWidth="xs"
      fullWidth
      PaperProps={{ sx: { borderRadius: fullScreen ? 0 : 5 } }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, pt: 1.5 }}>
        {mode === 'reset' ? (
          <IconButton onClick={() => switchMode('signin')} aria-label="Буцах">
            <ArrowBackRounded />
          </IconButton>
        ) : (
          <span />
        )}
        <IconButton onClick={onClose} aria-label="Хаах" disabled={disabled}>
          <CloseRounded />
        </IconButton>
      </Box>

      <DialogContent sx={{ px: { xs: 3, sm: 4 }, pb: 4, pt: 0 }}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 800 }}>
          {t.title}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
          {t.sub}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 3 }}>
            {error}
          </Alert>
        )}

        {mode === 'reset' && resetSent ? (
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <MarkEmailReadRounded color="primary" sx={{ fontSize: 56 }} />
            <Typography fontWeight={700} sx={{ mt: 1 }}>
              И-мэйлээ шалгана уу
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
              <b>{form.email}</b> хаяг бүртгэлтэй бол нууц үг сэргээх холбоос илгээгдлээ. Ирэхгүй бол <b>Spam</b> хавтсаа шалгаарай.
            </Typography>
            <Button variant="contained" fullWidth onClick={() => switchMode('signin')}>
              Нэвтрэх рүү буцах
            </Button>
          </Box>
        ) : (
          <>
            {mode !== 'reset' && (
              <>
                <Button
                  fullWidth
                  size="large"
                  variant="outlined"
                  onClick={handleGoogle}
                  disabled={disabled}
                  startIcon={busy === 'google' ? <CircularProgress size={18} /> : <GoogleIcon />}
                  sx={{ color: 'text.primary', borderColor: 'divider', bgcolor: '#fff', '&:hover': { bgcolor: '#F8FAFF', borderColor: '#C9D8F8' } }}
                >
                  Google-ээр {mode === 'signup' ? 'бүртгүүлэх' : 'нэвтрэх'}
                </Button>
                <Divider sx={{ my: 2.5, color: 'text.secondary', fontSize: 13 }}>эсвэл и-мэйлээр</Divider>
              </>
            )}

            <Stack component="form" spacing={2} onSubmit={handleSubmit} noValidate>
              {mode === 'signup' && (
                <TextField label="Нэр" value={form.name} onChange={set('name')} autoComplete="name" fullWidth disabled={disabled} />
              )}
              <TextField
                label="И-мэйл"
                type="email"
                value={form.email}
                onChange={set('email')}
                autoComplete="email"
                inputMode="email"
                fullWidth
                disabled={disabled}
              />
              {mode !== 'reset' && (
                <TextField
                  label="Нууц үг"
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  helperText={mode === 'signup' ? 'Дор хаяж 6 тэмдэгт' : undefined}
                  fullWidth
                  disabled={disabled}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPw((v) => !v)} edge="end" aria-label={showPw ? 'Нууц үг нуух' : 'Нууц үг харах'}>
                          {showPw ? <VisibilityOffRounded /> : <VisibilityRounded />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              )}
              {mode === 'signup' && (
                <TextField
                  label="Нууц үг давтах"
                  type={showPw ? 'text' : 'password'}
                  value={form.confirm}
                  onChange={set('confirm')}
                  autoComplete="new-password"
                  fullWidth
                  disabled={disabled}
                />
              )}

              {mode === 'signin' && (
                <Box sx={{ textAlign: 'right', mt: '-4px !important' }}>
                  <MuiLink component="button" type="button" variant="body2" onClick={() => switchMode('reset')} underline="hover">
                    Нууц үгээ мартсан уу?
                  </MuiLink>
                </Box>
              )}

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={disabled}
                startIcon={busy === 'email' ? <CircularProgress size={18} color="inherit" /> : null}
              >
                {mode === 'signin' ? 'Нэвтрэх' : mode === 'signup' ? 'Бүртгүүлэх' : 'Сэргээх холбоос илгээх'}
              </Button>
            </Stack>

            {mode !== 'reset' && (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 3 }}>
                {mode === 'signin' ? 'Бүртгэлгүй юу? ' : 'Бүртгэлтэй юу? '}
                <MuiLink
                  component="button"
                  type="button"
                  fontWeight={700}
                  underline="hover"
                  onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')}
                  sx={{ verticalAlign: 'baseline' }}
                >
                  {mode === 'signin' ? 'Бүртгүүлэх' : 'Нэвтрэх'}
                </MuiLink>
              </Typography>
            )}
          </>
        )}

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 3 }}>
          Хичээл үзэх, бодлого уншихад бүртгэл шаардлагагүй.
        </Typography>
      </DialogContent>
    </Dialog>
  );
}

function GoogleIcon() {
  return (
    <Box component="svg" viewBox="0 0 48 48" sx={{ width: 20, height: 20 }} aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </Box>
  );
}
