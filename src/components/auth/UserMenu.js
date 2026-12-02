'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Avatar, Box, Button, Divider, IconButton, ListItemIcon, Menu, MenuItem, Skeleton, Tooltip, Typography } from '@mui/material';
import LoginRounded from '@mui/icons-material/LoginRounded';
import LogoutRounded from '@mui/icons-material/LogoutRounded';
import PersonRounded from '@mui/icons-material/PersonRounded';
import AdminPanelSettingsRounded from '@mui/icons-material/AdminPanelSettingsRounded';
import { useAuth } from '@/context/AuthContext';

export const initials = (name = '', email = '') => (name.trim() || email || '?').charAt(0).toUpperCase();

export function UserAvatar({ user, profile, size = 36 }) {
  const name = profile?.displayName || user?.displayName || '';
  return (
    <Avatar
      src={user?.photoURL || undefined}
      alt={name}
      imgProps={{ referrerPolicy: 'no-referrer' }}
      sx={{ width: size, height: size, bgcolor: 'primary.main', fontWeight: 700, fontSize: size * 0.42 }}
    >
      {initials(name, user?.email)}
    </Avatar>
  );
}

/** Header дээрх: нэвтрээгүй бол "Нэвтрэх", нэвтэрсэн бол аватар + цэс */
export default function UserMenu() {
  const { enabled, user, profile, loading, isAdmin, openAuth, signOut } = useAuth();
  const [anchor, setAnchor] = useState(null);

  if (!enabled) return null;
  if (loading) return <Skeleton variant="circular" width={36} height={36} />;

  if (!user) {
    return (
      <>
        <Button onClick={() => openAuth('signin')} startIcon={<LoginRounded />} sx={{ display: { xs: 'none', sm: 'inline-flex' }, color: 'text.primary' }}>
          Нэвтрэх
        </Button>
        <Tooltip title="Нэвтрэх">
          <IconButton
            onClick={() => openAuth('signin')}
            aria-label="Нэвтрэх"
            sx={{ display: { xs: 'inline-flex', sm: 'none' }, border: '1px solid', borderColor: 'divider', borderRadius: 2.5 }}
          >
            <LoginRounded />
          </IconButton>
        </Tooltip>
      </>
    );
  }

  const name = profile?.displayName || user.displayName || 'Хэрэглэгч';
  const close = () => setAnchor(null);

  return (
    <>
      <Tooltip title={name}>
        <IconButton onClick={(e) => setAnchor(e.currentTarget)} aria-label="Хэрэглэгчийн цэс" sx={{ p: 0.25 }}>
          <UserAvatar user={user} profile={profile} />
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { mt: 1, minWidth: 240, borderRadius: 3, border: '1px solid', borderColor: 'divider', boxShadow: '0 16px 40px rgba(15,27,61,0.12)' } }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography fontWeight={700} noWrap>
            {name}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {user.email}
          </Typography>
        </Box>
        <Divider />
        <MenuItem component={Link} href="/profile" onClick={close} sx={{ py: 1.25 }}>
          <ListItemIcon>
            <PersonRounded fontSize="small" />
          </ListItemIcon>
          Миний профайл
        </MenuItem>
        {isAdmin && (
          <MenuItem component={Link} href="/admin" onClick={close} sx={{ py: 1.25 }}>
            <ListItemIcon>
              <AdminPanelSettingsRounded fontSize="small" />
            </ListItemIcon>
            Админ самбар
          </MenuItem>
        )}
        <MenuItem
          onClick={() => {
            close();
            signOut();
          }}
          sx={{ py: 1.25 }}
        >
          <ListItemIcon>
            <LogoutRounded fontSize="small" />
          </ListItemIcon>
          Гарах
        </MenuItem>
      </Menu>
    </>
  );
}
