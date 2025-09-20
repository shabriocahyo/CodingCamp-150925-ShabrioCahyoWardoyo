// js/app.js

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const dateInput = document.getElementById('todo-date');
const listEl = document.getElementById('todo-list');
const filterEl = document.getElementById('filter');
const searchEl = document.getElementById('search');
const errorText = document.getElementById('error-text');
const clearFormBtn = document.getElementById('clear-form');
const clearAllBtn = document.getElementById('clear-all');

let todos = [];
const STORAGE_KEY = 'simple_todo_v1';

function loadTodos(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    todos = raw ? JSON.parse(raw) : [];
  }catch(e){ todos = [] }
}

function saveTodos(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function todayString(){
  const d = new Date();
  const tzOffset = d.getTimezoneOffset() * 60000;
  const localISOTime = new Date(d - tzOffset).toISOString().split('T')[0];
  return localISOTime;
}

function validateForm(text, date){
  errorText.classList.add('hidden');
  if(!text || text.trim().length === 0){
    errorText.textContent = 'Task cannot be empty.';
    errorText.classList.remove('hidden');
    return false;
  }
  if(!date){
    errorText.textContent = 'Please pick a due date.';
    errorText.classList.remove('hidden');
    return false;
  }
  // disallow past date
  if(date < todayString()){
    errorText.textContent = 'Due date cannot be in the past.';
    errorText.classList.remove('hidden');
    return false;
  }
  return true;
}

function addTodo(text, dueDate){
  const id = Date.now().toString();
  todos.push({ id, text: text.trim(), dueDate, createdAt: new Date().toISOString(), done: false });
  saveTodos();
  render();
}

function deleteTodo(id){
  todos = todos.filter(t => t.id !== id);
  saveTodos();
  render();
}

function toggleDone(id){
  todos = todos.map(t => t.id === id ? {...t, done: !t.done} : t);
  saveTodos();
  render();
}

function clearAll(){
  if(!confirm('Delete all tasks?')) return;
  todos = [];
  saveTodos();
  render();
}

function renderItem(todo){
  const li = document.createElement('li');
  li.className = 'p-4 rounded-xl border border-gray-100 shadow-sm flex items-start justify-between gap-4';

  const left = document.createElement('div');
  left.className = 'flex items-start gap-3';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = todo.done;
  checkbox.className = 'mt-1';
  checkbox.addEventListener('change', () => toggleDone(todo.id));

  const content = document.createElement('div');
  const title = document.createElement('div');
  title.textContent = todo.text;
  title.className = 'font-medium';
  if(todo.done) title.classList.add('todo-completed');

  const meta = document.createElement('div');
  meta.className = 'text-sm text-gray-500 mt-1';
  const due = todo.dueDate;
  const today = todayString();
  let badge = '';
  if(todo.done) badge = ' • Completed';
  else if(due < today) badge = ' • Overdue';
  else if(due === today) badge = ' • Due today';
  else badge = ` • Due ${due}`;
  meta.textContent = badge;

  content.appendChild(title);
  content.appendChild(meta);

  left.appendChild(checkbox);
  left.appendChild(content);

  const actions = document.createElement('div');
  actions.className = 'flex items-center gap-2';

  const del = document.createElement('button');
  del.className = 'btn-danger';
  del.textContent = 'Delete';
  del.addEventListener('click', () => deleteTodo(todo.id));

  actions.appendChild(del);

  li.appendChild(left);
  li.appendChild(actions);

  return li;
}

function applyFilter(list){
  const filter = filterEl.value;
  const q = searchEl.value.trim().toLowerCase();
  const today = todayString();
  return list.filter(t => {
    // search
    if(q && !t.text.toLowerCase().includes(q)) return false;
    if(filter === 'today') return t.dueDate === today;
    if(filter === 'upcoming') return t.dueDate > today;
    if(filter === 'overdue') return (t.dueDate < today && !t.done);
    return true;
  });
}

function render(){
  // clear
  listEl.innerHTML = '';
  // sort by dueDate asc
  const sorted = [...todos].sort((a,b)=> a.dueDate.localeCompare(b.dueDate));
  const filtered = applyFilter(sorted);
  if(filtered.length === 0){
    const empty = document.createElement('div');
    empty.className = 'text-center text-gray-400 p-8';
    empty.textContent = 'No tasks found — add something!';
    listEl.appendChild(empty);
    return;
  }
  filtered.forEach(t => {
    listEl.appendChild(renderItem(t));
  });
}

// events
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value;
  const date = dateInput.value;
  if(!validateForm(text, date)) return;
  addTodo(text, date);
  form.reset();
});

clearFormBtn.addEventListener('click', ()=> form.reset());
filterEl.addEventListener('change', render);
searchEl.addEventListener('input', render);
clearAllBtn.addEventListener('click', clearAll);

// init
loadTodos();
render();