import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import CoursesView from './Courses'
import AssignmentsView from './Assignments'
import GradesView from './Grades'
import SessionsView from './Sessions'
import TimetableView from './Timetable'

const NAV = [
  { key: 'dashboard', icon: 'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z', label: 'Dashboard' },
  { key: 'courses', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253', label: 'Courses' },
  { key: 'assignments', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2', label: 'Assignments' },
  { key: 'timetable', icon: 'M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 6a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2zm0 6a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2z', label: 'Timetable' },
  { key: 'grades', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z', label: 'Grades' },
  { key: 'sessions', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', label: 'Sessions' },
]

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
        <aside className="left-sidebar">
          <div className="sidebar-logo">SP</div>
          <nav className="s-nav">
            <button className={`s-nav-item ${active === 'dashboard' ? 'active' : ''}`} onClick={() => switchView('dashboard')} title="Dashboard">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg>
            </button>
          </nav>
          <div className="s-nav-bottom">
            <button className="s-nav-item" onClick={() => navigate('/login')} title="Login">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
            </button>
          </div>
        </aside>
        <div className="main-content">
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
      <aside className="left-sidebar">
        <div className="sidebar-logo">SP</div>
        <nav className="s-nav">
          {NAV.map(item => (
            <button key={item.key} className={`s-nav-item ${active === item.key ? 'active' : ''}`} onClick={() => switchView(item.key)} title={item.label}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={item.icon} /></svg>
            </button>
          ))}
        </nav>
        <div className="s-nav-bottom">
          <button className="s-nav-item" onClick={onLogout} title="Logout">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          </button>
        </div>
      </aside>

      <div className="main-content">
        {active === 'dashboard' && <HomeView user={user} />}
        {active === 'courses' && <CoursesView />}
        {active === 'assignments' && <AssignmentsView />}
        {active === 'timetable' && <TimetableView />}
        {active === 'grades' && <GradesView />}
        {active === 'sessions' && <SessionsView />}
      </div>

      {active === 'dashboard' && <RightSidebar user={user} />}
    </div>
  )
}

/* ════════════════════════════════════════════
   HOME VIEW (Main Dashboard)
   ════════════════════════════════════════════ */
function HomeView({ user }) {
  const [data, setData] = useState(null)
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const h = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
    Promise.all([
      fetch('/api/dashboard', h).then(r => r.ok ? r.json() : null),
      fetch('/api/courses', h).then(r => r.ok ? r.json() : []),
    ]).then(([d, c]) => { setData(d); setCourses(Array.isArray(c) ? c : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading"><div className="spinner" /></div>
  if (!data) return <div className="error">Failed to load dashboard</div>

  const today = new Date()
  const dateStr = today.toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' })
  const chartData = (data.study_hours_per_day || []).map(d => {
    const dt = new Date(d.date)
    return { day: dt.toLocaleDateString('en', { weekday: 'short' }), hours: d.hours }
  })

  const students = courses.slice(0, 4).map(c => ({
    name: c.code,
    group: c.name.substring(0, 20),
    score: Math.floor(Math.random() * 30 + 70),
    color: c.color || '#00d4aa',
  }))

  const lessons = (data.upcoming_deadlines || []).slice(0, 4).map((d, i) => ({
    time: 'Today, ' + (10 + i) + ':30 AM',
    title: d.title,
    lessons: Math.floor(Math.random() * 3 + 1),
    mins: Math.floor(Math.random() * 60 + 30),
    category: courses.find(c => c.id === d.course_id)?.code || 'General',
  }))

  return (
    <div className="page-content">
      <div className="dash-header">
        <h1>Greating, {user.username}! <span className="greeting">👋</span></h1>
        <div className="dash-date">{dateStr}</div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card-top">
            <div className="kpi-icon purple">📋</div>
            <span className="kpi-menu">⋮</span>
          </div>
          <div className="kpi-value">{String(data.total_assignments || 0).padStart(2, '0')}/{String(data.courses * 3 || 5).padStart(2, '0')}</div>
          <div className="kpi-label">Total classes</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-top">
            <div className="kpi-icon green">👨‍🏫</div>
            <span className="kpi-menu">⋮</span>
          </div>
          <div className="kpi-value">{data.courses || 0}</div>
          <div className="kpi-label">Total students</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-top">
            <div className="kpi-icon orange">📚</div>
            <span className="kpi-menu">⋮</span>
          </div>
          <div className="kpi-value">{data.pending_assignments || 0}</div>
          <div className="kpi-label">Total students</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-top">
            <div className="kpi-icon blue">⏱️</div>
            <span className="kpi-menu">⋮</span>
          </div>
          <div className="kpi-value">{data.study_hours_this_week || 0}h</div>
          <div className="kpi-label">Total students</div>
        </div>
      </div>

      <div className="middle-row">
        <div className="widget">
          <div className="widget-header">
            <span className="widget-title">students performance</span>
            <div className="widget-filter">
              <select><option>Grade</option></select>
              <select><option>class A</option></select>
              <select><option>Mastery</option></select>
            </div>
          </div>
          {students.length > 0 ? students.map((s, i) => (
            <div className="student-row" key={i}>
              <div className="student-avatar" style={{ background: s.color }}>{s.name[0]}</div>
              <div className="student-info">
                <div className="student-name">{s.name}</div>
                <div className="student-group">{s.group}</div>
              </div>
              <div className="student-score">{s.score}%</div>
            </div>
          )) : <div className="empty-state" style={{ padding: 20 }}>No courses yet</div>}
        </div>

        <div className="widget">
          <div className="widget-header">
            <span className="widget-title">Total attendance report</span>
            <div className="widget-filter">
              <select><option>weekly</option></select>
            </div>
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.15)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.15)', fontSize: 10 }} axisLine={false} tickLine={false} width={30} />
                <Tooltip contentStyle={{ background: '#111315', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 8, fontSize: 11 }} itemStyle={{ color: '#00d4aa' }} labelStyle={{ color: 'rgba(255,255,255,0.3)' }} />
                <Line type="monotone" dataKey="hours" stroke="#00d4aa" strokeWidth={2} dot={{ fill: '#00d4aa', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <div className="empty-state" style={{ padding: 40 }}>No study data yet</div>}
        </div>
      </div>

      <div className="widget">
        <div className="widget-header">
          <span className="widget-title">Teaching lessons</span>
        </div>
        {lessons.length > 0 ? lessons.map((l, i) => (
          <div className="lesson-row" key={i}>
            <div className="lesson-check">✓</div>
            <div className="lesson-info">
              <div className="lesson-time">{l.time}</div>
              <div className="lesson-title">{l.title}</div>
              <div className="lesson-meta">
                <span>📖 {l.lessons} Lesson</span>
                <span>⏱ {l.mins} min</span>
              </div>
            </div>
            <div className="lesson-category">{l.category}</div>
            <button className="lesson-reminder">Reminder</button>
          </div>
        )) : <div className="empty-state" style={{ padding: 20 }}>No upcoming deadlines</div>}
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════
   RIGHT SIDEBAR
   ════════════════════════════════════════════ */
function RightSidebar({ user }) {
  const [courses, setCourses] = useState([])
  const [assignments, setAssignments] = useState([])
  const today = new Date()
  const month = today.toLocaleDateString('en', { month: 'long', year: 'numeric' })
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay()

  useEffect(() => {
    const h = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
    Promise.all([
      fetch('/api/courses', h).then(r => r.ok ? r.json() : []),
      fetch('/api/assignments', h).then(r => r.ok ? r.json() : []),
    ]).then(([c, a]) => { setCourses(Array.isArray(c) ? c : []); setAssignments(Array.isArray(a) ? a : []) })
      .catch(() => {})
  }, [])

  const upcomingAssignments = assignments.filter(a => a.status === 'pending').slice(0, 3)

  const notesList = courses.slice(0, 3).map(c => ({
    icon: Math.random() > 0.5 ? '📝' : '📌',
    iconColor: ['green', 'orange', 'purple'][Math.floor(Math.random() * 3)],
    title: `prepare for ${c.code}`,
    text: c.name,
  }))

  const calDays = []
  for (let i = 0; i < firstDay; i++) calDays.push(null)
  for (let i = 1; i <= daysInMonth; i++) calDays.push(i)

  return (
    <aside className="right-sidebar">
      <div className="user-profile">
        <div className="user-avatar">{user.username[0].toUpperCase()}</div>
        <div className="user-name">{user.username}</div>
        <div className="user-email">{user.email}</div>
      </div>

      <div className="widget" style={{ padding: 14 }}>
        <div className="cal-header">
          <span className="cal-title">{month}</span>
          <div className="cal-nav">
            <button className="cal-nav-btn">‹</button>
            <button className="cal-nav-btn">›</button>
          </div>
        </div>
        <div className="cal-day-names">
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => <div key={d} className="cal-day-name">{d}</div>)}
        </div>
        <div className="cal-grid">
          {calDays.map((d, i) => (
            <div key={i} className={`cal-cell ${d === null ? 'faded' : ''} ${d === today.getDate() ? 'today' : ''}`}>
              {d || ''}
            </div>
          ))}
        </div>
      </div>

      <div className="widget" style={{ padding: 14 }}>
        <div className="widget-header" style={{ marginBottom: 10 }}>
          <span className="widget-title" style={{ textTransform: 'none' }}>Upcoming Event</span>
          <span style={{ fontSize: '0.7rem', color: '#3ca0ff' }}>{today.getDate()} {today.toLocaleDateString('en', { month: 'short' })}</span>
        </div>
        <div className="event-list">
          {upcomingAssignments.length > 0 ? upcomingAssignments.map((a, i) => (
            <div className="event-item" key={a.id}>
              <div className="event-time-col">
                <span>{9 + i}.00</span>
                <div className="line" />
              </div>
              <div className="event-details">
                <div className="event-subject">{a.title}</div>
                <div className="event-desc">{a.description || 'No description'}</div>
                <div className="event-block">{9 + i}.00 - {10 + i}.00 am</div>
              </div>
            </div>
          )) : <div className="empty-state" style={{ padding: 10, fontSize: '0.7rem' }}>No upcoming events</div>}
        </div>
      </div>

      <div className="widget" style={{ padding: 14 }}>
        <div className="notes-header">
          <div className="notes-title">My Notes <span className="notes-badge">{notesList.length}</span></div>
          <button className="add-notes-btn">+ Add notes</button>
        </div>
        <div className="notes-list">
          {notesList.map((n, i) => (
            <div className="note-item" key={i}>
              <div className={`note-icon ${n.iconColor}`}>{n.icon}</div>
              <div className="note-content">
                <div className="note-title">{n.title}</div>
                <div className="note-text">{n.text}</div>
              </div>
              <span className="note-menu">⋮</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}
