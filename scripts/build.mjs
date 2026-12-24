import { existsSync } from 'node:fs';
import { cp, mkdir, rm, writeFile, readFile } from 'node:fs/promises';

const pages = ['index', 'root-dna', 'xp-centre', 'mental-speed', 'soccer3', 'membership'];
const policies = {
  safeguarding: 'Safeguarding', privacy: 'Privacy notice', terms: 'Terms',
  cookies: 'Cookies', accessibility: 'Accessibility'
};

function publicUrl(name) {
  if (!process.env[name]) return null;
  const url = new URL(process.env[name]);
  if (url.protocol !== 'https:' || url.username || url.password) throw Error(name + ' must be a public HTTPS URL');
  return url.href.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
}

const links = Object.entries(policies).flatMap(([key, label]) => {
  const url = publicUrl('DBX_' + key.toUpperCase() + '_URL');
  return url ? ['<a href="' + url + '">' + label + '</a>'] : [];
});
const privacy = publicUrl('DBX_PRIVACY_URL');
const contact = publicUrl('DBX_CONTACT_URL');
const enquiriesOpen = privacy && process.env.DBX_REGISTER_URL && process.env.DBX_REGISTER_TOKEN;
const production = process.env.VERCEL_ENV === 'production' && process.env.DBX_PUBLIC_LAUNCH === 'true';
const base = 'https://dbxlondon.com/';
const urls = [];
const shield = 'assets/images/panther-shield.png';
const hasApprovedShield = existsSync(shield);

// Only this directory is published. Rebuild from an explicit list every time.
await rm('dist', { recursive: true, force: true });
await mkdir('dist/pages', { recursive: true });
for (const name of pages) {
  const file = name === 'index' ? 'index.html' : 'pages/' + name + '.html';
  const url = base + (name === 'index' ? '' : file);
  urls.push(url);
  let html = await readFile(file, 'utf8');
  if (hasApprovedShield) {
    const src = (name === 'index' ? '' : '../') + shield;
    html = html.replaceAll('assets/images/logo.png', shield)
      .replace('<!-- Header shield -->', '<img src="' + src + '" alt="" />')
      .replace('<!-- Approved brand icons -->', [
        '<link rel="icon" type="image/png" href="' + src + '" />',
        '<link rel="apple-touch-icon" href="' + src + '" />',
        '<meta property="og:image" content="' + base + shield + '" />',
        '<meta property="og:image:alt" content="DBX London Panther Shield" />'
      ].join('\n  '));
  }
  if (!production) html = html.replace('</head>', '  <meta name="robots" content="noindex, nofollow" />\n</head>');
  html = html.replace('<!-- Approved policy links -->', links.length
    ? '<nav class="policy-links" aria-label="Policies">' + links.join('\n') + '</nav>' : '');
  html = html.replace('<!-- Approved contact -->', contact ? '<p><a href="' + contact + '">Contact DBX London</a></p>' : '');
  html = html.replace('<!-- Approved privacy notice -->', privacy
    ? '<p>Read the <a href="' + privacy + '">privacy notice</a> before submitting an enquiry.</p>' : '');
  if (enquiriesOpen) {
    html = html.replace('id="enquiry-availability"', 'id="enquiry-availability" hidden')
      .replace('class="mem-form"', 'class="mem-form" data-ready="true"');
  }
  await writeFile('dist/' + file, html);
}
if (hasApprovedShield) await cp(shield, 'dist/' + shield);
for (const file of [
  ...['main', ...pages.slice(1)].map(name => 'css/' + name + '.css'),
  'js/main.js', 'js/enquiry.js',
  ...['logo.png', 'hero-bg.png', 'photo-1.png', 'soccer3-football.webp', 'root-dna-symbol.png',
      'DBX_Legacy_Series_001_Anticipation.png'].map(name => 'images/' + name)
]) {
  await cp('assets/' + file, 'dist/assets/' + file);
}
await writeFile('dist/robots.txt', production
  ? 'User-agent: *\nAllow: /\nSitemap: ' + base + 'sitemap.xml\n' : 'User-agent: *\nDisallow: /\n');
if (production) await writeFile('dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(url => '  <url><loc>' + url + '</loc></url>').join('\n') + '\n</urlset>\n');
