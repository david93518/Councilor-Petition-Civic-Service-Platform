import { useState, useEffect } from 'react';
import api from '../../api/client';
import { useAuth } from '../../hooks/useAuth';

export default function UsersList() {
  const { user: currentUser } = useAuth();
  const permissions = (currentUser?.permissions as string[]) ?? [];
  const canDelete = permissions.includes('users.delete');
  const canCreate = permissions.includes('users.create');
  const canUpdate = permissions.includes('users.update');

  const [users, setUsers] = useState<Array<Record<string, unknown>>>([]);
  const [permList, setPermList] = useState<Array<{ id: number; code: string; name: string; module: string }>>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editingUser, setEditingUser] = useState<Record<string, unknown> | null>(null);
  const [form, setForm] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    permissionIds: [] as number[],
  });
  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    permissionIds: [] as number[],
  });
  const [resetPassword, setResetPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const load = () => {
    api.get('/users').then((r) => setUsers(r.data)).catch(() => setUsers([]));
    api.get('/permissions').then((r) => setPermList(r.data)).catch(() => setPermList([]));
  };

  useEffect(() => load(), []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/users', { ...form, permissionIds: form.permissionIds.length ? form.permissionIds : undefined });
      setForm({ email: '', password: '', name: '', phone: '', permissionIds: [] });
      setShowAdd(false);
      load();
    } catch (err: unknown) {
      alert((err as { response?: { data?: { message?: string } } })?.response?.data?.message || '新增失敗');
    } finally {
      setLoading(false);
    }
  };

  const togglePermission = (permId: number) => {
    setForm((f) => ({
      ...f,
      permissionIds: f.permissionIds.includes(permId)
        ? f.permissionIds.filter((p) => p !== permId)
        : [...f.permissionIds, permId],
    }));
  };

  const openEdit = (u: Record<string, unknown>) => {
    const perms = (u.userPermissions as Array<{ permission: { id: number } }>) ?? [];
    setEditingUser(u);
    setResetPassword('');
    setEditForm({
      name: (u.name as string) ?? '',
      phone: (u.phone as string) ?? '',
      permissionIds: perms.map((up) => up.permission?.id).filter(Boolean) as number[],
    });
  };

  const handleResetPassword = async () => {
    if (!editingUser) return;
    if (resetPassword.length < 6) {
      alert('新密碼至少 6 碼');
      return;
    }
    if (!confirm(`確定要重設「${editingUser.name}」的密碼嗎？`)) return;
    setLoading(true);
    try {
      await api.patch(`/users/${editingUser.id}/password`, { newPassword: resetPassword });
      setResetPassword('');
      alert('密碼已更新');
    } catch (err: unknown) {
      alert((err as { response?: { data?: { message?: string } } })?.response?.data?.message || '重設失敗');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setLoading(true);
    try {
      await api.patch(`/users/${editingUser.id}`, editForm);
      setEditingUser(null);
      load();
    } catch (err: unknown) {
      alert((err as { response?: { data?: { message?: string } } })?.response?.data?.message || '更新失敗');
    } finally {
      setLoading(false);
    }
  };

  const toggleEditPermission = (permId: number) => {
    setEditForm((f) => ({
      ...f,
      permissionIds: f.permissionIds.includes(permId)
        ? f.permissionIds.filter((p) => p !== permId)
        : [...f.permissionIds, permId],
    }));
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`確定要刪除使用者「${name}」嗎？`)) return;
    try {
      await api.delete(`/users/${id}`);
      load();
    } catch (err: unknown) {
      alert((err as { response?: { data?: { message?: string } } })?.response?.data?.message || '刪除失敗');
    }
  };

  const isAdminUser = (u: Record<string, unknown>) => {
    const roles = (u.userRoles as Array<{ role: { code: string } }>) ?? [];
    return roles.some((ur) => ur.role?.code === 'admin');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 24 }}>帳號管理</h1>
        {canCreate && (
          <button
            onClick={() => setShowAdd(!showAdd)}
            style={{ padding: '8px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6 }}
          >
            {showAdd ? '取消' : '新增帳號'}
          </button>
        )}
      </div>

      {showAdd && canCreate && (
        <div style={{ background: '#fff', padding: 24, borderRadius: 8, border: '1px solid #e2e8f0', marginBottom: 24 }}>
          <h3 style={{ marginBottom: 16 }}>新增使用者</h3>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 500 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>姓名 *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Email *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>密碼 *</label>
              <input
                required
                type="password"
                minLength={6}
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>電話</label>
              <input
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>權限</label>
              {permList.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: 13 }}>載入中…</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {permList.map((p) => {
                    const on = form.permissionIds.includes(p.id);
                    return (
                      <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: 6 }}>
                        <span style={{ fontSize: 14 }}>{p.name}</span>
                        <button
                          type="button"
                          onClick={() => togglePermission(p.id)}
                          style={{
                            width: 48,
                            height: 26,
                            borderRadius: 13,
                            border: 'none',
                            background: on ? '#2563eb' : '#cbd5e1',
                            cursor: 'pointer',
                            position: 'relative',
                          }}
                        >
                          <span
                            style={{
                              position: 'absolute',
                              top: 2,
                              left: on ? 24 : 2,
                              width: 22,
                              height: 22,
                              borderRadius: '50%',
                              background: '#fff',
                              transition: 'left 0.2s',
                            }}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{ padding: '10px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6 }}
            >
              {loading ? '建立中...' : '建立'}
            </button>
          </form>
        </div>
      )}

      {editingUser && canUpdate && (
        <div style={{ background: '#fff', padding: 24, borderRadius: 8, border: '1px solid #e2e8f0', marginBottom: 24 }}>
          <h3 style={{ marginBottom: 16 }}>編輯權限：{editingUser.name as string}</h3>
          <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 500 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>姓名 *</label>
              <input
                required
                value={editForm.name}
                onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>電話</label>
              <input
                value={editForm.phone}
                onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
              />
            </div>
            <div style={{ padding: 12, background: '#f8fafc', borderRadius: 6 }}>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 14, fontWeight: 500 }}>管理員重設密碼</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  type="password"
                  placeholder="輸入新密碼（至少 6 碼）"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  minLength={6}
                  style={{ flex: 1, padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 6 }}
                />
                <button
                  type="button"
                  onClick={handleResetPassword}
                  disabled={loading || resetPassword.length < 6}
                  style={{ padding: '8px 16px', background: '#f59e0b', color: '#fff', border: 'none', borderRadius: 6 }}
                >
                  重設密碼
                </button>
              </div>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14 }}>權限</label>
              {permList.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: 13 }}>載入中…</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {permList.map((p) => {
                    const on = editForm.permissionIds.includes(p.id);
                    return (
                      <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: 6 }}>
                        <span style={{ fontSize: 14 }}>{p.name}</span>
                        <button
                          type="button"
                          onClick={() => toggleEditPermission(p.id)}
                          style={{
                            width: 48,
                            height: 26,
                            borderRadius: 13,
                            border: 'none',
                            background: on ? '#2563eb' : '#cbd5e1',
                            cursor: 'pointer',
                            position: 'relative',
                          }}
                        >
                          <span
                            style={{
                              position: 'absolute',
                              top: 2,
                              left: on ? 24 : 2,
                              width: 22,
                              height: 22,
                              borderRadius: '50%',
                              background: '#fff',
                              transition: 'left 0.2s',
                            }}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="submit"
                disabled={loading}
                style={{ padding: '10px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6 }}
              >
                {loading ? '儲存中...' : '儲存'}
              </button>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                style={{ padding: '10px 16px', background: '#f1f5f9', border: 'none', borderRadius: 6 }}
              >
                取消
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={{ background: '#fff', borderRadius: 8, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              <th style={{ padding: 12, textAlign: 'left' }}>姓名</th>
              <th style={{ padding: 12, textAlign: 'left' }}>Email</th>
              <th style={{ padding: 12, textAlign: 'left' }}>目前權限</th>
              <th style={{ padding: 12, textAlign: 'left' }}>狀態</th>
              <th style={{ padding: 12, textAlign: 'left' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u: Record<string, unknown>) => (
              <tr key={u.id as string} style={{ borderTop: '1px solid #e2e8f0' }}>
                <td style={{ padding: 12 }}>{u.name as string}</td>
                <td style={{ padding: 12 }}>{u.email as string}</td>
                <td style={{ padding: 12, maxWidth: 280 }}>
                  {isAdminUser(u) ? (
                    <span style={{ color: '#2563eb' }}>系統管理員（全部權限）</span>
                  ) : (
                    ((u.userPermissions as Array<{ permission: { name: string } }>) || [])
                      .map((up) => up.permission?.name)
                      .filter(Boolean)
                      .join('、') || '-'
                  )}
                </td>
                <td style={{ padding: 12 }}>{(u.isActive as boolean) ? '啟用' : '停用'}</td>
                <td style={{ padding: 12 }}>
                  {canUpdate && !isAdminUser(u) && (
                    <button
                      onClick={() => openEdit(u)}
                      style={{ padding: '4px 8px', marginRight: 8, color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      編輯
                    </button>
                  )}
                  {canDelete && (
                    <button
                      onClick={() => handleDelete(u.id as string, u.name as string)}
                      style={{ padding: '4px 8px', color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      刪除
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
