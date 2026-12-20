export const key = "civic-reports:v1"
export const categories = ["Roads", "Lighting", "Waste", "Water", "Parks", "Other"]
export const published = ["Open","In progress","Resolved"]
export const transitions = {
  "Pending review": ["Open","Rejected"],
  Open: ["In progress","Rejected"],
  "In progress": ["Resolved","Open","Rejected"],
  Resolved: ["Open","Rejected"],
  Rejected: ["Pending review"]
}
export const last = r => r.history.at(-1)
export const unread = r => r.follow && r.read < r.history.length
export const stamp = t => new Date(t).toLocaleString("en",{dateStyle:"medium",timeStyle:"short"})

export function examples(){
  const now = Date.now()
  return [
    ["Streetlights out near the library","Willow Avenue",1,"Three lamps have been dark since Monday.","An electrician is checking the cable."],
    ["Pothole beside the bus stop","Market Street, stop 12",0,"A deep pothole blocks the bike lane."],
    ["Overflowing recycling bins","East Park, south gate",2,"The recycling bins are full.","A collection has been scheduled.","The bins were emptied this morning."],
    ["Leaking water pipe","Riverside Road",3,"Water is pooling on the pavement by the bakery."],
    ["Broken swing seat","Maple Playground",4,"One swing is missing a chain.","A replacement seat has been ordered."]
  ].map(([title,location,c,description,work,done],i)=>{
    const time = now-(i+1)*86400000
    const history = [{status:"Pending review",time,note:"Submitted for review."},
      {status:"Open",time:time+3600000,note:"Approved for the community list."}]
    if(work) history.push({status:"In progress",time:time+7200000,note:work})
    if(done) history.push({status:"Resolved",time:time+10800000,note:done})
    return {id:105-i,title,location,description,category:categories[c],history}
  })
}

export async function preparePhoto(file){
  if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>8388608) throw Error()
  const image = await createImageBitmap(file)
  try {
    const canvas = document.createElement("canvas")
    const scale = Math.min(1,1024/Math.max(image.width,image.height))
    canvas.width = Math.max(1,Math.round(image.width*scale))
    canvas.height = Math.max(1,Math.round(image.height*scale))
    const ctx = canvas.getContext("2d")
    ctx.fillStyle="#fff"
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.drawImage(image,0,0,canvas.width,canvas.height)
    return canvas.toDataURL("image/jpeg",0.74)
  } finally { image.close() }
}
