"use client"

import {useEffect,useState} from "react"
import {Bell,BellRing,MapPin,Plus,Search,Construction,Lightbulb,Trash2,Droplets,Trees,Flag} from "lucide-react"
import {toast} from "sonner"
import {Toaster} from "./ui/sonner"
import {Dialog,DialogContent,DialogTitle,DialogDescription} from "./ui/dialog"
import {Button} from "./ui/button"
import {Badge} from "./ui/badge"
import {Card} from "./ui/card"
import {Input} from "./ui/input"
import {Label} from "./ui/label"
import {Alert} from "./ui/alert"
import {Empty,EmptyTitle} from "./ui/empty"
import {Skeleton} from "./ui/skeleton"
import District from "./District"
import {ClipboardList, MapPinned, ShieldCheck} from "lucide-react"
import {ReportForm,Review,Choice,Photo} from "./ReportForms"
import {key,examples,categories,last,transitions,published,unread,stamp} from "./reports"
import "./tracker.css"

const tabs = ["Community","My reports","Following","Moderation"]
const tabIcons = [MapPinned, ClipboardList, Bell, ShieldCheck]
const icons = [Construction,Lightbulb,Trash2,Droplets,Trees,Flag]
const all = "All statuses"
const any = "All categories"

function Status({report}){
  const state = last(report).status
  return <Badge className="status" data-status={state}>{state}</Badge>
}

