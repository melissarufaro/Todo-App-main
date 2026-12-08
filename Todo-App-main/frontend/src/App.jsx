import { useEffect, useState } from 'react';
import { getTodos, createTodo, updateTodo, deleteTodo } from './api';
import TodoItem from './components/TodoItem';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all | active | done
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getTodos()
      .then(setTodos)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const created = await createTodo({ title, description });
      setTodos((prev) => [created, ...prev]);
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const replace = (updated) =>
    setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));

  const handleToggle = async (todo) => {
    setError('');
    try {
      replace(await updateTodo(todo.id, { is_completed: !todo.is_completed }));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSave = async (id, changes) => {
    setError('');
    try {
      replace(await updateTodo(id, changes));
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this todo?')) return;
    setError('');
    try {
      await deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const visible = todos.filter((t) =>
    filter === 'all' ? true : filter === 'done' ? t.is_completed : !t.is_completed
  );
  const doneCount = todos.filter((t) => t.is_completed).length;

  return (
    <div className="container">
      <h1>📝 Todo App</h1>

      <form className="card form" onSubmit={handleCreate}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done? (required)"
          maxLength={255}
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (optional)"
          rows={2}
        />
        <button className="btn primary" disabled={!title.trim() || submitting}>
          {submitting ? 'Adding...' : 'Add Todo'}
        </button>
      </form>

      {error && <div className="error" role="alert">{error}</div>}

      <div className="toolbar">
        <div className="filters">
          {['all', 'active', 'done'].map((f) => (
            <button
              key={f}
              className={`btn ${filter === f ? 'primary' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f[0].toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <span>{doneCount} of {todos.length} completed</span>
      </div>

      {loading ? (
        <p className="muted">Loading...</p>
      ) : visible.length === 0 ? (
        <p className="muted">No todos here yet.</p>
      ) : (
        <ul className="list">
          {visible.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={handleToggle}
              onSave={handleSave}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </div>
  );
}