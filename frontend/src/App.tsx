import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import Login from './pages/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import PostsList from './pages/posts/PostsList';
import PostEdit from './pages/posts/PostEdit';
import PetitionsList from './pages/petitions/PetitionsList';
import CouncilorEdit from './pages/councilor/CouncilorEdit';
import PagesEdit from './pages/pages/PagesEdit';
import FaqList from './pages/faq/FaqList';
import PetitionDetail from './pages/petitions/PetitionDetail';
import UsersList from './pages/users/UsersList';
import LoginLogs from './pages/LoginLogs';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>載入中...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="posts" element={<PostsList />} />
        <Route path="posts/new" element={<PostEdit />} />
        <Route path="posts/:id" element={<PostEdit />} />
        <Route path="petitions" element={<PetitionsList />} />
        <Route path="petitions/:id" element={<PetitionDetail />} />
        <Route path="councilor" element={<CouncilorEdit />} />
        <Route path="pages" element={<PagesEdit />} />
        <Route path="faq" element={<FaqList />} />
        <Route path="users" element={<UsersList />} />
        <Route path="login-logs" element={<LoginLogs />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
