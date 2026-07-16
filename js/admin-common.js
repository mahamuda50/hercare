import { renderAdminSidebar, showToast } from './layout.js';
import { requireAdmin, signOutAdmin } from './auth.js';

export async function initAdminPage() {
  const session = await requireAdmin();
  if (!session) return null;

  renderAdminSidebar();
  document.getElementById('admin-logout')?.addEventListener('click', async () => {
    await signOutAdmin();
    window.location.href = '/admin/login.html';
  });

  return session;
}

export { showToast };
