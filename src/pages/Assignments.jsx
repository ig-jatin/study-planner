import { useState, useEffect } from 'react'

export default function AssignmentsView() {
  const [items, setItems] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [edit, setEdit] = useState(null)
  const [form, setForm] = useState({ course_id: '', title: '', description: '', due_date: '', status: 'pending', marks_obtained: '', max_marks: '', weight: 100 })

  async function fetchData() {
    try {
      const h = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      const [aRes, cRes] = await Promise.all([fetch('/api/assignments', h), fetch('/api/courses', h)])
      setItems(await aRes.json()); setCourses(await cRes.json())
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [])

  function openForm(a) {
    if (a) {
      setEdit(a.id)
      setForm({ course_id: a.course_id, title: a.title, description: a.description || '', due_date: a.due_date || '', status: a.status, marks_obtained: a.marks_obtained ?? '', max_marks: a.max_marks ?? '', weight: a.weight })
    } else {
      setEdit(null)
      setForm({ course_id: courses[0]?.id || '', title: '', description: '', due_date: '', status: 'pending', marks_obtained: '', max_marks: '', weight: 100 })
    }
    setShowForm(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const body = { ...form, course_id: +form.course_id, marks_obtained: form.marks_obtained === '' ? null : +form.marks_obtained, max_marks: form.max_marks === '' ? null : +form.max_marks, weight: +form.weight }
    const url = edit ? `/api/assignments/${edit}` : '/api/assignments'
    try {
      await fetch(url, { method: edit ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` }, body: JSON.stringify(body) })
      setShowForm(false); fetchData()
    } catch {}
  }

  async function handleDelete(id) {
    if (!confirm('Delete this assignment?')) return
    await fetch(`/api/assignments/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
    fetchData()
  }

  function courseName(id) { return courses.find(c => c.id === id)?.code || '—' }

  if (loading) return <div className="loading"><div className="spinner" /></div>

  const pending = items.filter(a => a.status === 'pending')
  const completed = items.filter(a => a.status !== 'pending')

  return (
    <div className="page-content">
      <div className="page-header">
        <h2 className="page-title">Assignments</h2>
        <button className="add-btn" onClick={() => openForm(null)}>+ Add Assignment</button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{edit ? 'Edit Assignment' : 'Add Assignment'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <select value={form.course_id} onChange={e => setForm({...form, course_id: e.target.value})} required>
                  <option value="">Select course</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}
                </select>
              </div>
              <div className="form-row"><input placeholder="Title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required /></div>
              <div className="form-row"><textarea placeholder="Description (optional)" value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} /></div>
              <div className="form-row"><input type="date" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} /></div>
              <div className="form-row">
                <select value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                  <option value="pending">Pending</option>
                  <option value="submitted">Submitted</option>
                  <option value="graded">Graded</option>
                </select>
              </div>
              <div className="form-row-inline">
                <input type="number" placeholder="Marks" value={form.marks_obtained} onChange={e => setForm({...form, marks_obtained: e.target.value})} />
                <input type="number" placeholder="Max marks" value={form.max_marks} onChange={e => setForm({...form, max_marks: e.target.value})} />
                <input type="number" placeholder="Weight %" value={form.weight} onChange={e => setForm({...form, weight: e.target.value})} />
              </div>
              <div className="form-actions">
                <button type="button" className="auth-btn secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="auth-btn">{edit ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {pending.length > 0 && (
        <div className="glass-card mb">
          <div className="card-label">Pending ({pending.length})</div>
          {pending.map(a => (
            <div key={a.id} className="assignment-item">
              <div className="assignment-left">
                <span className={`status-dot ${a.status}`} />
                <div><span className="assign-title">{a.title}</span><span className="assign-course">{courseName(a.course_id)}</span></div>
              </div>
              <div className="assignment-right">
                <span className="assign-date">{a.due_date || '—'}</span>
                <div className="card-actions"><button className="small-btn" onClick={() => openForm(a)}>✏️</button><button className="small-btn danger" onClick={() => handleDelete(a.id)}>🗑️</button></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {completed.length > 0 && (
        <div className="glass-card">
          <div className="card-label">Completed ({completed.length})</div>
          {completed.map(a => (
            <div key={a.id} className="assignment-item">
              <div className="assignment-left">
                <span className={`status-dot ${a.status}`} />
                <div><span className="assign-title">{a.title}</span><span className="assign-course">{courseName(a.course_id)}</span></div>
              </div>
              <div className="assignment-right">
                <span className="assign-date">{a.marks_obtained != null ? `${a.marks_obtained}/${a.max_marks}` : a.status}</span>
                <div className="card-actions"><button className="small-btn" onClick={() => openForm(a)}>✏️</button><button className="small-btn danger" onClick={() => handleDelete(a.id)}>🗑️</button></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {items.length === 0 && <div className="empty-state">No assignments yet.</div>}
    </div>
  )
}
