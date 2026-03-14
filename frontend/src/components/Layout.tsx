import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import ChangePasswordModal from './ChangePasswordModal';

const ALL_MENU_ITEMS = [
  { path: '/dashboard', label: '工作台', icon: '📊', permission: null as string | null },
  { path: '/posts', label: '文章管理', icon: '📝', permission: 'posts.manage' },
  { path: '/petitions', label: '陳情案件', icon: '📋', permission: 'petitions.manage' },
  { path: '/councilor', label: '議員主資料', icon: '🏛️', permission: 'councilor.manage' },
  { path: '/pages', label: '頁面內容', icon: '📄', permission: 'pages.manage' },
  { path: '/faq', label: '常見問題', icon: '❓', permission: 'faq.manage' },
  { path: '/users', label: '帳號管理', icon: '👤', permission: 'users.read' },
  { path: '/login-logs', label: '登入紀錄', icon: '📋', permission: 'login_logs.read' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showChangePw, setShowChangePw] = useState(false);
  const perms = new Set((user?.permissions as string[]) ?? []);
  const menuItems = ALL_MENU_ITEMS.filter((item) => !item.permission || perms.has(item.permission));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside
        style={{
          width: 220,
          background: '#1e293b',
          color: '#e2e8f0',
          padding: '16px 0',
        }}
      >
        <div style={{ padding: '0 16px 16px', borderBottom: '1px solid #334155' }}>
          <h2 style={{ fontSize: 18, fontWeight: 600 }}>議員服務系統</h2>
        </div>
        <nav style={{ marginTop: 16 }}>
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 16px',
                color: isActive ? '#38bdf8' : '#94a3b8',
                background: isActive ? 'rgba(56,189,248,0.1)' : 'transparent',
                borderLeft: isActive ? '3px solid #38bdf8' : '3px solid transparent',
              })}
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <header
          style={{
            height: 56,
            background: '#fff',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            padding: '0 24px',
            gap: 8,
          }}
        >
          <span>{user?.name as string}</span>
          <button
            onClick={() => setShowChangePw(true)}
            style={{ padding: '6px 12px', background: '#f1f5f9', border: 'none', borderRadius: 6 }}
          >
            修改密碼
          </button>
          <button
            onClick={handleLogout}
            style={{ padding: '6px 12px', background: '#f1f5f9', border: 'none', borderRadius: 6 }}
          >
            登出
          </button>
        </header>
        {showChangePw && <ChangePasswordModal onClose={() => setShowChangePw(false)} />}
        <main style={{ flex: 1, padding: 24, overflow: 'auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
