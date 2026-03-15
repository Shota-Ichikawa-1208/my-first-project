const STORAGE_KEY = 'todos';

class TodoApp {
  constructor() {
    this.form = document.getElementById('todo-form');
    this.input = document.getElementById('todo-input');
    this.list = document.getElementById('todo-list');
    this.state = { todos: [], filter: 'all' };

    this.loadState();
    this.bindEvents();
    this.render();
  }

  loadState() {
    try {
      const todos = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      this.state = { todos };
    } catch {
      this.state = { todos: [] };
    }
  }

  persistState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state.todos));
  }

  setState(newState) {
    this.state = { ...this.state, ...newState };
    this.persistState();
    this.render();
  }

  addTodo(text) {
    const todo = { id: Date.now(), text, done: false };
    this.setState({ todos: [...this.state.todos, todo] });
  }

  toggleTodo(id) {
    const todos = this.state.todos.map(t =>
      t.id === id ? { ...t, done: !t.done } : t
    );
    this.setState({ todos });
  }

  deleteTodo(id) {
    const todos = this.state.todos.filter(t => t.id !== id);
    this.setState({ todos });
  }

  render() {
    // フィルタータブのアクティブ状態を更新
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === this.state.filter);
    });

    const visible = this.state.todos.filter(t => {
      if (this.state.filter === 'active') return !t.done;
      if (this.state.filter === 'done') return t.done;
      return true;
    });

    this.list.innerHTML = '';
    visible.forEach(todo => {
      const li = document.createElement('li');
      li.className = 'todo-item' + (todo.done ? ' done' : '');
      li.dataset.id = todo.id;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = todo.done;

      const span = document.createElement('span');
      span.className = 'todo-text';
      span.textContent = todo.text;

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.textContent = '×';
      deleteBtn.setAttribute('aria-label', '削除');
      deleteBtn.dataset.action = 'delete';

      li.appendChild(checkbox);
      li.appendChild(span);
      li.appendChild(deleteBtn);
      this.list.appendChild(li);
    });
  }

  bindEvents() {
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = this.input.value.trim();
      if (!text) return;
      this.addTodo(text);
      this.input.value = '';
    });

    this.list.addEventListener('change', (e) => {
      if (e.target.type === 'checkbox') {
        const id = Number(e.target.closest('li').dataset.id);
        this.toggleTodo(id);
      }
    });

    this.list.addEventListener('click', (e) => {
      if (e.target.dataset.action === 'delete') {
        const id = Number(e.target.closest('li').dataset.id);
        this.deleteTodo(id);
      }
    });

    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.setState({ filter: btn.dataset.filter });
      });
    });
  }
}

new TodoApp();
