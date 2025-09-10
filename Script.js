// Task Manager using localStorage, tasks as array of objects.
const taskInput = document.getElementById('new-task');
const addBtn = document.getElementById('add-btn');
const taskListEl = document.getElementById('task-list');
const filters = document.querySelectorAll('.filter');
const clearCompletedBtn = document.getElementById('clear-completed');

let tasks = []; // {id, text, completed, createdAt}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2,7);
}

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasks() {
  const raw = localStorage.getItem('tasks');
  tasks = raw ? JSON.parse(raw) : [];
}

function render(filter = 'all') {
  taskListEl.innerHTML = '';
  const toShow = tasks.filter(t => {
    if (filter === 'all') return true;
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
  }).sort((a,b)=> b.createdAt - a.createdAt);

  toShow.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completed ? ' completed' : '');
    li.dataset.id = task.id;

    li.innerHTML = `
      <div class="task-left">
        <input type="checkbox" ${task.completed ? 'checked' : ''} />
        <div>
          <div class="task-text">${escapeHtml(task.text)}</div>
          <div class="task-meta">Created: ${new Date(task.createdAt).toLocaleString()}</div>
        </div>
      </div>
      <div class="task-actions">
        <button class="edit">✏️</button>
        <button class="delete">❌</button>
      </div>
    `;

    // events
    li.querySelector('input[type="checkbox"]').addEventListener('change', ()=> toggleTask(task.id));
    li.querySelector('.delete').addEventListener('click', ()=> deleteTask(task.id));
    li.querySelector('.edit').addEventListener('click', ()=> editTask(task.id));

    taskListEl.appendChild(li);
  });
}

function addTask() {
  const val = taskInput.value.trim();
  if (!val) return alert('Please enter a task');
  const t = { id: uid(), text: val, completed: false, createdAt: Date.now() };
  tasks.push(t);
  saveTasks();
  render(currentFilter);
  taskInput.value = '';
}

function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? {...t, completed: !t.completed} : t);
  saveTasks();
  render(currentFilter);
}

function deleteTask(id) {
  if(!confirm('Delete this task?')) return;
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render(currentFilter);
}

function editTask(id) {
  const task = tasks.find(t => t.id === id);
  const newText = prompt('Edit task', task.text);
  if (newText === null) return; // cancelled
  task.text = newText.trim() || task.text;
  saveTasks();
  render(currentFilter);
}

function clearCompleted() {
  if(!confirm('Remove all completed tasks?')) return;
  tasks = tasks.filter(t => !t.completed);
  saveTasks();
  render(currentFilter);
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[m]);
}

// event listeners
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', e => { if(e.key === 'Enter') addTask(); });
filters.forEach(f => f.addEventListener('click', e => {
  filters.forEach(x=>x.classList.remove('active'));
  e.target.classList.add('active');
  currentFilter = e.target.dataset.filter;
  render(currentFilter);
}));
clearCompletedBtn.addEventListener('click', clearCompleted);

let currentFilter = 'all';
loadTasks();
render();
