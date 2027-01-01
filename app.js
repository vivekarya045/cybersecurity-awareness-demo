const SAMPLE_RECORDS = [
  { attempt_id: 'static-demo-001', timestamp: '2027-01-01T12:00:00.000Z', consent_status: 'consented', connection_info: '192.0.2.10 (sample)' },
  { attempt_id: 'static-demo-002', timestamp: '2027-01-01T12:05:00.000Z', consent_status: 'declined', connection_info: '—' }
];

const key = 'cybersecurity-awareness-static-demo-records';
const esc = value => String(value ?? '').replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));

function readRecords() {
  try { return JSON.parse(sessionStorage.getItem(key) || '[]'); } catch { return []; }
}

function saveRecord(record) { sessionStorage.removeItem(`${key}-cleared`); sessionStorage.setItem(key, JSON.stringify([...readRecords(), record])); }

function setupLogin() {
  const form = document.getElementById('login-form');
  if (!form) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const consent = document.getElementById('consent').checked;
    const error = document.getElementById('login-error');
    const result = document.getElementById('result');
    error.textContent = 'Invalid username or password — simulated login failure.';
    if (!consent) {
      result.textContent = 'No result was created because explicit consent was not provided.';
      return;
    }
    const attempt = { attempt_id: `static-${Date.now()}`, timestamp: new Date().toISOString(), consent_status: 'consented', connection_info: '198.51.100.24 (sample)' };
    saveRecord(attempt);
    result.textContent = `Synthetic attempt ${attempt.attempt_id} added. No real information was collected.`;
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
