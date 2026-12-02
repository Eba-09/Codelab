'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  IconButton,
  InputAdornment,
  Paper,
  Skeleton,
  Stack,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import SearchRounded from '@mui/icons-material/SearchRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import RefreshRounded from '@mui/icons-material/RefreshRounded';
import SchoolRounded from '@mui/icons-material/SchoolRounded';
import AdminPanelSettingsRounded from '@mui/icons-material/AdminPanelSettingsRounded';
import LoginRounded from '@mui/icons-material/LoginRounded';
import { useAuth } from '@/context/AuthContext';
import { fetchStats, fetchStudents, fetchUsers, searchUsers, setStudent } from '@/lib/adminClient';
import { UserAvatar } from '@/components/auth/UserMenu';
import { FONT_MONO } from '@/theme/theme';
import ClassOverview from './ClassOverview';
import ProblemStats from './ProblemStats';
import StudentDrawer from './StudentDrawer';
import { fmtDate, relativeDay, usedTopics } from './adminUtils';

const permMessage = (e) =>
  e?.code === 'permission-denied' ? 'Firestore дүрэмд таны админ хаяг бичигдээгүй байна (firestore.rules → isAdmin) эсвэл дүрмээ Publish хийгээгүй байна.' : e?.message ?? String(e);

export default function AdminView({ problems, lessons }) {
  const { enabled, user, loading, isAdmin, openAuth, notify } = useAuth();

  if (!enabled) return <Center>Бүртгэлийн систем идэвхжээгүй байна.</Center>;
  if (loading) {
    return (
      <Center>
        <CircularProgress />
      </Center>
    );
  }
  if (!user) {
    return (
      <Center>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Админ самбарт нэвтэрнэ үү
        </Typography>
        <Button variant="contained" startIcon={<LoginRounded />} onClick={() => openAuth('signin')}>
          Нэвтрэх
        </Button>
      </Center>
    );
  }
  if (!isAdmin) {
    return (
      <Center>
        <AdminPanelSettingsRounded sx={{ fontSize: 48, color: 'text.disabled' }} />
        <Typography variant="h6" sx={{ mt: 1 }}>
          Хандах эрхгүй
        </Typography>
        <Typography color="text.secondary">Энэ хуудас зөвхөн админд нээлттэй.</Typography>
      </Center>
    );
  }
  return <Dashboard problems={problems} lessons={lessons} notify={notify} />;
}

function Center({ children }) {
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 10, md: 14 }, textAlign: 'center' }}>
      {children}
    </Container>
  );
}

