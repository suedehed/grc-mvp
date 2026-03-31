import { useState, useEffect, useMemo } from 'react'
import { Shield, AlertTriangle, FileText, CheckCircle, LayoutDashboard, Target, Search, Plus, X, Settings, Download, Clock, User, Edit, Trash2 } from 'lucide-react'

const API_BASE = '/api'

interface Risk {
  id: string
  title: string
  description: string
  inherentScore: number
  residualScore: number
  status: string
  category: string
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

const ORG_ID = 'demo-org'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [risks, setRisks] = useState<Risk[]>([])
  const [frameworks, setFrameworks] = useState<Framework[]>([])
  const [findings, setFindings] = useState<Finding[]>([])
  const [policies, setPolicies] = useState<Policy[]>([])
  const [loading, setLoading] = useState(true)
  const [orgName, setOrgName] = useState('Demo Company')
  const [activity, setActivity] = useState<any[]>([])

  useEffect(() => { loadData() }, [])

  async function loadData() {
    try {
      const [statsRes, risksRes, fwRes, findingsRes, policiesRes, orgRes, activityRes] = await Promise.all([
        fetch(`${API_BASE}/dashboard/${ORG_ID}`),
        fetch(`${API_BASE}/risks?organizationId=${ORG_ID}`),
        fetch(`${API_BASE}/organizations/${ORG_ID}/compliance`),
        fetch(`${API_BASE}/findings?organizationId=${ORG_ID}`),
        fetch(`${API_BASE}/policies?organizationId=${ORG_ID}`),
        fetch(`${API_BASE}/organizations/${ORG_ID}`),
        fetch(`${API_BASE}/activity/${ORG_ID}`),
      ])
      setStats(await statsRes.json())
      setRisks(await risksRes.json())
      setFrameworks(await fwRes.json())
      setFindings(await findingsRes.json())
      setPolicies(await policiesRes.json())
      setActivity(await activityRes.json())
      const org = await orgRes.json()
      if (org?.name) setOrgName(org.name)
    } catch (e) { console.error('Failed to load data:', e) }
    finally { setLoading(false) }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <div className="text-lg text-slate-600">Loading GRC Platform...</div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-blue-600" />
            <div><h1 className="text-xl font-bold text-slate-900">GRC Platform</h1><p className="text-sm text-slate-500">Compliance Made Simple</p></div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500">{orgName}</span>
            <button onClick={() => setActiveTab('settings')} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"><Settings className="w-5 h-5" /></button>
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
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 ${activeTab === tab.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-600 hover:text-slate-900'}`}>
              <tab.icon className="w-4 h-4" />{tab.label}
            </button>
          ))}
        </div>
      </nav>
      <main className="p-6">
        {activeTab === 'dashboard' && <Dashboard stats={stats} risks={risks} findings={findings} frameworks={frameworks} activity={activity} />}
        {activeTab === 'risks' && <RisksPage risks={risks} onUpdate={loadData} orgId={ORG_ID} />}
        {activeTab === 'compliance' && <CompliancePage frameworks={frameworks} orgId={ORG_ID} onUpdate={loadData} />}
        {activeTab === 'findings' && <FindingsPage findings={findings} orgId={ORG_ID} onUpdate={loadData} />}
        {activeTab === 'policies' && <PoliciesPage policies={policies} orgId={ORG_ID} onUpdate={loadData} />}
        {activeTab === 'settings' && <SettingsPage />}
      </main>
    </div>
  )
}

