import { useState } from 'react';

export default function TodoItem({ todo, onToggle, onSave, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);
  const [description, setDescription] = useState(todo.description || '');

  const startEdit = () => {
    setTitle(todo.title);
    setDescription(todo.description || '');
    setEditing(true);
  };

  const save = async () => {
    if (!title.trim()) return;
    const ok = await onSave(todo.id, { title, description });
    if (ok) setEditing(false);
  };

  if (editing) {
    return (
      <li className="todo editing">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (required)"
          maxLength={255}
          autoFocus
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (optional)"
          rows={2}
        />
        <div className="actions">
          <button className="btn primary" onClick={save} disabled={!title.trim()}>Save</button>
          <button className="btn" onClick={() => setEditing(false)}>Cancel</button>
        </div>
      </li>
    );
  }

  return (
    <li className={`todo ${todo.is_completed ? 'done' : ''}`}>
      <input
        type="checkbox"
        checked={todo.is_completed}
        onChange={() => onToggle(todo)}
        aria-label="Mark as done"
      />
      <div className="content">
        <h3>{todo.title}</h3>
        {todo.description && <p>{todo.description}</p>}
        <small>Created {new Date(todo.created_at).toLocaleString()}</small>
      </div>
      <div className="actions">
        <button className="btn" onClick={startEdit}>Edit</button>
        <button className="btn danger" onClick={() => onDelete(todo.id)}>Delete</button>
      </div>
    </li>
  );
}