import { useState, useEffect, useMemo } from 'react'
import { Shield, AlertTriangle, FileText, CheckCircle, LayoutDashboard, Target, Search, Plus, X, Settings, Download, LogOut, User, Eye, EyeOff } from 'lucide-react'

const API_BASE = '/api'

interface User {
  id: string
  email: string
  name: string
  role: string
}

interface Organization {
  id: string
  name: string
}

interface Risk {
  id: string
  title: string
  description: string
  inherentScore: number
  residualScore: number
  status: string
  category: string
  createdAt?: string
}

interface Framework {
  id: string
  name: string
  description?: string
  controls: any[]
  compliancePercentage: number
}

interface Finding {
  id: string
  title: string
  description: string
  severity: string
  status: string
}

interface Policy {
  id: string
  title: string
  content: string
  status: string
  acknowledgments: any[]
}

interface DashboardStats {
  riskCount: number
  openFindings: number
  policyCount: number
  compliancePercentage: number
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('grc_token'))
  const [user, setUser] = useState<User | null>(JSON.parse(localStorage.getItem('grc_user') || 'null'))
  const [organization, setOrganization] = useState<Organization | null>(JSON.parse(localStorage.getItem('grc_org') || 'null'))
  const [activeTab, setActiveTab] = useState('dashboard')
  const [authView, setAuthView] = useState<'login' | 'register'>('login')

  useEffect(() => {
    if (token) {
      validateToken()
    }
  }, [token])

  async function validateToken() {
    try {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
        setOrganization(data.organization)
      } else {
        logout()
      }
    } catch {
      logout()
    }
  }

  function logout() {
    localStorage.removeItem('grc_token')
    localStorage.removeItem('grc_user')
    localStorage.removeItem('grc_org')
    setToken(null)
    setUser(null)
    setOrganization(null)
  }

  if (!token) {
    return <AuthScreen view={authView} setView={setAuthView} onAuth={(t, u, o) => {
      setToken(t)
      setUser(u)
      setOrganization(o)
      localStorage.setItem('grc_token', t)
      localStorage.setItem('grc_user', JSON.stringify(u))
      localStorage.setItem('grc_org', JSON.stringify(o))
    }} />
  }

  return (
    <MainApp
      token={token}
      user={user!}
      organization={organization!}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      logout={logout}
    />
  )
}

