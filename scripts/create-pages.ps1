$base = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
if (-not (Test-Path "$base\index.html")) { $base = Split-Path $PSScriptRoot -Parent }

function Fix-Motion($c) {
  return ($c -replace '</motion>', '</motion>' -replace '<motion\b', '<div')
}

# doctors.html
$doctors = @'
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Doctors - HemoCare Hub BD</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="/js/config.js"></script>
</head>
<body class="flex flex-col min-h-screen bg-slate-50">
  <div id="navbar"></div>
  <main class="py-12 flex-grow">
    <div class="max-w-7xl mx-auto px-4">
      <h1 class="text-3xl font-bold text-center mb-10">Doctor Directory</h1>
      <motion id="grid" class="grid md:grid-cols-2 lg:grid-cols-4 gap-8"></div>
    </div>
  </main>
  <div id="footer"></motion>
  <script type="module">
    import { renderNavbar, renderFooter } from '/js/layout.js';
    import { getDoctors, getSettings } from '/js/api.js';
    renderNavbar(); renderFooter();
    const grid = document.getElementById('grid');
    try {
      const [doctors, settings] = await Promise.all([getDoctors(), getSettings()]);
      grid.innerHTML = doctors.map(d => {
        const phone = d.useCentralContact && settings.centralPhone ? settings.centralPhone : d.phone;
        return `<article class="bg-white rounded-2xl border overflow-hidden shadow-sm">
          <img src="${d.image || 'https://picsum.photos/300/300'}" class="w-full aspect-square object-cover" alt="${d.name}"/>
          <div class="p-4"><h3 class="font-bold">${d.name}</h3><p class="text-sm text-teal-600">${d.specialist}</p>
          <p class="text-xs text-slate-500 mt-1">${d.hospital}</p>
          <a href="tel:${phone}" class="mt-3 block text-center bg-teal-600 text-white py-2 rounded-lg text-sm">Call</a></div></article>`;
      }).join('');
    } catch (e) { grid.innerHTML = '<p class="text-red-600 col-span-full text-center">Failed to load doctors.</p>'; }
  </script>
</body>
</html>
'@
Fix-Motion $doctors | Set-Content "$base\doctors.html" -Encoding utf8

Write-Host "Created doctors.html"
