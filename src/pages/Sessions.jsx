import { useState, useEffect } from 'react'

export default function SessionsView() {
  const [sessions, setSessions] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ course_id: '', date: '', duration_minutes: 60, notes: '' })

  async function fetchData() {
    try {
      const h = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      const [sRes, cRes] = await Promise.all([fetch('/api/sessions', h), fetch('/api/courses', h)])
      setSessions(await sRes.json()); setCourses(await cRes.json())
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    const body = { ...form, course_id: form.course_id ? +form.course_id : null, duration_minutes: +form.duration_minutes }
    try {
      await fetch('/api/sessions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` }, body: JSON.stringify(body) })
      setShowForm(false); setForm({ course_id: '', date: '', duration_minutes: 60, notes: '' }); fetchData()
    } catch {}
  }

  async function handleDelete(id) {
    if (!confirm('Delete this study session?')) return
    await fetch(`/api/sessions/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
    fetchData()
  }

  function courseName(id) { return courses.find(c => c.id === id)?.code || 'General' }
  function totalHours() { return sessions.reduce((sum, s) => sum + s.duration_minutes, 0) / 60 }

  if (loading) return <div className="loading"><div className="spinner" /></div>

  return (
    <div className="page-content">
      <div className="page-header">
        <h2 className="page-title">Study Sessions <span className="stat-subtitle">({totalHours().toFixed(1)}h total)</span></h2>
        <button className="add-btn" onClick={() => setShowForm(true)}>+ Log Session</button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Log Study Session</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <select value={form.course_id} onChange={e => setForm({...form, course_id: e.target.value})}>
                  <option value="">General study</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.code}</option>)}
                </select>
              </div>
              <div className="form-row"><input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required /></div>
              <div className="form-row"><input type="number" placeholder="Duration (minutes)" value={form.duration_minutes} onChange={e => setForm({...form, duration_minutes: e.target.value})} required /></div>
              <div className="form-row"><textarea placeholder="Notes (optional)" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={2} /></div>
              <div className="form-actions">
                <button type="button" className="auth-btn secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="auth-btn">Log</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {sessions.length === 0 ? (
        <div className="empty-state">No study sessions logged yet.</div>
      ) : (
        <div className="sessions-list">
          {sessions.map(s => (
            <div key={s.id} className="session-item">
              <div className="session-left">
                <span className="session-course">{courseName(s.course_id)}</span>
                <span className="session-date">{s.date}</span>
              </div>
              <div className="session-mid">
                <span className="session-duration">{s.duration_minutes}m</span>
                {s.notes && <span className="session-notes">{s.notes}</span>}
              </div>
              <button className="small-btn danger" onClick={() => handleDelete(s.id)}>🗑️</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
