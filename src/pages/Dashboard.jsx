import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import CoursesView from './Courses'
import AssignmentsView from './Assignments'
import GradesView from './Grades'
import SessionsView from './Sessions'
import TimetableView from './Timetable'

export default function Dashboard({ user, onLogout }) {
  const navigate = useNavigate()
  const path = window.location.pathname.replace('/', '') || 'dashboard'
  const [active, setActive] = useState(path)

  useEffect(() => { setActive(path) }, [path])

  function switchView(view) {
    setActive(view)
    navigate('/' + (view === 'dashboard' ? '' : view))
  }

  if (!user) {
    return (
      <div className="dashboard">
        <aside className="dash-sidebar">
          <div className="sidebar-avatar">🌤️</div>
          <nav className="sidebar-nav">
            {[
              { key: 'dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
            ].map(item => (
              <button key={item.key} className={`nav-icon ${active === item.key ? 'active' : ''}`} onClick={() => switchView(item.key)} title={item.key}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={item.icon} /></svg>
              </button>
            ))}
          </nav>
          <div className="sidebar-footer">
            <button className="icon-btn" onClick={() => navigate('/login')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
            </button>
          </div>
        </aside>
        <div className="main-area">
          <div className="auth-prompt">
            <h2>Study Planner</h2>
            <p>Track your courses, assignments, grades, and study time.</p>
            <div className="auth-buttons">
              <button className="auth-btn" onClick={() => navigate('/login')}>Login</button>
              <button className="auth-btn secondary" onClick={() => navigate('/register')}>Register</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard">
      <aside className="dash-sidebar">
        <div className="sidebar-avatar">{user.username[0].toUpperCase()}</div>
        <nav className="sidebar-nav">
          {[
            { key: 'dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
            { key: 'courses', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
            { key: 'assignments', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
            { key: 'timetable', icon: 'M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 6a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2zm0 6a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2z' },
            { key: 'grades', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
            { key: 'sessions', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
          ].map(item => (
            <button key={item.key} className={`nav-icon ${active === item.key ? 'active' : ''}`} onClick={() => switchView(item.key)} title={item.key}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={item.icon} /></svg>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button className="icon-btn" onClick={onLogout}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          </button>
        </div>
      </aside>
      <div className="main-area">
        {active === 'dashboard' && <HomeView user={user} />}
        {active === 'courses' && <CoursesView />}
        {active === 'assignments' && <AssignmentsView />}
        {active === 'timetable' && <TimetableView />}
        {active === 'grades' && <GradesView />}
        {active === 'sessions' && <SessionsView />}
      </div>
    </div>
  )
}

function HomeView({ user }) {
  const [data, setData] = useState(null)
  const [grades, setGrades] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const h = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
    Promise.all([
      fetch('/api/dashboard', h).then(r => r.ok ? r.json() : null),
      fetch('/api/grades', h).then(r => r.ok ? r.json() : []),
      fetch('/api/courses', h).then(r => r.ok ? r.json() : []),
    ]).then(([d, g, c]) => { setData(d); setGrades(Array.isArray(g) ? g : []); setCourses(Array.isArray(c) ? c : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading"><div className="spinner" /></div>
  if (!data) return <div className="error">Failed to load dashboard</div>

  const dayLabels = { Mon: 'Mon', Tue: 'Tue', Wed: 'Wed', Thu: 'Thu', Fri: 'Fri', Sat: 'Sat', Sun: 'Sun' }
  const chartData = (data.study_hours_per_day || []).map(d => {
    const dt = new Date(d.date)
    const label = dt.toLocaleDateString('en', { weekday: 'short' })
    return { day: label, hours: d.hours }
  })

  const gradeByCourse = {}
  Array.isArray(grades) && grades.forEach(g => {
    if (!gradeByCourse[g.course_id]) gradeByCourse[g.course_id] = []
    gradeByCourse[g.course_id].push(g)
  })
  const courseChartData = Object.entries(gradeByCourse).map(([cid, gs]) => {
    const course = courses.find(c => c.id === +cid)
    const totalWeighted = gs.reduce((s, g) => s + (g.marks / g.max_marks) * g.weight, 0)
    const totalWeight = gs.reduce((s, g) => s + g.weight, 0)
    return { name: course?.code || '—', avg: totalWeight > 0 ? Math.round(totalWeighted / totalWeight * 100) : 0 }
  })

  const assignPieData = [
    { name: 'Pending', value: data.pending_assignments || 0 },
    { name: 'Completed', value: (data.total_assignments || 0) - (data.pending_assignments || 0) },
  ].filter(d => d.value > 0)

  const PIE_COLORS = ['#ffd93d', '#6bcb77']

  return (
    <div className="page-content">
      <h2 className="page-title">Dashboard</h2>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-value">{data.courses}</div><div className="stat-label">Courses</div></div>
        <div className="stat-card"><div className="stat-value">{data.total_assignments}</div><div className="stat-label">Assignments</div></div>
        <div className="stat-card"><div className="stat-value">{data.pending_assignments}</div><div className="stat-label">Pending</div></div>
        <div className="stat-card"><div className="stat-value">{data.avg_score}%</div><div className="stat-label">Avg Score</div></div>
        <div className="stat-card"><div className="stat-value">{data.study_hours_this_week}h</div><div className="stat-label">Study This Week</div></div>
      </div>

      <div className="charts-grid">
        {chartData.length > 0 && (
          <div className="glass-card chart-card">
            <div className="card-label">Study Hours (7 days)</div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData}>
                <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} width={30} />
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, fontSize: 12 }} itemStyle={{ color: '#fff' }} labelStyle={{ color: 'rgba(255,255,255,0.5)' }} />
                <Bar dataKey="hours" fill="#6c63ff" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {courseChartData.length > 0 && (
          <div className="glass-card chart-card">
            <div className="card-label">Avg Grade by Course</div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={courseChartData} layout="vertical">
                <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <YAxis type="category" dataKey="name" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} axisLine={false} tickLine={false} width={60} />
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, fontSize: 12 }} itemStyle={{ color: '#fff' }} />
                <Bar dataKey="avg" fill="#48c6ef" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {assignPieData.length > 0 && (
          <div className="glass-card chart-card">
            <div className="card-label">Assignment Status</div>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={assignPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} innerRadius={30} paddingAngle={4}>
                  {assignPieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }} />
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, fontSize: 12 }} itemStyle={{ color: '#fff' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {data.upcoming_deadlines?.length > 0 && (
        <div className="glass-card" style={{ marginTop: 4 }}>
          <div className="card-label">Upcoming Deadlines</div>
          {data.upcoming_deadlines.map(d => (
            <div className="deadline-item" key={d.id}>
              <span className="deadline-title">{d.title}</span>
              <span className="deadline-date">{d.due || 'No date'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
