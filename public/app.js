let items = [];

// Fetch initial data
async function loadItems() {
  const response = await fetch('/api/items');
  items = await response.json();
  renderApp();
}

// Popup Modal Logic
const modalOverlay = document.getElementById('modal-overlay');

document.getElementById('toggle-form-btn').addEventListener('click', () => {
  modalOverlay.classList.remove('hidden');
});
document.getElementById('close-modal-btn').addEventListener('click', () => {
  modalOverlay.classList.add('hidden');
});
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) modalOverlay.classList.add('hidden');
});

// Toggle Leaderboard Logic (Fixed Animation)
document.getElementById('toggle-board-btn').addEventListener('click', () => {
  const boardSection = document.getElementById('leaderboard-section');
  const animator = document.getElementById('leaderboard-animator'); // Target the new inner container
  const dashboard = document.getElementById('dashboard');
  
  if (boardSection.classList.contains('hidden')) {
    // 1. Unhide the section
    boardSection.classList.remove('hidden');
    dashboard.classList.remove('full-width');
    
    // 2. Restart the slide up animation on the inner container
    animator.classList.remove('slide-up-active');
    void animator.offsetWidth; // This line forces the browser to restart the animation
    animator.classList.add('slide-up-active');
  } else {
    // Hide the section
    boardSection.classList.add('hidden');
    dashboard.classList.add('full-width');
  }
});

// Handle Form Submission
document.getElementById('add-item-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const nameInput = document.getElementById('new-name');
  const roastInput = document.getElementById('new-roast');
  
  const newItem = { name: nameInput.value, roast: roastInput.value };
  const tempId = Date.now(); 
  items.push({ id: tempId, name: newItem.name, roast: newItem.roast, votes: 0 });
  renderApp();

  await fetch('/api/items', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newItem)
  });

  nameInput.value = ''; roastInput.value = '';
  modalOverlay.classList.add('hidden'); 
  loadItems();
});

// Handle Vote +1
async function handleVote(id) {
  const item = items.find(i => i.id === id);
  if (item) {
    item.votes++;
    renderApp();
    await fetch(`/api/items/${id}/vote`, { method: 'POST' });
  }
}

// Handle Vote -1
async function handleDownvote(id) {
  const item = items.find(i => i.id === id);
  if (item && item.votes > 0) {
    item.votes--;
    renderApp();
    await fetch(`/api/items/${id}/downvote`, { method: 'POST' });
  }
}

// Handle Delete
async function handleDelete(id) {
  items = items.filter(i => i.id !== id);
  renderApp();
  await fetch(`/api/items/${id}`, { method: 'DELETE' });
}

// Render both Grid and Leaderboard
function renderApp() {
  const grid = document.getElementById('item-grid');
  const leaderboard = document.getElementById('leaderboard');
  
  // Render Cards
  grid.innerHTML = items.map(item => `
    <div class="card">
      <button class="delete-btn" onclick="handleDelete(${item.id})" title="Delete Item">✖</button>
      <h3>${item.name}</h3>
      <p><small>${item.roast}</small></p>
      <div class="score">${item.votes} votes</div>
      <div class="button-group">
        <button class="btn-primary" onclick="handleVote(${item.id})">+1</button>
        <button class="btn-danger" onclick="handleDownvote(${item.id})">-1</button>
      </div>
    </div>
  `).join('');

  // Render Leaderboard
  const sorted = [...items].sort((a, b) => b.votes - a.votes);
  leaderboard.innerHTML = sorted.map((item, index) => {
    let medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '☕';
    return `
      <div class="leaderboard-item">
        <span>${medal} ${item.name}</span>
        <span class="score">${item.votes}</span>
      </div>
    `;
  }).join('');
}

// Initialize
loadItems();