export default function Tracker(){
  const [reports,setReports] = useState(null)
  const [tab,setTab] = useState(0)
  const [query,search] = useState("")
  const [category,choose] = useState(any)
  const [status,filter] = useState(all)
  const [dialog,show] = useState(null)
  const [error,fail] = useState("")
  useEffect(()=>{
    function load(){
      try {
        const saved = localStorage.getItem(key)
        const records = saved?JSON.parse(saved):examples()
        if(!Array.isArray(records)||records.some(r=>!r?.history?.length||!Object.hasOwn(transitions,last(r).status))) throw Error()
        setReports(records)
        if(!saved) localStorage.setItem(key,JSON.stringify(records))
      } catch {
        fail("Browser storage is unavailable. Changes may only last for this session.")
        setReports(old=>old||examples())
      }
    }
    const init = setTimeout(load,0)
    function sync(event){if(event.key===key) load()}
    window.addEventListener("storage",sync)
    return ()=>{clearTimeout(init);window.removeEventListener("storage",sync)}
  },[])

  if(!reports) return <main role="status" className="wrap py-10">
    <span className="sr-only">Loading reports…</span>
    <Skeleton className="mb-6 h-56 rounded-3xl bg-pink-100"/>
    {[1,2,3].map(i=><Skeleton key={i} className="mb-3 h-24 rounded-2xl bg-green-100"/>)}
  </main>
  const active = reports.find(r=>r.id===dialog)
  const pending = reports.filter(r=>last(r).status==="Pending review").length
  const updates = reports.filter(unread).length
  const filtered = query || category!==any || status!==all
  const shown = reports.filter(r=>
    [published.includes(last(r).status),r.mine,r.follow,true][tab] &&
    (category===any||r.category===category) &&
    (status===all||last(r).status===status) &&
    [r.title,r.location,r.description,"#"+r.id].join(" ").toLowerCase().includes(query.trim().toLowerCase())
  ).sort((a,b)=>{
    const priority = Number(last(b).status==="Pending review")-Number(last(a).status==="Pending review")
    return (tab===3 && priority) || last(b).time-last(a).time
  })
  function save(next){
    try {
      localStorage.setItem(key,JSON.stringify(next))
      fail("")
    } catch(e){
      if(e.name==="QuotaExceededError"){
        toast.error("Storage full. Try a smaller photo.")
        return false
      }
      fail("Storage unavailable. Changes will only last for this session.")
    }
    setReports(next)
    return true
  }
  const change = (r,patch)=>save(reports.map(item=>item.id===r.id?{...r,...patch}:item))
  function navigate(index){setTab(index);search("");choose(any);filter(all)}
  function submit(fields){
    const id = reports.reduce((n,r)=>Math.max(n,r.id),100)+1
    const history = [{status:"Pending review",time:Date.now(),note:"Submitted for review."}]
    if(!save([{...fields,id,mine:true,follow:true,read:1,history},...reports])) return false
    show(null)
    navigate(1)
    toast.success("Report #"+id+" submitted. You’re following it.")
    return true
  }
  function update(next,note){
    if(!transitions[last(active).status].includes(next)) return
    const history = [...active.history,{status:next,time:Date.now(),note}]
    if(change(active,{history})){
      show(null)
      toast.success("Report #"+active.id+" moved to "+next+".")
    }
  }
  function open(r){
    if(unread(r)&&tab!==3) change(r,{read:r.history.length})
    show(r.id)
  }
  function follow(r){
    if(change(r,{follow:!r.follow,read:r.history.length}))
      toast.success(r.follow?"Report unfollowed":"See updates in Following.")
  }

  return <>
    <Toaster position="top-center" richColors/>
    <header className="border-b border-border bg-white">
      <div className="wrap flex flex-wrap items-center justify-between">
        <div className="flex items-center gap-2 py-4 text-xl font-black tracking-tight"><span className="rounded-xl bg-primary p-2 text-white"><MapPin/></span>Public Issue Tracker</div>
        <nav aria-label="Report views">
          {tabs.map((title,i)=>{
            const count = i===2?updates:i===3?pending:0
            const Icon = tabIcons[i]
            return <Button variant="ghost" key={title} onClick={()=>navigate(i)} aria-current={tab===i?"page":undefined}>
              <Icon aria-hidden="true" className="max-md:hidden"/>{title}{count>0 && <Badge key={count}>{count}<span className="sr-only">{i===2?" unread":" pending"}</span></Badge>}
            </Button>
          })}
        </nav>
      </div>
    </header>
    <main className="wrap pb-16">
      <Card className="hero">
        <h1 key={tab}>{tab===0?"Neighborhood issues":tabs[tab]}</h1>
        <p>{["Report a problem and follow repairs in your area.","Track your reports and review decisions.",updates?updates+" reports with new updates.":"Follow a report to see its updates here.",pending+" awaiting review. Open a report to change its status."][tab]}</p>
        <Button onClick={()=>show("new")}><Plus/>Report an issue</Button>
        <District/>
      </Card>
      <p className="mb-5 text-sm text-[#526653]"><strong>Local demo</strong> · Reports and photos stay in this browser. Anyone here can moderate. Nothing is sent to authorities.</p>
      {error && <Alert className="mb-4">{error}</Alert>}
      <section aria-label="Filter reports" className="grid grid-cols-2 gap-3 md:grid-cols-[2fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <Label htmlFor="query">Search reports</Label>
          <div className="relative">
            <Search className="absolute left-3 top-3.5 size-5"/>
            <Input id="query" type="search" value={query} className="pl-10" onChange={e=>search(e.target.value)} placeholder="Issue, location or report number"/>
          </div>
        </div>
        <Choice id="category" label="Category" options={[any,...categories]} value={category} onChange={choose}/>
        <Choice id="status" label="Status" options={[all,...(tab===0?published:Object.keys(transitions))]} value={status} onChange={filter}/>
      </section>
      <div className="my-3 flex min-h-11 items-center justify-between">
        <h2 className="font-black" aria-live="polite">{shown.length} {shown.length===1?"report":"reports"} · {tabs[tab]}</h2>
        {filtered && <Button variant="ghost" onClick={()=>navigate(tab)}>Clear filters</Button>}
      </div>
      <ul key={tab} className="report-list grid gap-3">
        {shown.map((r,index)=>{
          const Icon = icons[categories.indexOf(r.category)]||Flag
          return <li key={r.id} style={{"--delay":Math.min(index,5)*45+"ms"}}><Card className="report">
            <Button className="details" variant="ghost" onClick={()=>open(r)}>
              {r.photo?<Photo src={r.photo} alt="" small/>:<span className="thumb" data-type={r.category}><Icon/></span>}
              <span className="min-w-0">
                <span className="meta">#{r.id} · {r.category}{!r.mine && " · Sample"}</span>
                <strong className="block text-lg leading-snug">{r.title}</strong>
                <span className="meta flex items-center gap-1"><MapPin/>{r.location}</span>
              </span>
              <span className="state"><Status report={r}/><span className="meta">{unread(r)?"New update":stamp(last(r).time)}</span></span>
            </Button>
            <Button variant="outline" size="icon" className="follow" onClick={()=>follow(r)} aria-pressed={!!r.follow} aria-label={"Follow "+r.title}>
              {r.follow?<BellRing/>:<Bell/>}
            </Button>
          </Card></li>
        })}
      </ul>
      {!shown.length && <Empty className="bg-white">
        <EmptyTitle>{filtered?"No matching reports":tab===2?"Use the bell to follow a report":"No reports yet"}</EmptyTitle>
        <Button onClick={()=>filtered?navigate(tab):tab===2?navigate(0):show("new")}>{filtered?"Clear filters":tab===2?"Browse reports":"Report an issue"}</Button>
      </Empty>}
    </main>
    <Dialog open={dialog==="new"||!!active} onOpenChange={open=>{if(!open)show(null)}}>
      {dialog==="new" && <DialogContent><ReportForm submit={submit}/></DialogContent>}
      {active && <DialogContent>
        <DialogTitle>{active.title}</DialogTitle>
        <DialogDescription>#{active.id} · {active.category} · {active.location}</DialogDescription>
        <div className="my-4 flex items-center justify-between gap-2">
          <Status report={active}/>
          <Button variant="outline" onClick={()=>follow(active)} aria-pressed={!!active.follow}><Bell/>{active.follow?"Following":"Follow"}</Button>
        </div>
        <p className="mb-4 whitespace-pre-wrap">{active.description}</p>
        {active.photo && <Photo src={active.photo} alt={"Issue at "+active.location}/>}
        {tab===3 && <Review key={active.history.length} report={active} update={update}/>}
        <h3 className="my-4 font-black">Status history</h3>
        <ol className="timeline">{[...active.history].reverse().map((event,i)=><li key={i}>
          <strong>{event.status}</strong><div className="meta">{stamp(event.time)}</div>
          <p className="mt-1 whitespace-pre-wrap text-sm">{event.note}</p>
        </li>)}</ol>
      </DialogContent>}
    </Dialog>
  </>
}
