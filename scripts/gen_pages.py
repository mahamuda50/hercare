from pathlib import Path

base = Path(__file__).resolve().parent.parent

def page(title, main_html, extra_js=""):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>{title}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="/js/config.js"></script>
</head>
<body class="flex flex-col min-h-screen bg-slate-50">
  <div id="navbar"></motion>
  <main class="flex-grow">{main_html}</main>
  <div id="footer"></motion>
  <script type="module">
    import {{ renderNavbar, renderFooter }} from '/js/layout.js';
    renderNavbar();
    renderFooter();
    {extra_js}
  </script>
</body>
</html>
""".replace("<div id=\"navbar\"></motion>", "<motion id=\"navbar\"></motion>").replace(
    "<div id=\"footer\"></motion>", "<div id=\"footer\"></motion>"
)

# Fix the accidental motion in template - use proper div tags
def page(title, main_html, extra_js=""):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>{title}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="/js/config.js"></script>
</head>
<body class="flex flex-col min-h-screen bg-slate-50">
  <div id="navbar"></motion>
  <main class="flex-grow">{main_html}</main>
  <div id="footer"></motion>
  <script type="module">
    import {{ renderNavbar, renderFooter }} from '/js/layout.js';
    renderNavbar();
    renderFooter();
    {extra_js}
  </script>
</body>
</html>
"""
