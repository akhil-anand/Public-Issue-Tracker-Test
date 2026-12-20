import {cn} from "../lib/utils"
export function Textarea({className,...props}){
  return <textarea className={cn("block min-h-24 w-full rounded-xl border border-border bg-white p-3 text-base",className)} {...props}/>
}
