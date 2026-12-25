import {readFileSync} from "node:fs"
const [goal,file]=process.argv.slice(2)
const labels={sales:/\b(contact sales|talk to sales|request a quote|get a quote)\b/i,booking:/\b(book|schedule|request) (a |an )?(demo|meeting|call|appointment)\b/i,support:/\b(contact support|customer support|help center)\b/i,contact:/\b(contact us|get in touch|general inquiries)\b/i}
if(!Object.hasOwn(labels,goal)||!file) throw Error("Use node check.mjs sales example.json")
function site(s){
 if(typeof s!=="string"||!/^https:\/\//i.test(s)||/[\s\\]/.test(s)) throw Error()
 const u=new URL(s)
 if(u.username||u.password||u.port||u.search||u.hash)throw Error()
 return u.hostname.replace(/^www\./,"")
}
function check(row,index){
 const result=(decision,reason)=>({index,decision,reason})
 try{
  const domain=site(row.inputUrl)
  if(site(row.source)!==domain)return result("reject","Different source host")
  if(["email","phone"].includes(row.routeType))return result("review","Check channel and ownership manually")
  if(site(row.route)!==domain)return result("reject","Different destination host")
  if(typeof row.evidence!=="string"||!row.evidence.trim())return result("review","No label")
  if(/abuse|careers|complaint|fraud|security|unsubscribe|jobs|report a problem/i.test(decodeURIComponent(row.route)+" "+row.evidence))return result("reject","Unrelated purpose")
  if(row.goal!==goal||row.match!=="exact"||row.routeType!==goal||!labels[goal].test(row.evidence))return result("review","Alternative or unclear purpose")
  return result("candidate","Matching site, purpose and label")
 }catch{return result("reject","Invalid URL or row")}
}
const rows=JSON.parse(readFileSync(file,"utf8"))
if(!Array.isArray(rows))throw Error("Expected an array")
console.log(JSON.stringify(rows.map(check),null,2))