// Dashboard Component
function Dashboard({ stats, risks, findings, frameworks, activity }: { stats: DashboardStats | null, risks: Risk[], findings: Finding[], frameworks: Framework[], activity: any[] }) {
  const highRisks = risks.filter(r => r.inherentScore >= 4)
  const criticalFindings = findings.filter(f => f.severity === 'CRITICAL' || f.severity === 'HIGH')
  const overallCompliance = useMemo(() => frameworks.length ? Math.round(frameworks.reduce((s, f) => s + f.compliancePercentage, 0) / frameworks.length) : 0, [frameworks])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <div className="flex gap-2">
          <a href={`${API_BASE}/export/risks/${ORG_ID}`} className="px-3 py-2 text-sm border rounded-lg hover:bg-slate-50 flex items-center gap-2"><Download className="w-4 h-4"/>Export Risks</a>
          <a href={`${API_BASE}/export/findings/${ORG_ID}`} className="px-3 py-2 text-sm border rounded-lg hover:bg-slate-50 flex items-center gap-2"><Download className="w-4 h-4"/>Export Findings</a>
          <a href={`${API_BASE}/export/compliance/${ORG_ID}`} className="px-3 py-2 text-sm border rounded-lg hover:bg-slate-50 flex items-center gap-2"><Download className="w-4 h-4"/>Export Compliance</a>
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
            {[5,4,3,2,1].map(i => (
              [1,2,3,4,5].map(l => {
                const rs = risks.filter(r => r.inherentScore===i && r.residualScore===l)
                const sc = i*l
                const bg = sc>=15?'bg-red-500':sc>=8?'bg-orange-400':sc>=4?'bg-yellow-400':'bg-green-400'
                return <div key={`${i}-${l}`} className={`${bg} aspect-square rounded flex items-center justify-center text-xs text-white font-medium`}>{rs.length||''}</div>
              })
            ))}
          </div>
          <div className="flex justify-between text-xs text-slate-400 mt-2"><span>Low</span><span>LIKELIHOOD</span><span>High</span></div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Compliance by Framework</h3>
          <div className="space-y-4">
            {frameworks.map(fw => (
              <div key={fw.id}>
                <div className="flex justify-between text-sm mb-1"><span className="font-medium">{fw.name}</span><span className="text-slate-500">{fw.compliancePercentage}%</span></div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className={`h-2 rounded-full ${fw.compliancePercentage>=70?'bg-green-500':fw.compliancePercentage>=40?'bg-yellow-400':'bg-red-500'}`} style={{width:`${fw.compliancePercentage}%`}} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Recent Activity</h3>
          <div className="space-y-3 max-h-72 overflow-y-auto">
            {activity.slice(0,10).map((a, i) => (
              <div key={i} className="flex gap-3 py-2 border-b border-slate-100 last:border-0">
                <div className={`p-2 rounded-lg ${a.type==='risk'?'bg-red-50 text-red-600':a.type==='finding'?'bg-orange-50 text-orange-600':'bg-blue-50 text-blue-600'}`}>
                  {a.type==='risk'?<Target className="w-4 h-4"/>:a.type==='finding'?<AlertTriangle className="w-4 h-4"/>:<FileText className="w-4 h-4"/>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{a.title || a.name}</p>
                  <p className="text-xs text-slate-500">{a.type} {a.action}</p>
                </div>
                <span className="text-xs text-slate-400">{new Date(a.createdAt || Date.now()).toLocaleDateString()}</span>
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

function RisksPage({ risks, onUpdate, orgId }: { risks: Risk[], onUpdate: () => void, orgId: string }) {
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState({ status: '', category: '' })
  const [form, setForm] = useState({ title: '', description: '', inherentScore: 3, residualScore: 3, category: 'operational' })

  const filteredRisks = useMemo(() => {
    return risks.filter(r => {
      const matchesSearch = !search || r.title.toLowerCase().includes(search.toLowerCase())
      const matchesStatus = !filter.status || r.status === filter.status
      const matchesCategory = !filter.category || r.category === filter.category
      return matchesSearch && matchesStatus && matchesCategory
    })
  }, [risks, search, filter])

  async function addRisk() {
    await fetch(`${API_BASE}/risks`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, organizationId: orgId }) })
    setShowForm(false)
    setForm({title:'',description:'',inherentScore:3,residualScore:3,category:'operational'})
    onUpdate()
  }

  async function deleteRisk(id: string) {
    if(confirm('Delete this risk?')) {
      await fetch(`${API_BASE}/risks/${id}`, {method:'DELETE'})
      onUpdate()
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <h2 className="text-2xl font-bold">Risk Register</h2>
        <button onClick={()=>setShowForm(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2"><Plus className="w-4 h-4" /> Add Risk</button>
      </div>
      <div className="flex gap-4 flex-wrap">
        <div className="relative flex-1 min-w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"/>
          <input placeholder="Search risks..." value={search} onChange={e=>setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg"/>
        </div>
        <select value={filter.status} onChange={e=>setFilter({...filter,status:e.target.value})} className="px-4 py-2 border rounded-lg">
          <option value="">All Status</option><option value="OPEN">Open</option><option value="MITIGATING">Mitigating</option><option value="CLOSED">Closed</option>
        </select>
        <select value={filter.category} onChange={e=>setFilter({...filter,category:e.target.value})} className="px-4 py-2 border rounded-lg">
          <option value="">All Categories</option><option value="operational">Operational</option><option value="financial">Financial</option><option value="compliance">Compliance</option><option value="strategic">Strategic</option>
        </select>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg border space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold">New Risk</h3>
            <button onClick={()=>setShowForm(false)}><X className="w-5 h-5"/></button>
          </div>
          <input placeholder="Title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} className="w-full p-2 border rounded"/>
          <textarea placeholder="Description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className="w-full p-2 border rounded"/>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="text-sm text-slate-500">Inherent (1-5)</label><input type="number" min="1" max="5" value={form.inherentScore} onChange={e=>setForm({...form,inherentScore:+e.target.value})} className="w-full p-2 border rounded"/></div>
            <div><label className="text-sm text-slate-500">Residual (1-5)</label><input type="number" min="1" max="5" value={form.residualScore} onChange={e=>setForm({...form,residualScore:+e.target.value})} className="w-full p-2 border rounded"/></div>
            <div><label className="text-sm text-slate-500">Category</label><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="w-full p-2 border rounded"><option value="operational">Operational</option><option value="financial">Financial</option><option value="compliance">Compliance</option><option value="strategic">Strategic</option></select></div>
          </div>
          <div className="flex gap-2"><button onClick={addRisk} className="px-4 py-2 bg-blue-600 text-white rounded">Save</button><button onClick={()=>setShowForm(false)} className="px-4 py-2 border rounded">Cancel</button></div>
        </div>
      )}

      {filteredRisks.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-lg border"><Target className="w-12 h-12 text-slate-300 mx-auto mb-4"/><p className="text-slate-500">No risks found</p><button onClick={()=>setShowForm(true)} className="mt-4 text-blue-600">Add your first risk</button></div>
      ) : (
        <div className="bg-white rounded-lg border overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr><th className="text-left p-4">Risk</th><th className="text-left p-4">Category</th><th className="text-left p-4">Inherent</th><th className="text-left p-4">Residual</th><th className="text-left p-4">Status</th><th></th></tr>
            </thead>
            <tbody>
              {filteredRisks.map(r => (
                <tr key={r.id} className="border-t hover:bg-slate-50">
                  <td className="p-4"><p className="font-medium">{r.title}</p><p className="text-sm text-slate-500">{r.description}</p></td>
                  <td className="p-4 capitalize">{r.category}</td>
                  <td className="p-4"><ScoreBadge s={r.inherentScore}/></td>
                  <td className="p-4"><ScoreBadge s={r.residualScore}/></td>
                  <td className="p-4"><StatusBadge s={r.status}/></td>
                  <td className="p-4"><button onClick={()=>deleteRisk(r.id)} className="text-red-400 text-sm">Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function ScoreBadge({s}:{s:number}){
  const colors = ['bg-green-500','bg-yellow-400','bg-orange-400','bg-red-500','bg-red-700']
  return <span className={`px-2 py-1 rounded text-white text-sm ${colors[s-1]}`}>{s}</span>
}

function StatusBadge({s}:{s:string}){
  const colors: any = {OPEN:'bg-red-100 text-red-700',MITIGATING:'bg-yellow-100 text-yellow-700',CLOSED:'bg-green-100 text-green-700'}
  return <span className={`px-2 py-1 rounded text-xs font-medium ${colors[s]}`}>{s}</span>
}

function CompliancePage({frameworks, orgId, onUpdate}:{frameworks:Framework[], orgId:string, onUpdate:()=>void}){
  const[fw,setFw]=useState(frameworks[0]?.id||'')
  const[sel,setSel]=useState<any>(null)
  const[search,setSearch]=useState('')
  const[cat,setCat]=useState('')
  const[st,setSt]=useState('')
  
  const cur = frameworks.find(f=>f.id===fw)
  
  const filteredControls = useMemo(()=>{
    if(!cur?.controls) return []
    return cur.controls.filter((c:any)=>{
      const x = c.control || c
      const matchesSearch = !search || x.name.toLowerCase().includes(search.toLowerCase()) || x.controlId.toLowerCase().includes(search.toLowerCase())
      const matchesCategory = !cat || x.category === cat
      const matchesStatus = !st || c.status === st
      return matchesSearch && matchesCategory && matchesStatus
    })
  },[cur,search,cat,st])

  const categories = useMemo(()=>{
    if(!cur?.controls) return []
    return Array.from(new Set(cur.controls.map((c:any)=>c.control?.category||c.category)))
  },[cur])

  async function updateStatus(controlId:string, status:string){
    await fetch(`${API_BASE}/organizations/${orgId}/controls/${controlId}`,{
      method:'PUT',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({status})
    })
    onUpdate()
  }

  return(
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Compliance</h2>
      <div className="flex gap-2 flex-wrap">
        {frameworks.map(f=>(<button key={f.id} onClick={()=>setFw(f.id)} className={`px-4 py-2 rounded-lg ${fw===f.id?'bg-blue-600 text-white':'bg-white border'}`}>{f.name}<span className="ml-2 opacity-75">{f.compliancePercentage}%</span></button>))}
      </div>
      <div className="flex gap-4 flex-wrap">
        <div className="relative flex-1 min-w-64"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"/><input placeholder="Search controls..." value={search} onChange={e=>setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg"/></div>
        <select value={cat} onChange={e=>setCat(e.target.value)} className="px-4 py-2 border rounded-lg"><option value="">All Categories</option>{categories.map((c:any)=><option key={c} value={c}>{c}</option>)}</select>
        <select value={st} onChange={e=>setSt(e.target.value)} className="px-4 py-2 border rounded-lg"><option value="">All Status</option><option value="COMPLIANT">Compliant</option><option value="PARTIAL">Partial</option><option value="NON_COMPLIANT">Non-Compliant</option></select>
      </div>

      {cur && (
        <div className="bg-white rounded-lg border">
          <div className="p-4 border-b flex justify-between items-center">
            <div><h3 className="font-semibold">{cur.name}</h3><p className="text-sm text-slate-500">{cur.description}</p></div>
            <div className="flex items-center gap-2"><span className="text-2xl font-bold">{cur.compliancePercentage}%</span><div className="w-24 bg-slate-200 h-3 rounded-full"><div className="bg-green-500 h-3 rounded-full" style={{width:`${cur.compliancePercentage}%`}}/></div></div>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {filteredControls.map((c:any)=>{
              const x = c.control || c
              const statusColor = c.status==='COMPLIANT'?'bg-green-500':c.status==='PARTIAL'?'bg-yellow-400':c.status==='NON_COMPLIANT'?'bg-red-500':'bg-slate-300'
              return(
                <div key={c.controlId} onClick={()=>setSel(c)} className="p-4 border-b hover:bg-slate-50 cursor-pointer">
                  <div className="flex justify-between items-center">
                    <div className="flex gap-3 items-center">
                      <div className={`w-4 h-4 rounded-full ${statusColor}`}/>
                      <div><p className="font-medium">{x.controlId}: {x.name}</p><p className="text-sm text-slate-500">{x.description}</p></div>
                    </div>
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
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-bold text-lg">{(sel.control || sel).controlId}</h3>
              <button onClick={()=>setSel(null)}><X className="w-5 h-5"/></button>
            </div>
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

function FindingsPage({findings, orgId, onUpdate}:{findings:Finding[], orgId:string, onUpdate:()=>void}){
  const[show,setShow]=useState(false)
  const[f,setF]=useState({title:'',description:'',severity:'MEDIUM'})
  
  async function add(){
    await fetch(`${API_BASE}/findings`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...f,organizationId:orgId})})
    setShow(false)
    setF({title:'',description:'',severity:'MEDIUM'})
    onUpdate()
  }
  
  const cols = ['OPEN','IN_PROGRESS','RESOLVED','ACCEPTED']
  
  return(
    <div className="space-y-6">
      <div className="flex justify-between"><h2 className="text-2xl font-bold">Findings</h2><button onClick={()=>setShow(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2"><Plus className="w-4 h-4"/> Add Finding</button></div>
      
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
              {findings.filter(x=>x.status===s).map(x=>(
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

function PoliciesPage({policies, orgId, onUpdate}:{policies:Policy[], orgId:string, onUpdate:()=>void}){
  const[show,setShow]=useState(false)
  const[f,setF]=useState({title:'',content:''})
  
  async function add(){
    await fetch(`${API_BASE}/policies`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...f,organizationId:orgId,status:'ACTIVE'})})
    setShow(false)
    setF({title:'',content:''})
    onUpdate()
  }
  
  async function ack(pid:string){
    await fetch(`${API_BASE}/policies/${pid}/acknowledge`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({userEmail:'demo@company.com'})})
    onUpdate()
  }
  
  return(
    <div className="space-y-6">
      <div className="flex justify-between"><h2 className="text-2xl font-bold">Policies</h2><button onClick={()=>setShow(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2"><Plus className="w-4 h-4"/> Create Policy</button></div>
      
      {show && (
        <div className="bg-white p-6 rounded-lg border space-y-4">
          <div className="flex justify-between items-center"><h3 className="font-semibold">New Policy</h3><button onClick={()=>setShow(false)}><X className="w-5 h-5"/></button></div>
          <input placeholder="Title" value={f.title} onChange={e=>setF({...f,title:e.target.value})} className="w-full p-2 border rounded"/>
          <textarea placeholder="Content" value={f.content} onChange={e=>setF({...f,content:e.target.value})} className="w-full p-2 border rounded h-32"/>
          <div className="flex gap-2"><button onClick={add} className="px-4 py-2 bg-blue-600 text-white rounded">Save</button><button onClick={()=>setShow(false)} className="px-4 py-2 border rounded">Cancel</button></div>
        </div>
      )}
      
      <div className="space-y-4">
        {policies.map(p=>(
          <div key={p.id} className="bg-white rounded-lg border p-6">
            <div className="flex justify-between mb-2"><h3 className="font-semibold text-lg">{p.title}</h3><StatusBadge s={p.status}/></div>
            <p className="text-slate-600 mb-4">{p.content}</p>
            <div className="flex justify-between"><span className="text-sm text-slate-500">{p.acknowledgments.length} acknowledgments</span><button onClick={()=>ack(p.id)} className="px-3 py-1 text-sm border rounded hover:bg-slate-50">Acknowledge</button></div>
          </div>
        ))}
      </div>
    </div>
  )
}

function SettingsPage() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Settings</h2>
      <div className="bg-white rounded-lg border p-6">
        <h3 className="font-semibold mb-4">Organization</h3>
        <p className="text-slate-500 mb-4">Organization settings will be available in a future update.</p>
        <div className="border-t pt-4 mt-4">
          <h3 className="font-semibold mb-4">AI Features (Coming Soon)</h3>
          <p className="text-slate-500">AI-powered policy assistance, gap analysis, and control recommendations will be available in v2.</p>
        </div>
      </div>
    </div>
  )
}

export default App
