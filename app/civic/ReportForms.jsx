import {useState} from "react"
import Image from "next/image"
import {Button} from "./ui/button"
import {Label} from "./ui/label"
import {Input} from "./ui/input"
import {Textarea} from "./ui/textarea"
import {Alert} from "./ui/alert"
import {DialogTitle,DialogDescription} from "./ui/dialog"
import {Select,SelectTrigger,SelectContent,SelectItem,SelectValue} from "./ui/select"
import {categories,preparePhoto,transitions,last} from "./reports"

export function Choice({id,label,value,options,onChange}){
  return <div className="min-w-0">
    <Label htmlFor={id}>{label}</Label>
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id}><SelectValue/></SelectTrigger>
      <SelectContent>{options.map(o=><SelectItem value={o} key={o}>{o}</SelectItem>)}</SelectContent>
    </Select>
  </div>
}

export function Photo({src,alt,small=false}){
  return <Image unoptimized src={src} alt={alt} width={800} height={600}
    className={small?"thumb object-cover":"w-full max-h-72 bg-muted object-contain rounded-xl"}/>
}

export function ReportForm({submit}){
  const [category,choose] = useState(categories[0])
  const [photo,setPhoto] = useState("")
  const [busy,setBusy] = useState(false)
  const [error,fail] = useState("")
  async function selectPhoto(event){
    const file = event.target.files?.[0]
    if(!file) return
    event.target.value=""
    setBusy(true)
    setPhoto("")
    fail("")
    try {setPhoto(await preparePhoto(file))}
    catch {fail("Choose a readable JPEG, PNG or WebP up to 8 MB.")}
    finally {setBusy(false)}
  }
  function send(e){
    e.preventDefault()
    if(busy) return
    const fields = new FormData(e.currentTarget)
    const [title,location,description] = ["title","location","description"].map(k=>fields.get(k).trim())
    if(!title||!location||!description) return fail("Enter a title, location and description.")
    if(!submit({title,location,category,description,photo})) fail("Unable to save. Check browser storage or try a smaller photo.")
  }
  return <>
    <DialogTitle>Report an issue</DialogTitle>
    <DialogDescription>Reports go to review first. Leave out personal details and identifiable faces.</DialogDescription>
    <form className="grid gap-4 mt-5" onSubmit={send} noValidate>
      <div><Label htmlFor="title">Issue title</Label><Input required name="title" id="title" maxLength={85} placeholder="Broken streetlight"/></div>
      <Choice id="report-category" label="Category" value={category} onChange={choose} options={categories}/>
      <div><Label htmlFor="location">Location</Label><Input required name="location" id="location" maxLength={100} placeholder="Street or landmark"/></div>
      <div><Label htmlFor="description">Description</Label><Textarea required name="description" id="description" maxLength={800} placeholder="Describe the problem"/></div>
      <div><Label htmlFor="photo">Photo (optional)</Label>
        <Input id="photo" type="file" aria-describedby="formats" className="h-auto py-3 text-sm file:mr-3 file:text-primary file:font-bold"
          disabled={busy} accept="image/jpeg,image/png,image/webp" onChange={selectPhoto}/>
        <small id="formats">JPEG, PNG or WebP · Up to 8 MB</small>
      </div>
      {busy && <p role="status">Preparing photo…</p>}
      {photo && <div><Photo src={photo} alt="Selected photo preview"/><Button type="button" variant="ghost" onClick={()=>setPhoto("")}>Remove photo</Button></div>}
      {error && <Alert>{error}</Alert>}
      <Button disabled={busy} type="submit">Submit for review</Button>
    </form>
  </>
}

export function Review({report,update}){
  const current = last(report).status
  const options = transitions[current]
  const [next,setNext] = useState(options[0])
  const [note,setNote] = useState("")
  const reject = next==="Rejected"
  function send(event){
    event.preventDefault()
    if(reject&&!note.trim()) return
    update(next,note.trim() || (current==="Pending review"?"Approved for the community list.":"Status changed to "+next+"."))
  }
  return <form onSubmit={send} className="mt-5 grid gap-3 rounded-2xl bg-muted p-4">
    <h3 className="font-black">Moderation</h3>
    <Choice id="next" label="Next status" options={options} value={next} onChange={setNext}/>
    <div><Label htmlFor="note">{reject?"Rejection reason (required)":"Update note (optional)"}</Label>
      <Textarea id="note" required={reject} maxLength={400} value={note} onChange={e=>setNote(e.target.value)}/>
    </div>
    <Button type="submit" disabled={reject&&!note.trim()}>{reject?"Reject report":current==="Pending review"?"Approve and publish":"Move to "+next}</Button>
  </form>
}
