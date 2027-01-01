const SAMPLE_RECORDS = [
  { attempt_id: 'static-demo-001', timestamp: '2027-01-01T12:00:00.000Z', consent_status: 'consented', connection_info: '192.0.2.10 (sample)' },
  { attempt_id: 'static-demo-002', timestamp: '2027-01-01T12:05:00.000Z', consent_status: 'declined', connection_info: '—' }
];
const key = 'cybersecurity-awareness-static-demo-records';
const esc = value => String(value ?? '').replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
function readRecords() { try { return JSON.parse(sessionStorage.getItem(key) || '[]'); } catch { return []; } }
function saveRecord(record) { sessionStorage.removeItem(`${key}-cleared`); sessionStorage.setItem(key, JSON.stringify([...readRecords(), record])); }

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
  document.getElementById('register').addEventListener('click', () => {
    document.getElementById('login-error').textContent = 'Registration is disabled in this training simulation.';
  });
  document.getElementById('decline-consent').addEventListener('click', () => { modal.hidden = true; });
  document.getElementById('agree-consent').addEventListener('click', () => {
    if (!document.getElementById('consent').checked) {
      document.getElementById('result').textContent = 'Please check the consent box before continuing.';
      return;
    }
    const attempt = { attempt_id: `static-${Date.now()}`, timestamp: new Date().toISOString(), consent_status: 'consented', connection_info: '198.51.100.24 (sample)' };
    saveRecord(attempt);
    document.getElementById('result').textContent = `Synthetic attempt ${attempt.attempt_id} added.`;
    setTimeout(() => { modal.hidden = true; }, 700);
  });
}

function setupDashboard() {
  const table = document.getElementById('table-container');
  if (!table) return;
  const render = () => {
    const query = document.getElementById('search').value.trim().toLowerCase();
    const filter = document.getElementById('filter').value;
    const records = sessionStorage.getItem(`${key}-cleared`) ? [] : [...SAMPLE_RECORDS, ...readRecords()];
    const visible = records.filter(item => (filter === 'all' || item.consent_status === filter) && (!query || `${item.attempt_id} ${item.connection_info}`.toLowerCase().includes(query)));
    document.getElementById('total').textContent = records.length;
    document.getElementById('consented').textContent = records.filter(item => item.consent_status === 'consented').length;
    document.getElementById('declined').textContent = records.filter(item => item.consent_status === 'declined').length;
    if (!visible.length) { table.innerHTML = '<div class="empty">No synthetic records exist.</div>'; return; }
    const rows = visible.map(item => `<tr><td>${esc(item.attempt_id)}</td><td>${esc(item.timestamp)}</td><td>${esc(item.connection_info)}</td><td><span class="status ${esc(item.consent_status)}">${esc(item.consent_status)}</span></td></tr>`).join('');
    table.innerHTML = `<div class="table-wrap"><table><thead><tr><th>Attempt ID</th><th>UTC timestamp</th><th>Sample connection information</th><th>Consent status</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  };
  document.getElementById('refresh').addEventListener('click', render);
  document.getElementById('search').addEventListener('input', render);
  document.getElementById('filter').addEventListener('change', render);
  document.getElementById('clear').addEventListener('click', () => { if (confirm('Clear session-only synthetic results?')) { sessionStorage.removeItem(key); sessionStorage.setItem(`${key}-cleared`, 'true'); render(); } });
  render();
}
setupLogin();
setupDashboard();
