import { useState, useEffect } from 'react'

const COLORS = ['#6c63ff', '#48c6ef', '#ff6b6b', '#ffd93d', '#6bcb77', '#ff8a65', '#a66cff', '#4ecdc4']
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

export default function CoursesView() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [edit, setEdit] = useState(null)
  const [form, setForm] = useState({ code: '', name: '', credits: 3, professor: '', schedule: [], color: '#6c63ff' })
  const [schedEntry, setSchedEntry] = useState({ day: 'Mon', start: '09:00', end: '10:00', room: '' })

  async function fetchCourses() {
    try {
      const res = await fetch('/api/courses', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      setCourses(await res.json())
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchCourses() }, [])

  function openForm(c) {
    if (c) { setEdit(c.id); setForm({ code: c.code, name: c.name, credits: c.credits, professor: c.professor, schedule: c.schedule || [], color: c.color || '#6c63ff' }) }
    else { setEdit(null); setForm({ code: '', name: '', credits: 3, professor: '', schedule: [], color: '#6c63ff' }) }
    setSchedEntry({ day: 'Mon', start: '09:00', end: '10:00', room: '' })
    setShowForm(true)
  }

  function addSchedule() {
    setForm({ ...form, schedule: [...form.schedule, { ...schedEntry }] })
    setSchedEntry({ day: 'Mon', start: '09:00', end: '10:00', room: '' })
  }

  function removeSchedule(idx) {
    setForm({ ...form, schedule: form.schedule.filter((_, i) => i !== idx) })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const url = edit ? `/api/courses/${edit}` : '/api/courses'
    const method = edit ? 'PUT' : 'POST'
    try {
      await fetch(url, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` }, body: JSON.stringify(form) })
      setShowForm(false); fetchCourses()
    } catch {}
  }

  async function handleDelete(id) {
    if (!confirm('Delete this course and all its data?')) return
    await fetch(`/api/courses/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
    fetchCourses()
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>

  return (
    <div className="page-content">
      <div className="page-header">
        <h2 className="page-title">Courses</h2>
        <button className="add-btn" onClick={() => openForm(null)}>+ Add Course</button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{edit ? 'Edit Course' : 'Add Course'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row"><input placeholder="Course Code (e.g. BCA-301)" value={form.code} onChange={e => setForm({...form, code: e.target.value})} required /></div>
              <div className="form-row"><input placeholder="Course Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
              <div className="form-row"><input type="number" placeholder="Credits" value={form.credits} onChange={e => setForm({...form, credits: +e.target.value})} /></div>
              <div className="form-row"><input placeholder="Professor" value={form.professor} onChange={e => setForm({...form, professor: e.target.value})} /></div>
              <div className="form-row">
                <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', marginBottom: 4, display: 'block' }}>Color</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {COLORS.map(c => (
                    <div key={c} style={{ width: 28, height: 28, borderRadius: '50%', background: c, cursor: 'pointer', border: form.color === c ? '2px solid #fff' : '2px solid transparent' }} onClick={() => setForm({...form, color: c})} />
                  ))}
                </div>
              </div>

              <div className="schedule-editor">
                <label>Schedule</label>
                {form.schedule.map((s, i) => (
                  <div key={i} className="schedule-entry">
                    <span>{s.day} {s.start}-{s.end}{s.room ? ` · ${s.room}` : ''}</span>
                    <button type="button" className="remove-sched" onClick={() => removeSchedule(i)}>✕</button>
                  </div>
                ))}
                <div className="add-sched-row">
                  <select value={schedEntry.day} onChange={e => setSchedEntry({...schedEntry, day: e.target.value})}>
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <input type="time" value={schedEntry.start} onChange={e => setSchedEntry({...schedEntry, start: e.target.value})} />
                  <input type="time" value={schedEntry.end} onChange={e => setSchedEntry({...schedEntry, end: e.target.value})} />
                  <input type="text" placeholder="Room" value={schedEntry.room} onChange={e => setSchedEntry({...schedEntry, room: e.target.value})} />
                  <button type="button" className="add-sched-btn" onClick={addSchedule}>+ Add</button>
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="auth-btn secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="auth-btn">{edit ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {courses.length === 0 ? (
        <div className="empty-state">No courses yet. Click "+ Add Course" to start.</div>
      ) : (
        <div className="courses-grid">
          {courses.map(c => (
            <div key={c.id} className="course-card" style={{ borderTop: `3px solid ${c.color || '#6c63ff'}` }}>
              <div className="course-header">
                <span className="course-code">{c.code}</span>
                <div className="card-actions">
                  <button className="small-btn" onClick={() => openForm(c)} title="Edit">✏️</button>
                  <button className="small-btn danger" onClick={() => handleDelete(c.id)} title="Delete">🗑️</button>
                </div>
              </div>
              <div className="course-name">{c.name}</div>
              <div className="course-meta">{c.credits} credits{c.professor ? ` · ${c.professor}` : ''}</div>
              {c.schedule?.length > 0 && (
                <div className="course-schedule">
                  {c.schedule.map((s, i) => <span key={i} className="schedule-chip">{s.day} {s.start}-{s.end}</span>)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
