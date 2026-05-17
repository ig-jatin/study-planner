import { useState, useEffect } from 'react'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const HOURS = Array.from({ length: 12 }, (_, i) => i + 8)

function toHourMin(t) {
  if (!t) return null
  const parts = t.split(':')
  return +parts[0] + (+parts[1] || 0) / 60
}

export default function TimetableView() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ course_id: '', day: 'Mon', start_time: '08:00', end_time: '09:00', room: '' })
  const [editScheduleFor, setEditScheduleFor] = useState(null)

  async function fetchCourses() {
    try {
      const res = await fetch('/api/courses', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      setCourses(await res.json())
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchCourses() }, [])

  function openAddSlot(day, hour) {
    const st = `${String(hour).padStart(2, '0')}:00`
    const et = `${String(hour + 1).padStart(2, '0')}:00`
    setForm({ course_id: courses.length > 0 ? courses[0].id : '', day, start_time: st, end_time: et, room: '' })
    setShowForm(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const course = courses.find(c => c.id === form.course_id)
    if (!course) return
    const schedule = [...(course.schedule || []), { day: form.day, start: form.start_time, end: form.end_time, room: form.room }]
    try {
      await fetch(`/api/courses/${form.course_id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ code: course.code, name: course.name, credits: course.credits, professor: course.professor, color: course.color, schedule }),
      })
      setShowForm(false)
      fetchCourses()
    } catch {}
  }

  async function removeSchedule(courseId, idx) {
    const course = courses.find(c => c.id === courseId)
    if (!course) return
    const schedule = (course.schedule || []).filter((_, i) => i !== idx)
    try {
      await fetch(`/api/courses/${courseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ code: course.code, name: course.name, credits: course.credits, professor: course.professor, color: course.color, schedule }),
      })
      fetchCourses()
    } catch {}
  }

  const blocks = []
  courses.forEach(c => {
    ;(c.schedule || []).forEach((s, idx) => {
      const dayIdx = DAYS.indexOf(s.day)
      if (dayIdx === -1) return
      const start = toHourMin(s.start)
      const end = toHourMin(s.end)
      if (start === null || end === null) return
      const top = (start - 8) * 50
      const height = (end - start) * 50
      blocks.push({ ...s, courseId: c.id, code: c.code, color: c.color || '#6c63ff', dayIdx, top, height, idx })
    })
  })

  if (loading) return <div className="loading"><div className="spinner" /></div>

  return (
    <div className="page-content">
      <div className="page-header">
        <h2 className="page-title">Timetable</h2>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Add Schedule Slot</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <select value={form.course_id} onChange={e => setForm({...form, course_id: +e.target.value})} required>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.code}</option>)}
                </select>
              </div>
              <div className="form-row-inline">
                <select value={form.day} onChange={e => setForm({...form, day: e.target.value})}>
                  {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <input type="time" value={form.start_time} onChange={e => setForm({...form, start_time: e.target.value})} required />
                <input type="time" value={form.end_time} onChange={e => setForm({...form, end_time: e.target.value})} required />
              </div>
              <div className="form-row"><input placeholder="Room (optional)" value={form.room} onChange={e => setForm({...form, room: e.target.value})} /></div>
              <div className="form-actions">
                <button type="button" className="auth-btn secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="auth-btn">Add</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {courses.length === 0 ? (
        <div className="empty-state">Add courses with schedules first to see your timetable.</div>
      ) : (
        <div className="timetable-wrapper">
          <div className="timetable">
            <div className="tt-header">
              <div className="tt-time-col" />
              {DAYS.map(d => <div key={d} className="tt-day-header">{d}</div>)}
            </div>
            <div className="tt-body">
              <div className="tt-time-col">
                {HOURS.map(h => <div key={h} className="tt-hour">{h > 12 ? h - 12 : h}{h >= 12 ? 'p' : 'a'}</div>)}
              </div>
              {DAYS.map((day, di) => (
                <div key={day} className="tt-day-col">
                  {HOURS.map(h => (
                    <div key={h} className="tt-slot" onClick={() => openAddSlot(day, h)} />
                  ))}
                  {blocks.filter(b => b.dayIdx === di).map(b => (
                    <div
                      key={`${b.courseId}-${b.idx}`}
                      className="tt-block"
                      style={{ top: b.top, height: b.height, background: b.color, borderLeft: `3px solid ${b.color}` }}
                      onClick={() => removeSchedule(b.courseId, b.idx)}
                      title={`${b.code} (${b.start}-${b.end})${b.room ? ' · ' + b.room : ''}`}
                    >
                      <span className="tt-block-code">{b.code}</span>
                      {b.room && <span className="tt-block-room">{b.room}</span>}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
