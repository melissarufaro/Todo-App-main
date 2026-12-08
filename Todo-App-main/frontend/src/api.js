const BASE = '/api/todos';

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}

export const getTodos = () => request(BASE);

export const createTodo = (todo) =>
  request(BASE, { method: 'POST', body: JSON.stringify(todo) });

export const updateTodo = (id, changes) =>
  request(`${BASE}/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });

export const deleteTodo = (id) => request(`${BASE}/${id}`, { method: 'DELETE' });