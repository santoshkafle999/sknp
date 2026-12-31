// Cloudflare Worker: ward-profile-api
// D1 binding: DB -> devdaha8-ward-profile
// Google Identity Services ID tokens are verified server-side; only the configured admin email may mutate data.
const GOOGLE_CLIENT_ID="695149436125-674q5q987ha3ml83udn1qbc6jpal56dn.apps.googleusercontent.com";
const ADMIN_EMAIL="santoshkafle9@gmail.com";
const C={"Access-Control-Allow-Origin":"https://www.santoshkafle.com.np","Access-Control-Allow-Methods":"GET,POST,PUT,DELETE,OPTIONS","Access-Control-Allow-Headers":"Content-Type, Authorization","Vary":"Origin"};
const out=(x,s=200)=>new Response(JSON.stringify(x),{status:s,headers:{...C,"Content-Type":"application/json","Cache-Control":"no-store"}});
const b64=s=>{s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return Uint8Array.from(atob(s),c=>c.charCodeAt(0));};
let googleKeys=null,googleKeysExpiry=0;
async function admin(req){
 try{
  const token=(req.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
  if(!token)return false;
  const parts=token.split(".");if(parts.length!==3)return false;
  const [h,p,s]=parts;
  const H=JSON.parse(new TextDecoder().decode(b64(h)));
  const P=JSON.parse(new TextDecoder().decode(b64(p)));
  const now=Math.floor(Date.now()/1000);
  if(H.alg!=="RS256"||!H.kid||P.iss!=="https://accounts.google.com"&&P.iss!=="accounts.google.com"||P.aud!==GOOGLE_CLIENT_ID||P.email!==ADMIN_EMAIL||P.email_verified!==true||!P.sub||!P.exp||P.exp<=now||P.iat>now+60||P.iat<now-3600)return false;
  if(!googleKeys||Date.now()>googleKeysExpiry){
   const res=await fetch("https://www.googleapis.com/oauth2/v3/certs");
   if(!res.ok)return false;
   googleKeys=await res.json();
   const cc=res.headers.get("cache-control")||"";
   const age=Number((cc.match(/max-age=(\d+)/)||[])[1]||3600);
   googleKeysExpiry=Date.now()+Math.min(age,21600)*1000;
  }
  const jwk=googleKeys.keys?.find(k=>k.kid===H.kid&&k.kty==="RSA");
  if(!jwk)return false;
  const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
  return await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,b64(s),new TextEncoder().encode(h+"."+p));
 }catch{return false;}
}
export default {async fetch(req,e){
 const u=new URL(req.url);
 if(req.headers.get("Origin")&&req.headers.get("Origin")!=="https://www.santoshkafle.com.np")return new Response("Forbidden",{status:403});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:C});
 try{
  if(u.pathname==="/api/health"&&req.method==="GET")return out({ok:true,service:"devdaha8-ward-profile-api",auth:"google"});
  if(u.pathname==="/api/categories"&&req.method==="GET"){const r=await e.DB.prepare("SELECT id,slug,name_ne,name_en,icon,description,sort_order FROM categories WHERE is_active=1 ORDER BY sort_order,id").all();return out({categories:r.results});}
  if(u.pathname==="/api/toles"&&req.method==="GET"){const r=await e.DB.prepare("SELECT id,name,description FROM toles ORDER BY name").all();return out({toles:r.results});}
  if(u.pathname==="/api/records"&&req.method==="GET"){let q="SELECT r.id,r.title,r.description,r.address,r.latitude,r.longitude,r.contact,r.source,r.reference_year,r.status,c.slug category_slug,c.name_ne category_name,t.name tole_name FROM records r JOIN categories c ON c.id=r.category_id LEFT JOIN toles t ON t.id=r.tole_id WHERE r.status='verified'";const a=[];if(u.searchParams.has("category")){q+=" AND c.slug=?";a.push(u.searchParams.get("category"));}if(u.searchParams.has("tole")){q+=" AND t.id=?";a.push(Number(u.searchParams.get("tole")));}q+=" ORDER BY c.sort_order,r.title";const r=await e.DB.prepare(q).bind(...a).all();return out({records:r.results});}
  if(u.pathname==="/api/summary"&&req.method==="GET"){const r=await e.DB.prepare("SELECT c.slug,c.name_ne,c.icon,COUNT(r.id) count FROM categories c LEFT JOIN records r ON r.category_id=c.id AND r.status='verified' WHERE c.is_active=1 GROUP BY c.id ORDER BY c.sort_order").all();const t=await e.DB.prepare("SELECT COUNT(*) count FROM toles").first();return out({categories:r.results,totalRecords:r.results.reduce((n,x)=>n+x.count,0),toleCount:t.count});}
  if(u.pathname==="/api/admin/records"&&req.method==="GET"){if(!await admin(req))return out({error:"Administrator authentication required"},401);const r=await e.DB.prepare("SELECT r.id,r.title,r.description,r.address,r.contact,r.source,r.reference_year,r.status,r.category_id,r.tole_id,c.name_ne category_name,t.name tole_name FROM records r JOIN categories c ON c.id=r.category_id LEFT JOIN toles t ON t.id=r.tole_id ORDER BY r.id DESC LIMIT 500").all();return out({records:r.results});}
  if(["POST","PUT","DELETE"].includes(req.method)){if(!await admin(req))return out({error:"Administrator authentication required"},401);
   if(req.method==="POST"&&u.pathname==="/api/toles"){const b=await req.json();if(!b.name||b.name.length>120)return out({error:"Valid tole name required"},400);const r=await e.DB.prepare("INSERT INTO toles(name,description) VALUES(?,?)").bind(b.name,b.description||null).run();return out({ok:true,id:r.meta.last_row_id},201);}
   if(req.method==="POST"&&u.pathname==="/api/categories"){const b=await req.json();if(!b.slug||!b.name_ne||!/^[a-z0-9-]+$/.test(b.slug))return out({error:"Valid slug and Nepali category name required"},400);const r=await e.DB.prepare("INSERT INTO categories(slug,name_ne,name_en,icon,description,sort_order) VALUES(?,?,?,?,?,?)").bind(b.slug,b.name_ne,b.name_en||null,b.icon||"📌",b.description||null,Number(b.sort_order||50)).run();return out({ok:true,id:r.meta.last_row_id},201);}
   if(req.method==="POST"&&u.pathname==="/api/records"){const b=await req.json();if(!b.category_id||!b.title||b.title.length>250)return out({error:"Valid category and title required"},400);const r=await e.DB.prepare("INSERT INTO records(category_id,tole_id,title,description,address,latitude,longitude,contact,source,reference_year,status,metadata_json) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)").bind(Number(b.category_id),b.tole_id?Number(b.tole_id):null,b.title,b.description||null,b.address||null,b.latitude??null,b.longitude??null,b.contact||null,b.source||null,b.reference_year||null,b.status==="verified"?"verified":"unverified",JSON.stringify(b.metadata||{})).run();return out({ok:true,id:r.meta.last_row_id},201);}
   const id=Number(u.pathname.split("/").pop());
   if(req.method==="DELETE"&&u.pathname.startsWith("/api/records/")&&Number.isSafeInteger(id)&&id>0){await e.DB.prepare("DELETE FROM records WHERE id=?").bind(id).run();return out({ok:true});}
  }
  return out({error:"Not found"},404);
 }catch(err){return out({error:"Server error"},500);}
}};
