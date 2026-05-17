import { useState, useEffect } from 'react'

export default function GradesView() {
  const [grades, setGrades] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ course_id: '', assessment_name: '', marks: '', max_marks: '', weight: 100 })
  const [grouped, setGrouped] = useState({})

  async function fetchData() {
    try {
      const h = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      const [gRes, cRes] = await Promise.all([fetch('/api/grades', h), fetch('/api/courses', h)])
      const g = await gRes.json(); const c = await cRes.json()
      setGrades(g); setCourses(c)
      const grouped = {}
      g.forEach(gr => { if (!grouped[gr.course_id]) grouped[gr.course_id] = []; grouped[gr.course_id].push(gr) })
      setGrouped(grouped)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    const body = { ...form, course_id: +form.course_id, marks: +form.marks, max_marks: +form.max_marks, weight: +form.weight }
    try {
      await fetch('/api/grades', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` }, body: JSON.stringify(body) })
      setShowForm(false); setForm({ course_id: '', assessment_name: '', marks: '', max_marks: '', weight: 100 }); fetchData()
    } catch {}
  }

  async function handleDelete(id) {
    if (!confirm('Delete this grade entry?')) return
    await fetch(`/api/grades/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
    fetchData()
  }

  function courseName(id) { return courses.find(c => c.id === id)?.code || '—' }

  if (loading) return <div className="loading"><div className="spinner" /></div>

  return (
    <div className="page-content">
      <div className="page-header">
        <h2 className="page-title">Grades</h2>
        <button className="add-btn" onClick={() => setShowForm(true)}>+ Add Grade</button>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Add Grade</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <select value={form.course_id} onChange={e => setForm({...form, course_id: e.target.value})} required>
                  <option value="">Select course</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.code}</option>)}
                </select>
              </div>
              <div className="form-row"><input placeholder="Assessment name (Quiz 1, Midterm, etc.)" value={form.assessment_name} onChange={e => setForm({...form, assessment_name: e.target.value})} required /></div>
              <div className="form-row-inline">
                <input type="number" placeholder="Marks" value={form.marks} onChange={e => setForm({...form, marks: e.target.value})} required />
                <input type="number" placeholder="Out of" value={form.max_marks} onChange={e => setForm({...form, max_marks: e.target.value})} required />
                <input type="number" placeholder="Weight %" value={form.weight} onChange={e => setForm({...form, weight: e.target.value})} />
              </div>
              <div className="form-actions">
                <button type="button" className="auth-btn secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="auth-btn">Add</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {Object.keys(grouped).length === 0 ? (
        <div className="empty-state">No grades yet. Add your first grade entry.</div>
      ) : (
        Object.entries(grouped).map(([courseId, gs]) => {
          const totalWeighted = gs.reduce((sum, g) => sum + (g.marks / g.max_marks) * g.weight, 0)
          const totalWeight = gs.reduce((sum, g) => sum + g.weight, 0)
          const avg = totalWeight > 0 ? (totalWeighted / totalWeight * 100).toFixed(1) : 0
          return (
            <div key={courseId} className="glass-card mb">
              <div className="card-label">{courseName(+courseId)} — Avg: {avg}%</div>
              {gs.map(g => (
                <div key={g.id} className="grade-row">
                  <span className="grade-name">{g.assessment_name}</span>
                  <span className="grade-score">{g.marks}/{g.max_marks} ({((g.marks/g.max_marks)*100).toFixed(0)}%)</span>
                  <button className="small-btn danger" onClick={() => handleDelete(g.id)}>🗑️</button>
                </div>
              ))}
            </div>
          )
        })
      )}
    </div>
  )
}
