// Smart Queue Rwanda - Prototype Logic
// No backend - uses localStorage so it works on GitHub Pages

let tickets = JSON.parse(localStorage.getItem('sq_tickets') || '[]');
let counter = parseInt(localStorage.getItem('sq_counter') || '100');

function save() {
  localStorage.setItem('sq_tickets', JSON.stringify(tickets));
  localStorage.setItem('sq_counter', counter);
}

// Show one tab, hide others
function showTab(id) {
  document.querySelectorAll('.tab').forEach(t => t.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
  document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
  document.getElementById('btn-' + id).classList.add('active');
  if (id === 'track' || id === 'teller') renderQueue();
}

// TAKE TICKET
function takeTicket() {
  const service = document.getElementById('service').value;
  const name = document.getElementById('name').value.trim() || 'Guest';
  counter++;
  const code = 'A' + counter;
  const ticket = {
    code: code,
    name: name,
    service: service,
    status: 'waiting',
    time: new Date().toLocaleTimeString()
  };
  tickets.push(ticket);
  save();

  const box = document.getElementById('ticket-result');
  box.classList.remove('hidden');
  box.innerHTML = `
    <h3>${code}</h3>
    <p><b>${name}</b> - ${service}</p>
    <p>People ahead: ${tickets.filter(t => t.status === 'waiting').length - 1}</p>
    <p>Est. wait: ${(tickets.filter(t => t.status === 'waiting').length - 1) * 5} min</p>
    <p style="font-size:13px;color:#555">Show this code at the counter. Keep it safe.</p>
  `;
  document.getElementById('track-code').value = code;
}

// TRACK TICKET
function trackTicket() {
  const code = document.getElementById('track-code').value.trim().toUpperCase();
  const result = document.getElementById('track-result');
  const t = tickets.find(x => x.code === code);
  if (!t) {
    result.innerHTML = `<p style="color:red"><b>Not found.</b> Check code, e.g. A101</p>`;
    return;
  }
  const ahead = tickets.filter(x => x.status === 'waiting' && tickets.indexOf(x) < tickets.indexOf(t)).length;
  result.innerHTML = `
    <p><b>${t.code}</b> - ${t.name} - ${t.service}</p>
    <p>Status: <span class="badge ${t.status}">${t.status.toUpperCase()}</span></p>
    <p>People ahead: ${t.status === 'waiting' ? ahead : 0}</p>
    <p>Est. wait: ${t.status === 'waiting' ? ahead * 5 : 0} min</p>
  `;
}

// TELLER / STAFF
function renderQueue() {
  const list = document.getElementById('queue-list');
  const nowServing = document.getElementById('now-serving');
  if (!list) return;

  const waiting = tickets.filter(t => t.status === 'waiting');
  const serving = tickets.find(t => t.status === 'serving');

  nowServing.innerHTML = serving
    ? `<h3>${serving.code} - ${serving.name}</h3><p>${serving.service}</p>`
    : `<p>No one being served now.</p>`;

  if (waiting.length === 0) {
    list.innerHTML = `<li>No one waiting. Queue is empty.</li>`;
  } else {
    list.innerHTML = waiting.map(t =>
      `<li><span><b>${t.code}</b> - ${t.name} - ${t.service}</span><span class="badge waiting">WAITING</span></li>`
    ).join('');
  }
  document.getElementById('waiting-count').textContent = waiting.length;
}

function callNext() {
  const next = tickets.find(t => t.status === 'waiting');
  if (!next) { alert('No one waiting!'); return; }
  // Finish current serving first
  tickets.forEach(t => { if (t.status === 'serving') t.status = 'done'; });
  next.status = 'serving';
  save();
  renderQueue();
}

function finishServing() {
  const cur = tickets.find(t => t.status === 'serving');
  if (!cur) { alert('No one being served!'); return; }
  cur.status = 'done';
  save();
  renderQueue();
}

function resetDemo() {
  if (!confirm('Reset all tickets?')) return;
  tickets = []; counter = 100; save();
  renderQueue();
  document.getElementById('ticket-result').classList.add('hidden');
  document.getElementById('track-result').innerHTML = '';
}

// Init
document.addEventListener('DOMContentLoaded', renderQueue);
