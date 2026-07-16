const NAV_LINKS = [
  { name: 'Home', path: '/index.html' },
  { name: 'About', path: '/about.html' },
  { name: 'Register Donor', path: '/register.html' },
  { name: 'Find Donors', path: '/donors.html' },
  { name: 'Donation Request', path: '/donation-request.html' },
  { name: 'Doctors', path: '/doctors.html' },
  { name: 'Hospitals', path: '/hospitals.html' },
  { name: 'Contact', path: '/contact.html' },
];

function isActive(path) {
  const current = window.location.pathname.replace(/\\/g, '/');
  if (path === '/index.html') return current.endsWith('/') || current.endsWith('/index.html');
  return current.endsWith(path);
}

export function renderNavbar() {
  const el = document.getElementById('navbar');
  if (!el) return;

  const links = NAV_LINKS.map(
    (link) => `<a href="${link.path}" class="px-3 py-2 rounded-md text-sm font-medium ${isActive(link.path) ? 'text-red-600 bg-red-50' : 'text-slate-600 hover:text-red-500 hover:bg-slate-50'}">${link.name}</a>`
  ).join('');

  const mobileLinks = NAV_LINKS.map(
    (link) => `<a href="${link.path}" class="block px-3 py-2 rounded-md text-base font-medium ${isActive(link.path) ? 'text-red-600 bg-red-50' : 'text-slate-600'}">${link.name}</a>`
  ).join('');

  el.innerHTML = `
    <nav class="bg-white shadow-md sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16 items-center">
          <a href="/index.html" class="flex items-center gap-2 font-bold text-xl text-slate-800">
            <span class="bg-red-500 text-white p-1.5 rounded-full text-sm">♥</span>
            HemoCare <span class="text-red-600">Hub BD</span>
          </a>
          <div class="hidden md:flex items-center gap-1">${links}
            <a href="/register.html" class="ml-3 px-4 py-2 text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700">Donate Now</a>
          </div>
          <button id="mobile-menu-btn" class="md:hidden p-2 text-slate-500" aria-label="Menu">☰</button>
        </div>
        <div id="mobile-menu" class="hidden md:hidden border-t border-slate-200 px-2 py-2 pb-3">${mobileLinks}</div>
      </div>
    </nav>`;

  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    document.getElementById('mobile-menu')?.classList.toggle('hidden');
  });
}

export function renderFooter() {
  const el = document.getElementById('footer');
  if (!el) return;
  el.innerHTML = `
    <footer class="bg-slate-900 text-slate-300 py-12 mt-auto">
      <div class="max-w-7xl mx-auto px-4 text-center">
        <p class="font-bold text-white text-lg mb-2">HemoCare Hub BD</p>
        <p class="text-sm">Connecting blood donors with patients across Bangladesh.</p>
        <p class="text-xs text-slate-500 mt-6">© ${new Date().getFullYear()} HemoCare Hub BD. All rights reserved.</p>
      </div>
    </footer>`;
}

export const ADMIN_LINKS = [
  { name: 'Dashboard', path: '/admin/dashboard.html' },
  { name: 'Donor Approvals', path: '/admin/approvals.html' },
  { name: 'Donation Requests', path: '/admin/donation-requests.html' },
  { name: 'Manage Donations', path: '/admin/manage-donations.html' },
  { name: 'Manage Donors', path: '/admin/donors.html' },
  { name: 'Manage Doctors', path: '/admin/doctors.html' },
  { name: 'Manage Hospitals', path: '/admin/hospitals.html' },
  { name: 'General Settings', path: '/admin/settings.html' },
];

export function renderAdminSidebar() {
  const el = document.getElementById('admin-sidebar');
  if (!el) return;

  const current = window.location.pathname.replace(/\\/g, '/');
  const links = ADMIN_LINKS.map((link) => {
    const active = current.endsWith(link.path);
    return `<a href="${link.path}" class="block px-4 py-3 rounded-xl ${active ? 'bg-red-600 text-white' : 'text-slate-600 hover:bg-slate-100'}">${link.name}</a>`;
  }).join('');

  el.innerHTML = `
    <aside class="w-64 bg-white border-r border-slate-200 min-h-screen p-4 fixed">
      <h1 class="text-xl font-bold text-red-600 mb-6 px-2">HemoCare Admin</h1>
      <nav class="space-y-1">${links}</nav>
      <button id="admin-logout" type="button" class="mt-8 w-full text-left px-4 py-3 rounded-xl text-red-600 hover:bg-red-50">Logout</button>
    </aside>`;
}

export function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `fixed bottom-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-white text-sm ${type === 'error' ? 'bg-red-600' : 'bg-green-600'}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}