function AuthScreen({ view, setView, onAuth }: { view: string, setView: any, onAuth: any }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [orgName, setOrgName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const endpoint = view === 'login' ? '/api/auth/login' : '/api/auth/register'
      const body: any = view === 'login' 
        ? { email, password }
        : { email, password, name, organizationName: orgName }

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Authentication failed')
      } else {
        onAuth(data.token, data.user, data.organization)
      }
    } catch (e) {
      setError('Network error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <Shield className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-900">GRC Platform</h1>
          <p className="text-slate-500 mt-2">Compliance Made Simple</p>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setView('login')}
            className={`flex-1 py-2 rounded-lg font-medium ${view === 'login' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}
          >
            Login
          </button>
          <button
            onClick={() => setView('register')}
            className={`flex-1 py-2 rounded-lg font-medium ${view === 'register' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {view === 'register' && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="John Smith"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Organization Name</label>
                <input
                  type="text"
                  value={orgName}
                  onChange={e => setOrgName(e.target.value)}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Acme Inc"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="you@company.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-10"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Please wait...' : view === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  )
}

function MainApp({ token, user, organization, activeTab, setActiveTab, logout }: any) {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [risks, setRisks] = useState<Risk[]>([])
  const [frameworks, setFrameworks] = useState<Framework[]>([])
  const [findings, setFindings] = useState<Finding[]>([])
  const [policies, setPolicies] = useState<Policy[]>([])
  const [activity, setActivity] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => { loadData() }, [])

  async function loadData() {
    try {
      const [statsRes, risksRes, fwRes, findingsRes, policiesRes, activityRes] = await Promise.all([
        fetch(`${API_BASE}/dashboard`, { headers }),
        fetch(`${API_BASE}/risks`, { headers }),
        fetch(`${API_BASE}/compliance`, { headers }),
        fetch(`${API_BASE}/findings`, { headers }),
        fetch(`${API_BASE}/policies`, { headers }),
        fetch(`${API_BASE}/activity`, { headers }),
      ])
      setStats(await statsRes.json())
      setRisks(await risksRes.json())
      setFrameworks(await fwRes.json())
      setFindings(await findingsRes.json())
      setPolicies(await policiesRes.json())
      setActivity(await activityRes.json())
    } catch (e) { console.error('Failed to load:', e) }
    finally { setLoading(false) }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-xl font-bold text-slate-900">GRC Platform</h1>
              <p className="text-sm text-slate-500">{organization?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm">
              <User className="w-4 h-4 text-slate-400" />
              <span className="text-slate-600">{user?.name || user?.email}</span>
            </div>
            <button onClick={logout} className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-slate-200 px-6">
        <div className="flex gap-1">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'risks', label: 'Risks', icon: Target },
            { id: 'compliance', label: 'Compliance', icon: CheckCircle },
            { id: 'findings', label: 'Findings', icon: AlertTriangle },
            { id: 'policies', label: 'Policies', icon: FileText },
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 ${activeTab === tab.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-600 hover:text-slate-900'}`}>
              <tab.icon className="w-4 h-4" />{tab.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="p-6">
        {activeTab === 'dashboard' && <Dashboard stats={stats} risks={risks} findings={findings} frameworks={frameworks} activity={activity} headers={headers} />}
        {activeTab === 'risks' && <RisksPage risks={risks} onUpdate={loadData} headers={headers} />}
        {activeTab === 'compliance' && <CompliancePage frameworks={frameworks} onUpdate={loadData} headers={headers} />}
        {activeTab === 'findings' && <FindingsPage findings={findings} onUpdate={loadData} headers={headers} />}
        {activeTab === 'policies' && <PoliciesPage policies={policies} onUpdate={loadData} headers={headers} />}
      </main>
    </div>
  )
}

function Dashboard({ stats, risks, findings, frameworks, activity, headers }: any) {
  const highRisks = risks.filter((r: any) => r.inherentScore >= 4)
  const criticalFindings = findings.filter((f: any) => f.severity === 'CRITICAL' || f.severity === 'HIGH')
  const overallCompliance = useMemo(() => frameworks.length ? Math.round(frameworks.reduce((s: number, f: any) => s + f.compliancePercentage, 0) / frameworks.length) : 0, [frameworks])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <div className="flex gap-2">
          <a href={`${API_BASE}/export/risks`} download className="px-3 py-2 text-sm border rounded-lg hover:bg-slate-50 flex items-center gap-2"><Download className="w-4 h-4"/>Export Risks</a>
          <a href={`${API_BASE}/export/findings`} download className="px-3 py-2 text-sm border rounded-lg hover:bg-slate-50 flex items-center gap-2"><Download className="w-4 h-4"/>Export Findings</a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Compliance Score" value={`${overallCompliance}%`} icon={CheckCircle} color={overallCompliance >= 70 ? 'green' : overallCompliance >= 40 ? 'orange' : 'red'} />
        <StatCard title="Open Risks" value={stats?.riskCount || 0} subtitle={`${highRisks.length} high`} icon={Target} color={highRisks.length > 3 ? 'red' : 'green'} />
        <StatCard title="Open Findings" value={stats?.openFindings || 0} subtitle={`${criticalFindings.length} critical`} icon={AlertTriangle} color={criticalFindings.length > 2 ? 'red' : 'green'} />
        <StatCard title="Active Policies" value={stats?.policyCount || 0} icon={FileText} color="blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Risk Heat Map</h3>
          <div className="grid grid-cols-5 gap-1">
            {[5,4,3,2,1].map(i => [1,2,3,4,5].map(l => {
              const rs = risks.filter((r: any) => r.inherentScore===i && r.residualScore===l)
              const sc = i*l
              const bg = sc>=15?'bg-red-500':sc>=8?'bg-orange-400':sc>=4?'bg-yellow-400':'bg-green-400'
              return <div key={`${i}-${l}`} className={`${bg} aspect-square rounded flex items-center justify-center text-xs text-white font-medium`}>{rs.length||''}</div>
            }))}
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Compliance by Framework</h3>
          <div className="space-y-4">
            {frameworks.map((fw: any) => (
              <div key={fw.id}>
                <div className="flex justify-between text-sm mb-1"><span className="font-medium">{fw.name}</span><span className="text-slate-500">{fw.compliancePercentage}%</span></div>
                <div className="w-full bg-slate-200 rounded-full h-2"><div className={`h-2 rounded-full ${fw.compliancePercentage>=70?'bg-green-500':fw.compliancePercentage>=40?'bg-yellow-400':'bg-red-500'}`} style={{width:`${fw.compliancePercentage}%`}}/></div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Recent Activity</h3>
          <div className="space-y-3 max-h-72 overflow-y-auto">
            {activity.slice(0,10).map((a: any, i: number) => (
              <div key={i} className="flex gap-3 py-2 border-b border-slate-100 last:border-0">
                <div className={`p-2 rounded-lg ${a.type==='risk'?'bg-red-50 text-red-600':a.type==='finding'?'bg-orange-50 text-orange-600':'bg-blue-50 text-blue-600'}`}>
                  {a.type==='risk'?<Target className="w-4 h-4"/>:a.type==='finding'?<AlertTriangle className="w-4 h-4"/>:<FileText className="w-4 h-4"/>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{a.title}</p>
                  <p className="text-xs text-slate-500">{a.type}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, subtitle, icon: Icon, color }: any) {
  const colors: any = { green: 'text-green-600 bg-green-50', orange: 'text-orange-600 bg-orange-50', red: 'text-red-600 bg-red-50', blue: 'text-blue-600 bg-blue-50' }
  return <div className="bg-white rounded-lg border border-slate-200 p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-slate-500">{title}</p><p className="text-3xl font-bold text-slate-900">{value}</p>{subtitle&&<p className="text-sm text-slate-400">{subtitle}</p>}</div><div className={`p-3 rounded-lg ${colors[color]}`}><Icon className="w-6 h-6" /></div></div></div>
}

function SeverityBadge({ severity }: { severity: string }) {
  const colors: any = { LOW: 'bg-slate-100 text-slate-700', MEDIUM: 'bg-yellow-100 text-yellow-700', HIGH: 'bg-orange-100 text-orange-700', CRITICAL: 'bg-red-100 text-red-700' }
  return <span className={`px-2 py-1 rounded text-xs font-medium ${colors[severity]}`}>{severity}</span>
}

function RisksPage({ risks, onUpdate, headers }: any) {
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState({ status: '', category: '' })
  const [form, setForm] = useState({ title: '', description: '', inherentScore: 3, residualScore: 3, category: 'operational' })

  const filteredRisks = useMemo(() => risks.filter((r: any) => {
    const matchesSearch = !search || r.title.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = !filter.status || r.status === filter.status
    const matchesCategory = !filter.category || r.category === filter.category
    return matchesSearch && matchesStatus && matchesCategory
  }), [risks, search, filter])

  async function addRisk() {
    await fetch(`${API_BASE}/risks`, { method: 'POST', headers, body: JSON.stringify(form) })
    setShowForm(false)
    setForm({title:'',description:'',inherentScore:3,residualScore:3,category:'operational'})
    onUpdate()
  }

  async function deleteRisk(id: string) {
    if(confirm('Delete?')) { await fetch(`${API_BASE}/risks/${id}`, {method:'DELETE', headers}); onUpdate() }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between"><h2 className="text-2xl font-bold">Risk Register</h2><button onClick={()=>setShowForm(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2"><Plus className="w-4 h-4" /> Add Risk</button></div>
      <div className="flex gap-4 flex-wrap">
        <div className="relative flex-1 min-w-64"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"/><input placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg"/></div>
        <select value={filter.status} onChange={e=>setFilter({...filter,status:e.target.value})} className="px-4 py-2 border rounded-lg"><option value="">All Status</option><option value="OPEN">Open</option><option value="MITIGATING">Mitigating</option><option value="CLOSED">Closed</option></select>
        <select value={filter.category} onChange={e=>setFilter({...filter,category:e.target.value})} className="px-4 py-2 border rounded-lg"><option value="">All</option><option value="operational">Operational</option><option value="financial">Financial</option><option value="compliance">Compliance</option></select>
      </div>
      {showForm && (
        <div className="bg-white p-6 rounded-lg border space-y-4">
          <div className="flex justify-between items-center"><h3 className="font-semibold">New Risk</h3><button onClick={()=>setShowForm(false)}><X className="w-5 h-5"/></button></div>
          <input placeholder="Title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} className="w-full p-2 border rounded"/>
          <textarea placeholder="Description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className="w-full p-2 border rounded"/>
          <div className="grid grid-cols-3 gap-4">
            <input type="number" min="1" max="5" value={form.inherentScore} onChange={e=>setForm({...form,inherentScore:+e.target.value})} className="p-2 border rounded"/>
            <input type="number" min="1" max="5" value={form.residualScore} onChange={e=>setForm({...form,residualScore:+e.target.value})} className="p-2 border rounded"/>
            <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="p-2 border rounded"><option value="operational">Operational</option><option value="financial">Financial</option><option value="compliance">Compliance</option></select>
          </div>
          <div className="flex gap-2"><button onClick={addRisk} className="px-4 py-2 bg-blue-600 text-white rounded">Save</button><button onClick={()=>setShowForm(false)} className="px-4 py-2 border rounded">Cancel</button></div>
        </div>
      )}
      {filteredRisks.length === 0 ? <div className="bg-white p-12 text-center rounded-lg border"><Target className="w-12 h-12 text-slate-300 mx-auto mb-4"/><p className="text-slate-500">No risks</p></div> : (
        <div className="bg-white rounded-lg border overflow-hidden">
          <table className="w-full"><thead className="bg-slate-50"><tr><th className="text-left p-4">Risk</th><th className="text-left p-4">Category</th><th className="text-left p-4">Inherent</th><th className="text-left p-4">Residual</th><th className="text-left p-4">Status</th><th></th></tr></thead>
          <tbody>{filteredRisks.map((r: any) => (
            <tr key={r.id} className="border-t hover:bg-slate-50">
              <td className="p-4"><p className="font-medium">{r.title}</p><p className="text-sm text-slate-500">{r.description}</p></td>
              <td className="p-4 capitalize">{r.category}</td>
              <td className="p-4"><span className={`px-2 py-1 rounded text-white text-sm ${['bg-green-500','bg-yellow-400','bg-orange-400','bg-red-500','bg-red-700'][r.inherentScore-1]}`}>{r.inherentScore}</span></td>
              <td className="p-4"><span className={`px-2 py-1 rounded text-white text-sm ${['bg-green-500','bg-yellow-400','bg-orange-400','bg-red-500','bg-red-700'][r.residualScore-1]}`}>{r.residualScore}</span></td>
              <td className="p-4"><span className={`px-2 py-1 rounded text-xs font-medium ${r.status==='OPEN'?'bg-red-100 text-red-700':r.status==='MITIGATING'?'bg-yellow-100 text-yellow-700':'bg-green-100 text-green-700'}`}>{r.status}</span></td>
              <td className="p-4"><button onClick={()=>deleteRisk(r.id)} className="text-red-400 text-sm">Delete</button></td>
            </tr>
          ))}</tbody></table>
        </div>
      )}
    </div>
  )
}

function CompliancePage({ frameworks, onUpdate, headers }: any) {
  const[fw,setFw]=useState(frameworks[0]?.id||'')
  const[sel,setSel]=useState<any>(null)
  const[search,setSearch]=useState('')
  const[cat,setCat]=useState('')
  
  const cur = frameworks.find((f: any)=>f.id===fw)
  const filteredControls = useMemo(()=>{
    if(!cur?.controls) return []
    return cur.controls.filter((c: any)=>{
      const x = c.control || c
      return !search || x.name.toLowerCase().includes(search.toLowerCase()) || !cat || x.category === cat
    })
  },[cur,search,cat])

  const categories = useMemo(()=>Array.from(new Set(cur?.controls.map((c: any)=>c.control?.category||c.category)||[])),[cur])

  async function updateStatus(controlId:string, status:string){
    await fetch(`${API_BASE}/compliance/${fw}/controls/${controlId}`,{method:'PUT',headers,body:JSON.stringify({status})})
    onUpdate()
  }

  return(
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Compliance</h2>
      <div className="flex gap-2 flex-wrap">{frameworks.map((f: any)=>(<button key={f.id} onClick={()=>setFw(f.id)} className={`px-4 py-2 rounded-lg ${fw===f.id?'bg-blue-600 text-white':'bg-white border'}`}>{f.name}<span className="ml-2 opacity-75">{f.compliancePercentage}%</span></button>))}</div>
      <div className="flex gap-4 flex-wrap">
        <div className="relative flex-1 min-w-64"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"/><input placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg"/></div>
        <select value={cat} onChange={e=>setCat(e.target.value)} className="px-4 py-2 border rounded-lg"><option value="">All Categories</option>{categories.map((c: any)=><option key={c} value={c}>{c}</option>)}</select>
      </div>
      {cur && (
        <div className="bg-white rounded-lg border">
          <div className="p-4 border-b flex justify-between items-center">
            <div><h3 className="font-semibold">{cur.name}</h3><p className="text-sm text-slate-500">{cur.description}</p></div>
            <div className="flex items-center gap-2"><span className="text-2xl font-bold">{cur.compliancePercentage}%</span><div className="w-24 bg-slate-200 h-3 rounded-full"><div className="bg-green-500 h-3 rounded-full" style={{width:`${cur.compliancePercentage}%`}}/></div></div>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {filteredControls.map((c: any)=>{
              const x = c.control || c
              const statusColor = c.status==='COMPLIANT'?'bg-green-500':c.status==='PARTIAL'?'bg-yellow-400':c.status==='NON_COMPLIANT'?'bg-red-500':'bg-slate-300'
              return(
                <div key={c.controlId} onClick={()=>setSel(c)} className="p-4 border-b hover:bg-slate-50 cursor-pointer">
                  <div className="flex justify-between items-center">
                    <div className="flex gap-3 items-center"><div className={`w-4 h-4 rounded-full ${statusColor}`}/><div><p className="font-medium">{x.controlId}: {x.name}</p><p className="text-sm text-slate-500">{x.description}</p></div></div>
                    <span className="text-xs text-slate-400">{x.category}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
      {sel && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full">
            <div className="flex justify-between items-start mb-4"><h3 className="font-bold text-lg">{(sel.control || sel).controlId}</h3><button onClick={()=>setSel(null)}><X className="w-5 h-5"/></button></div>
            <p className="font-medium mb-2">{(sel.control || sel).name}</p>
            <p className="text-slate-500 mb-6">{(sel.control || sel).description}</p>
            <p className="text-sm text-slate-400 mb-2">Set Status:</p>
            <div className="space-y-2">
              {['COMPLIANT','PARTIAL','NON_COMPLIANT','NOT_APPLICABLE'].map(s=>(
                <button key={s} onClick={()=>{updateStatus(sel.controlId,s); setSel(null)}} className={`w-full p-3 rounded border text-left ${sel.status===s?'border-blue-500 bg-blue-50':''}`}>{s.replace('_',' ')}</button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function FindingsPage({ findings, onUpdate, headers }: any) {
  const[show,setShow]=useState(false)
  const[f,setF]=useState({title:'',description:'',severity:'MEDIUM'})
  
  async function add(){
    await fetch(`${API_BASE}/findings`,{method:'POST',headers,body:JSON.stringify(f)})
    setShow(false); setF({title:'',description:'',severity:'MEDIUM'}); onUpdate()
  }
  
  const cols = ['OPEN','IN_PROGRESS','RESOLVED','ACCEPTED']
  
  return(
    <div className="space-y-6">
      <div className="flex justify-between"><h2 className="text-2xl font-bold">Findings</h2><button onClick={()=>setShow(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2"><Plus className="w-4 h-4"/> Add</button></div>
      {show && (
        <div className="bg-white p-6 rounded-lg border space-y-4">
          <div className="flex justify-between items-center"><h3 className="font-semibold">New Finding</h3><button onClick={()=>setShow(false)}><X className="w-5 h-5"/></button></div>
          <input placeholder="Title" value={f.title} onChange={e=>setF({...f,title:e.target.value})} className="w-full p-2 border rounded"/>
          <textarea placeholder="Description" value={f.description} onChange={e=>setF({...f,description:e.target.value})} className="w-full p-2 border rounded"/>
          <select value={f.severity} onChange={e=>setF({...f,severity:e.target.value})} className="w-full p-2 border rounded"><option>LOW</option><option>MEDIUM</option><option>HIGH</option><option>CRITICAL</option></select>
          <div className="flex gap-2"><button onClick={add} className="px-4 py-2 bg-blue-600 text-white rounded">Save</button><button onClick={()=>setShow(false)} className="px-4 py-2 border rounded">Cancel</button></div>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {cols.map(s=>(
          <div key={s} className="bg-white rounded-lg border p-4">
            <h3 className="font-semibold mb-3">{s.replace('_',' ')}</h3>
            <div className="space-y-2">
              {findings.filter((x: any)=>x.status===s).map((x: any)=>(
                <div key={x.id} className="p-3 bg-slate-50 rounded border">
                  <p className="font-medium text-sm">{x.title}</p>
                  <SeverityBadge severity={x.severity}/>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function PoliciesPage({ policies, onUpdate, headers }: any) {
  const[show,setShow]=useState(false)
  const[f,setF]=useState({title:'',content:''})
  
  async function add(){
    await fetch(`${API_BASE}/policies`,{method:'POST',headers,body:JSON.stringify({...f,status:'ACTIVE'})})
    setShow(false); setF({title:'',content:''}); onUpdate()
  }
  
  async function ack(pid:string){
    await fetch(`${API_BASE}/policies/${pid}/acknowledge`,{method:'POST',headers,body:JSON.stringify({userEmail:'user@company.com'})})
    onUpdate()
  }
  
  return(
    <div className="space-y-6">
      <div className="flex justify-between"><h2 className="text-2xl font-bold">Policies</h2><button onClick={()=>setShow(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2"><Plus className="w-4 h-4"/> Create</button></div>
      {show && (
        <div className="bg-white p-6 rounded-lg border space-y-4">
          <div className="flex justify-between items-center"><h3 className="font-semibold">New Policy</h3><button onClick={()=>setShow(false)}><X className="w-5 h-5"/></button></div>
          <input placeholder="Title" value={f.title} onChange={e=>setF({...f,title:e.target.value})} className="w-full p-2 border rounded"/>
          <textarea placeholder="Content" value={f.content} onChange={e=>setF({...f,content:e.target.value})} className="w-full p-2 border rounded h-32"/>
          <div className="flex gap-2"><button onClick={add} className="px-4 py-2 bg-blue-600 text-white rounded">Save</button><button onClick={()=>setShow(false)} className="px-4 py-2 border rounded">Cancel</button></div>
        </div>
      )}
      <div className="space-y-4">
        {policies.map((p: any)=>(
          <div key={p.id} className="bg-white rounded-lg border p-6">
            <div className="flex justify-between mb-2"><h3 className="font-semibold text-lg">{p.title}</h3><span className={`px-2 py-1 rounded text-xs font-medium ${p.status==='ACTIVE'?'bg-green-100 text-green-700':p.status==='DRAFT'?'bg-yellow-100 text-yellow-700':'bg-slate-100 text-slate-700'}`}>{p.status}</span></div>
            <p className="text-slate-600 mb-4">{p.content}</p>
            <div className="flex justify-between"><span className="text-sm text-slate-500">{p.acknowledgments.length} acknowledgments</span><button onClick={()=>ack(p.id)} className="px-3 py-1 text-sm border rounded hover:bg-slate-50">Acknowledge</button></div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
