"""Browser test of the whole app. See run steps in ../README.md.
Needs a backend (scheduler off) and `vite preview` on a DISPOSABLE database
that already holds the 30 [TEST] articles from e2e/seed.mjs.
"""
import json, os, subprocess, time, urllib.request, urllib.error
from playwright.sync_api import sync_playwright, expect

WEB = os.getenv('WEB_URL', 'http://localhost:4173')
API = os.getenv('API_URL', 'http://localhost:5000') + '/api/v1'

def call(method, path, token=None, body=None, headers=None):
    h = {'Content-Type': 'application/json', **(headers or {})}
    if token: h['Authorization'] = f'Bearer {token}'
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body else None, headers=h, method=method)
    try:
        with urllib.request.urlopen(req) as r: return r.status, json.load(r), r.headers
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b'{}'), e.headers

def ok(name): print('PASS', name)

email = f'e2e{int(time.time())}@example.com'
password = 'Passw0rdTest'

_, _, h = call('GET', '/news', headers={'Origin': WEB})
assert h['access-control-allow-origin'] == WEB
_, _, h = call('GET', '/news', headers={'Origin': 'https://evil.example'})
assert h['access-control-allow-origin'] is None
ok('CORS allows only the configured origin')

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 1280, 'height': 900})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))

    page.goto(WEB)
    expect(page.get_by_text('30 stories')).to_be_visible(); ok('latest news')
    page.get_by_role('button', name='Page 2', exact=True).click()
    expect(page).to_have_url(f'{WEB}/?page=2'); expect(page.locator('article')).to_have_count(12); ok('pagination')

    page.goto(WEB)
    page.get_by_label('Source').select_option('Test Source A')
    expect(page.get_by_text('15 stories from Test Source A')).to_be_visible(); ok('source filter')

    page.goto(f'{WEB}/category/cybersecurity')
    expect(page.get_by_text('10 stories')).to_be_visible(); ok('category page')

    page.goto(WEB)
    page.get_by_label('Search stories').fill('quantum')
    expect(page.get_by_text('1 story')).to_be_visible(); ok('search')

    page.goto(f'{WEB}/bookmarks')
    expect(page).to_have_url(f'{WEB}/login'); ok('protected route redirects')

    page.goto(f'{WEB}/register')
    page.get_by_label('Name').fill('E2E User')
    page.get_by_label('Email').fill(email)
    page.get_by_label('Password', exact=True).fill(password)
    page.locator('form').get_by_role('button', name='Create account').click()
    expect(page.get_by_role('link', name='E2E User')).to_be_visible(); ok('register')

    page.get_by_role('button', name='Log out').click()
    expect(page.get_by_role('link', name='Log in', exact=True).first).to_be_visible()
    assert page.evaluate("localStorage.getItem('techpulse.token')") is None; ok('logout clears token')

    page.goto(f'{WEB}/login')
    page.get_by_label('Email').fill(email)
    page.get_by_label('Password', exact=True).fill('WrongPass123')
    page.locator('form').get_by_role('button', name='Log in').click()
    expect(page.get_by_text('Invalid email or password')).to_be_visible(); ok('bad password message')
    page.get_by_label('Password', exact=True).fill(password)
    page.locator('form').get_by_role('button', name='Log in').click()
    expect(page.get_by_role('link', name='E2E User')).to_be_visible(); ok('login')

    page.goto(f'{WEB}/profile')
    expect(page.get_by_text(email)).to_be_visible(); ok('profile survives reload')

    page.goto(f'{WEB}/category/cybersecurity')
    save = page.get_by_role('button', name='Save: ').first
    expect(save).to_be_enabled()
    with page.expect_response(lambda r: '/bookmarks/' in r.url and r.request.method == 'POST') as res:
        save.click()
    assert res.value.status == 201
    assert res.value.request.all_headers()['authorization'].startswith('Bearer '); ok('add bookmark with Bearer token')

    token = page.evaluate("localStorage.getItem('techpulse.token')")
    status, body, _ = call('GET', '/bookmarks', token)
    assert status == 200 and len(body['data']['bookmarks']) == 1
    article_id = body['data']['bookmarks'][0]['articleId']

    _, other, _ = call('POST', '/auth/register', body={'name': 'Other', 'email': 'x' + email, 'password': password})
    assert 'password' not in other['data']['user']
    t2 = other['data']['token']
    assert call('GET', '/bookmarks', t2)[1]['data']['bookmarks'] == []
    assert call('DELETE', f'/bookmarks/{article_id}', t2)[0] == 404
    assert len(call('GET', '/bookmarks', token)[1]['data']['bookmarks']) == 1; ok('bookmark ownership')

    page.goto(f'{WEB}/bookmarks')
    expect(page.get_by_text('1 saved')).to_be_visible(); ok('view bookmarks')
    page.get_by_role('button', name='Remove', exact=True).click()
    expect(page.get_by_text('Nothing saved yet')).to_be_visible(); ok('delete bookmark')

    expired = subprocess.check_output(['node', '-e',
        "console.log(require('jsonwebtoken').sign({exp:Math.floor(Date.now()/1000)-60},process.env.JWT_SECRET,{subject:'0'.repeat(24)}))"],
        cwd='backend', text=True).strip()
    assert call('GET', '/auth/me', expired)[1]['message'] == 'Token has expired'
    page.evaluate("t => localStorage.setItem('techpulse.token', t)", expired)
    page.goto(f'{WEB}/profile')
    expect(page).to_have_url(f'{WEB}/login')
    expect(page.get_by_text('Your session has ended')).to_be_visible(); ok('expired token')

    page.set_viewport_size({'width': 375, 'height': 740}); page.goto(WEB)
    expect(page.get_by_text('30 stories')).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'); ok('mobile width, no sideways scroll')
    assert not errors, errors; ok('no uncaught page errors')
    browser.close()
