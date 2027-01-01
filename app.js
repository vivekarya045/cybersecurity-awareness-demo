const SAMPLE_RECORDS = [];
const key = 'cybersecurity-awareness-static-demo-v3-records';
localStorage.removeItem('cybersecurity-awareness-static-demo-records');
localStorage.removeItem('cybersecurity-awareness-static-demo-v2-records');
sessionStorage.removeItem('cybersecurity-awareness-static-demo-records');
sessionStorage.removeItem('cybersecurity-awareness-static-demo-v2-records');
const esc = value => String(value ?? '').replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
function readRecords() { try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; } }
function saveRecord(record) { localStorage.removeItem(`${key}-cleared`); localStorage.setItem(key, JSON.stringify([...readRecords(), record])); }

function setupLogin() {
  const form = document.getElementById('login-form');
  if (!form) return;
  const modal = document.getElementById('consent-modal');
  form.addEventListener('submit', event => {
    event.preventDefault();
    document.getElementById('login-error').textContent = 'Invalid username or password — simulated login failure.';
    document.getElementById('consent').checked = false;
    document.getElementById('result').textContent = '';
    modal.hidden = false;
  });
  document.getElementById('register').addEventListener('click', () => { document.getElementById('login-error').textContent = 'Registration is disabled in this training simulation.'; });
  document.getElementById('decline-consent').addEventListener('click', () => { modal.hidden = true; });
  document.getElementById('agree-consent').addEventListener('click', () => {
    if (!document.getElementById('consent').checked) { document.getElementById('result').textContent = 'Please check the consent box before continuing.'; return; }
    const attempt = { attempt_id: `static-${Date.now()}`, timestamp: new Date().toISOString(), consent_status: 'consented', local_ip: '192.0.2.10 (sample)', public_ip: '198.51.100.24 (sample)' };
    saveRecord(attempt);
    document.getElementById('result').innerHTML = `Synthetic attempt ${esc(attempt.attempt_id)} added. <a href="./dashboard.html">Open updated dashboard</a>`;
    setTimeout(() => { modal.hidden = true; }, 700);
  });
}

function setupDashboard() {
  const table = document.getElementById('table-container');
  if (!table) return;
  const render = () => {
    const query = document.getElementById('search').value.trim().toLowerCase();
    const filter = document.getElementById('filter').value;
    const records = localStorage.getItem(`${key}-cleared`) ? [] : [...SAMPLE_RECORDS, ...readRecords()];
    const visible = records.filter(item => (filter === 'all' || item.consent_status === filter) && (!query || `${item.attempt_id} ${item.local_ip} ${item.public_ip}`.toLowerCase().includes(query)));
    document.getElementById('total').textContent = records.length;
    document.getElementById('consented').textContent = records.filter(item => item.consent_status === 'consented').length;
    document.getElementById('declined').textContent = records.filter(item => item.consent_status === 'declined').length;
    if (!visible.length) { table.innerHTML = '<div class="empty">No synthetic records exist.</div>'; return; }
    const rows = visible.map(item => `<tr><td>${esc(item.attempt_id)}</td><td>${esc(item.local_ip)}</td><td>${esc(item.public_ip)}</td><td>${esc(item.timestamp)}</td><td><span class="status ${esc(item.consent_status)}">${esc(item.consent_status)}</span></td></tr>`).join('');
    table.innerHTML = `<div class="table-wrap"><table><thead><tr><th>Attempt ID</th><th>Local connection IP (sample)</th><th>Participant-reported public IP (sample)</th><th>UTC timestamp</th><th>Consent status</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  };
  document.getElementById('refresh').addEventListener('click', render);
  document.getElementById('search').addEventListener('input', render);
  document.getElementById('filter').addEventListener('change', render);
  document.getElementById('clear').addEventListener('click', () => { if (confirm('Clear local synthetic results?')) { localStorage.removeItem(key); localStorage.setItem(`${key}-cleared`, 'true'); render(); } });
  render();
}
setupLogin();
setupDashboard();