function Dashboard({ problems, lessons, notify }) {
  const topics = useMemo(() => usedTopics(problems), [problems]);
  const [tab, setTab] = useState('class');
  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [pending, setPending] = useState({});
  const [usersPatch, setUsersPatch] = useState(null); // UsersManager-т мэдэгдэх өөрчлөлт

  const loadAll = useCallback(async () => {
    setError('');
    setStudentsLoading(true);
    try {
      const [st, list] = await Promise.all([fetchStats(), fetchStudents()]);
      setStats(st);
      setStudents(list);
    } catch (e) {
      setError(permMessage(e));
    } finally {
      setStudentsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const toggleStudent = async (u) => {
    const next = !u.student;
    setPending((p) => ({ ...p, [u.id]: true }));
    try {
      await setStudent(u.id, next);
      const updated = { ...u, student: next };
      setStudents((list) => (next ? [...list.filter((x) => x.id !== u.id), updated] : list.filter((x) => x.id !== u.id)));
      setSelected((s) => (s?.id === u.id ? updated : s));
      setStats((s) => (s ? { ...s, students: s.students + (next ? 1 : -1) } : s));
      setUsersPatch({ id: u.id, student: next, t: Date.now() });
      notify(next ? `${u.displayName || u.email} — сурагч боллоо` : `${u.displayName || u.email} — сурагч эрх хасагдлаа`, next ? 'success' : 'info');
    } catch (e) {
      notify('Өөрчилж чадсангүй: ' + (e.code ?? e.message), 'error');
    } finally {
      setPending((p) => ({ ...p, [u.id]: false }));
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2.5 }}>
        <Box sx={{ width: 44, height: 44, borderRadius: 3, display: 'grid', placeItems: 'center', bgcolor: 'rgba(30,99,233,0.1)', color: 'primary.main' }}>
          <AdminPanelSettingsRounded />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h4" component="h1">
            Багшийн самбар
          </Typography>
          <Typography color="text.secondary" variant="body2">
            {stats ? `${stats.total} хэрэглэгч · ${stats.students} сурагч · 7 хоногт ${stats.newThisWeek} шинэ` : 'Ачаалж байна…'}
          </Typography>
        </Box>
        <Tooltip title="Шинэчлэх">
          <IconButton onClick={loadAll}>
            <RefreshRounded />
          </IconButton>
        </Tooltip>
      </Stack>

      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2.5, borderRadius: 3 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile>
          <Tab value="class" label={`Миний анги${stats ? ` (${stats.students})` : ''}`} />
          <Tab value="problems" label="Бодлогын статистик" />
          <Tab value="users" label="Бүх хэрэглэгч" />
        </Tabs>
      </Box>

      {tab === 'class' && <ClassOverview students={students} loading={studentsLoading} problems={problems} lessons={lessons} topics={topics} onOpen={setSelected} />}
      {tab === 'problems' && <ProblemStats students={students} problems={problems} topics={topics} />}
      {tab === 'users' && <UsersManager lessons={lessons} onOpen={setSelected} onToggle={toggleStudent} pending={pending} patch={usersPatch} onError={setError} />}

      <StudentDrawer
        user={selected}
        problems={problems}
        lessons={lessons}
        topics={topics}
        onClose={() => setSelected(null)}
        onToggle={toggleStudent}
        pending={selected ? pending[selected.id] : false}
      />
    </Container>
  );
}

/* ───────────────────────── Бүх хэрэглэгч: хайх, сурагч болгох ───────────────────────── */
function UsersManager({ lessons, onOpen, onToggle, pending, patch, onError }) {
  const [list, setList] = useState({ items: [], cursor: null, hasMore: false, loading: true });
  const [term, setTerm] = useState('');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);

  const load = useCallback(
    async (cursor = null) => {
      setList((l) => ({ ...l, loading: true }));
      try {
        const res = await fetchUsers(cursor);
        setList((prev) => ({ items: cursor ? [...prev.items, ...res.items] : res.items, cursor: res.cursor, hasMore: res.hasMore, loading: false }));
      } catch (e) {
        onError(permMessage(e));
        setList((l) => ({ ...l, loading: false }));
      }
    },
    [onError],
  );

  useEffect(() => {
    load();
  }, [load]);

  // Сурагч эрх солигдоход жагсаалтыг шинэчилнэ
  useEffect(() => {
    if (!patch) return;
    const apply = (arr) => arr.map((x) => (x.id === patch.id ? { ...x, student: patch.student } : x));
    setList((l) => ({ ...l, items: apply(l.items) }));
    setResults((r) => (r ? apply(r) : r));
  }, [patch]);

  useEffect(() => {
    const t = term.trim();
    if (t.length < 2) {
      setResults(null);
      setSearching(false);
      return undefined;
    }
    setSearching(true);
    const id = setTimeout(() => {
      searchUsers(t)
        .then(setResults)
        .catch((e) => onError(permMessage(e)))
        .finally(() => setSearching(false));
    }, 400);
    return () => clearTimeout(id);
  }, [term, onError]);

  const rows = results ?? list.items;

  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }} sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ flex: 1 }}>
          <Typography fontWeight={700}>Хэрэглэгчид</Typography>
          <Typography variant="body2" color="text.secondary">
            Сурагчаа хайж олоод «Сурагч» унтраалгыг асаана — код ажиллуулах эрх нээгдэнэ.
          </Typography>
        </Box>
        <TextField
          size="small"
          placeholder="Нэр эсвэл и-мэйлээр хайх"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          sx={{ width: { xs: '100%', md: 320 } }}
          InputProps={{
            startAdornment: <InputAdornment position="start">{searching ? <CircularProgress size={18} /> : <SearchRounded color="action" />}</InputAdornment>,
            endAdornment: term ? (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => setTerm('')} aria-label="Цэвэрлэх">
                  <CloseRounded fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : null,
          }}
        />
      </Stack>

      {results && (
        <Typography variant="body2" color="text.secondary" sx={{ px: 2, pt: 1.5 }}>
          “{term.trim()}” — {results.length} илэрц (нэр/и-мэйлийн эхлэлээр)
        </Typography>
      )}

      {/* Desktop */}
      <TableContainer sx={{ display: { xs: 'none', md: 'block' } }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Хэрэглэгч</TableCell>
              <TableCell>Бүртгүүлсэн</TableCell>
              <TableCell>Сүүлд идэвхтэй</TableCell>
              <TableCell align="right">Бодсон</TableCell>
              <TableCell align="right">Хичээл</TableCell>
              <TableCell align="center" width={110}>
                Сурагч
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {list.loading && !results && rows.length === 0
              ? [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={6}>
                      <Skeleton height={36} />
                    </TableCell>
                  </TableRow>
                ))
              : rows.map((u) => (
                  <TableRow key={u.id} hover sx={{ cursor: 'pointer', '&:last-child td': { border: 0 } }} onClick={() => onOpen(u)}>
                    <TableCell>
                      <UserCell u={u} />
                    </TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{fmtDate(u.createdAt)}</TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{relativeDay(u.lastActiveAt)}</TableCell>
                    <TableCell align="right" sx={{ fontFamily: FONT_MONO }}>
                      {u.solved.length}
                    </TableCell>
                    <TableCell align="right" sx={{ fontFamily: FONT_MONO }}>
                      {u.watched.length}/{lessons.length}
                    </TableCell>
                    <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                      <Switch checked={u.student} disabled={pending[u.id]} onChange={() => onToggle(u)} inputProps={{ 'aria-label': 'Сурагч эрх' }} />
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Mobile */}
      <Stack divider={<Box sx={{ borderTop: '1px solid', borderColor: 'divider' }} />} sx={{ display: { xs: 'flex', md: 'none' } }}>
        {rows.map((u) => (
          <Stack key={u.id} direction="row" alignItems="center" spacing={1} sx={{ p: 1.5 }} onClick={() => onOpen(u)}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <UserCell u={u} />
              <Typography variant="caption" color="text.secondary" sx={{ ml: 6 }}>
                {u.solved.length} бодлого · {u.watched.length}/{lessons.length} хичээл · {relativeDay(u.lastActiveAt)}
              </Typography>
            </Box>
            <Switch checked={u.student} disabled={pending[u.id]} onClick={(e) => e.stopPropagation()} onChange={() => onToggle(u)} inputProps={{ 'aria-label': 'Сурагч эрх' }} />
          </Stack>
        ))}
      </Stack>

      {!list.loading && rows.length === 0 && (
        <Typography color="text.secondary" sx={{ p: 4, textAlign: 'center' }}>
          {results ? 'Хэрэглэгч олдсонгүй.' : 'Хэрэглэгч алга.'}
        </Typography>
      )}

      {!results && list.hasMore && (
        <Box sx={{ p: 2, textAlign: 'center', borderTop: '1px solid', borderColor: 'divider' }}>
          <Button onClick={() => load(list.cursor)} disabled={list.loading} startIcon={list.loading ? <CircularProgress size={16} /> : null}>
            Цааш үзэх
          </Button>
        </Box>
      )}
    </Paper>
  );
}

function UserCell({ u }) {
  return (
    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
      <UserAvatar user={{ photoURL: u.photoURL, email: u.email }} profile={{ displayName: u.displayName }} size={36} />
      <Box sx={{ minWidth: 0 }}>
        <Stack direction="row" spacing={0.75} alignItems="center">
          <Typography fontWeight={600} noWrap>
            {u.displayName || 'Нэргүй'}
          </Typography>
          {u.student && <SchoolRounded sx={{ fontSize: 16, color: 'primary.main' }} />}
        </Stack>
        <Typography variant="body2" color="text.secondary" noWrap>
          {u.email}
        </Typography>
      </Box>
    </Stack>
  );
}
