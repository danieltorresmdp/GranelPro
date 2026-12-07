// @ts-nocheck
import { useState, useCallback, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL  = "https://mmjadwmtfpfvvedybvmn.supabase.co";
const SUPABASE_KEY  = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1tamFkd210ZnBmdnZlZHlidm1uIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3MTc4MzMsImV4cCI6MjA4ODI5MzgzM30.uvZtH9YxQDXlyz_eb8TZVitiYE55Q0nFOPX5Iul0teo";
const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

const POINT_VALUE  = 1.00;
const POINTS_DENOM = 500;
const MAX_DISC_PCT = 0.30;
const PAY_OPTS     = ["efectivo","debito","credito","QR"];
const CATEGORIES   = ["Perro","Gato","Accesorios","Granja","Golosinas"];
const todayStr     = () => { const ar=new Date(Date.now()-3*60*60*1000); return ar.toISOString().split("T")[0]; };
const nowAR        = () => new Date(Date.now()-3*60*60*1000);
const currentYmAR  = () => nowAR().toISOString().slice(0,7);

const CAT_STYLE = {
  "Perro":      ["#060f1a","#4488ff22","#5599ff","🐶"],
  "Gato":       ["#0a080f","#cc44ff22","#dd66ff","🐱"],
  "Accesorios": ["#080f0a","#44dd8822","#55ee99","🛍️"],
  "Granja":     ["#0a0900","#aacc0022","#ccee44","🌾"],
  "Golosinas":  ["#0a0508","#ff44aa22","#ff88cc","🍬"],
};
const PAY_STYLE = {
  "efectivo":["#031508","#00994422","#00bb55"],
  "tarjeta": ["#030d1a","#2266ee22","#3388ff"],
  "debito":  ["#030d1a","#2266ee22","#3388ff"],
  "credito": ["#0a030d","#882266ee","#cc44ff"],
  "QR":      ["#0a0a03","#aacc0022","#ccee00"],
  "admin":   ["#12040e","#dd44aa22","#ff66cc"],
  "vendedor":["#031212","#00bbbb22","#00dddd"],
  "granel":  ["#031508","#00cc6622","#00ee77"],
  "bulto":   ["#030a18","#2288ff22","#44aaff"],
  "unidad":  ["#0a0808","#ff882222","#ff9944"],
};

const fmtW = (kg) => {
  if(kg===0) return "0 g";
  if(Math.abs(kg)<1) return `${Math.round(kg*1000)} g`;
  if(Math.abs(kg)<10) return `${parseFloat(kg.toFixed(3))} kg`;
  return `${parseFloat(kg.toFixed(2))} kg`;
};

const fmtM = (n) => {
  if(n===undefined||n===null||isNaN(n)) return "$0,00";
  return "$"+Number(n).toLocaleString("es-AR",{minimumFractionDigits:2,maximumFractionDigits:2});
};

const IP = {
  db:"M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  cart:"M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0",
  hist:"M12 8v4l3 3M12 2a10 10 0 100 20A10 10 0 0012 2z",
  box:"M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z",
  users:"M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 7a4 4 0 100 8 4 4 0 000-8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75",
  cash:"M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6",
  star:"M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  out:"M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9",
  plus:"M12 5v14M5 12h14",
  edit:"M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z",
  del:"M3 6h18M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2",
  ok:"M20 6L9 17l-5-5",
  x:"M18 6L6 18M6 6l12 12",
  eye:"M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 100 6 3 3 0 000-6z",
  srch:"M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.35-4.35",
  gift:"M20 12v10H4V12M22 7H2v5h20V7zM12 22V7M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z",
  shld:"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  usr:"M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 3a4 4 0 100 8 4 4 0 000-8z",
  warn:"M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01",
  trend:"M23 6L13.5 15.5 8.5 10.5 1 18M17 6h6v6",
  key:"M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4",
  prt:"M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6v-8z",
  pfil:"M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 3a4 4 0 100 8 4 4 0 000-8zM17 11l2 2 4-4",
  spin:"M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83",
  stk:"M3 3h18v4H3zM3 10h18v4H3zM3 17h18v4H3z",
  loc:"M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z",
  rpt:"M18 20V10M12 20V4M6 20v-6",
  chev:"M6 9l6 6 6-6",
};

const Ic = ({n,s=16,c="currentColor"}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    {(IP[n]||"").split("M").slice(1).map((d,i)=><path key={i} d={"M"+d}/>)}
  </svg>
);

const Lbl = ({t}) => <div style={{fontSize:9,fontWeight:700,letterSpacing:2,textTransform:"uppercase",color:"#ffffff",marginBottom:5}}>{t}</div>;
const Inp = ({sx,...p}) => (
  <input {...p} style={{background:"#060f1a",border:"1px solid #192a38",color:"#ffffff",padding:"9px 12px",borderRadius:6,fontFamily:"inherit",fontSize:13,outline:"none",width:"100%",boxSizing:"border-box",transition:"border .15s",...sx}}
    onFocus={(e)=>e.target.style.borderColor="#00d4ff"} onBlur={(e)=>e.target.style.borderColor="#192a38"}/>
);
const Sel = ({sx,children,...p}) => (
  <select {...p} style={{background:"#060f1a",border:"1px solid #192a38",color:"#ffffff",padding:"9px 12px",borderRadius:6,fontFamily:"inherit",fontSize:13,outline:"none",width:"100%",boxSizing:"border-box",...sx}}>
    {children}
  </select>
);
const Chip = ({t}) => {
  const s=PAY_STYLE[t]||CAT_STYLE[t]||["#111","#44444422","#777"];
  const[bg,bd,tx]=s;
  return <span style={{display:"inline-flex",alignItems:"center",gap:4,padding:"2px 9px",borderRadius:20,fontSize:9,fontWeight:700,letterSpacing:.8,background:bg,border:`1px solid ${bd}`,color:tx,textTransform:"uppercase",whiteSpace:"nowrap"}}>{t}</span>;
};
const Modal = ({close,children,w=520}) => (
  <div onClick={(e)=>e.target===e.currentTarget&&close()} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.85)",backdropFilter:"blur(10px)",zIndex:4000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
    <div style={{background:"#060f1a",border:"1px solid #192a38",borderRadius:14,width:"100%",maxWidth:w,maxHeight:"92vh",overflowY:"auto",boxShadow:"0 50px 120px rgba(0,0,0,.9)"}}>
      {children}
    </div>
  </div>
);
const Card = ({children,sx,className}) => <div className={className} style={{background:"#0b1825",border:"1px solid #192a38",borderRadius:10,...sx}}>{children}</div>;
const Btn = ({v="g",children,sx,...p}) => {
  const vs={
    g:{bg:"#008833",fg:"#011208",hv:"#00aa44"},
    b:{bg:"#082244",fg:"#3388ff",hv:"#0c2a54",bd:"1px solid #143a7a"},
    gh:{bg:"transparent",fg:"#3d5060",hv:"#0b1825",bd:"1px solid #192a38"},
    r:{bg:"#180505",fg:"#ff5555",hv:"#200808",bd:"1px solid #300a0a"},
    or:{bg:"#140800",fg:"#ff9900",hv:"#1c1000",bd:"1px solid #301800"},
    cy:{bg:"#011518",fg:"#00d4ff",hv:"#021c20",bd:"1px solid #003a44"},
    pu:{bg:"#0d0518",fg:"#cc44ff",hv:"#140a22",bd:"1px solid #551166"},
    pu:{bg:"#0e040f",fg:"#cc44ff",hv:"#14061a",bd:"1px solid #2a0a30"},
  }[v]||{};
  return <button {...p} style={{display:"inline-flex",alignItems:"center",gap:6,padding:"9px 16px",borderRadius:7,cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:700,letterSpacing:.8,textTransform:"uppercase",border:vs.bd||"none",background:vs.bg,color:vs.fg,transition:"all .15s",...sx}}
    onMouseEnter={(e)=>{e.currentTarget.style.background=vs.hv;e.currentTarget.style.transform="translateY(-1px)"}}
    onMouseLeave={(e)=>{e.currentTarget.style.background=vs.bg;e.currentTarget.style.transform=""}}>{children}</button>;
};
const Stat = ({label,value,sub,color="#00d4ff",icon}) => (
  <Card sx={{padding:"17px 20px",position:"relative",overflow:"hidden"}}>
    <div style={{position:"absolute",right:12,top:12,opacity:.07}}><Ic n={icon} s={48} c={color}/></div>
    <div style={{fontSize:8,fontWeight:700,letterSpacing:3,color:"#ffffff",textTransform:"uppercase",marginBottom:8}}>{label}</div>
    <div style={{fontSize:26,fontWeight:800,color,fontVariantNumeric:"tabular-nums",lineHeight:1}}>{value}</div>
    {sub&&<div style={{fontSize:10,color:"#ffffff",marginTop:4}}>{sub}</div>}
  </Card>
);

const mapUser   = (r) => r?({id:r.id,name:r.name,username:r.username,password:r.password,role:r.role,local:r.local||"",active:r.active}):null;
const mapProd   = (r) => r?({id:r.id,code:r.code||"",name:r.name,cat:r.cat,unit:r.unit,pricePerKg:Number(r.price_per_kg)||0,bulkWeight:Number(r.bulk_weight)||0,bulkPrice:Number(r.bulk_price)||0,unitPrice:Number(r.unit_price)||0,costo:Number(r.costo)||0,stk:Number(r.stk)||0,min:Number(r.min_stk)||0,active:r.active}):null;
const mapStock  = (r) => r?({id:r.id,productId:r.product_id,localName:r.local_name,stk:Number(r.stk)||0,min:Number(r.min_stk)||0,max:Number(r.max_stk)||0}):null;
const mapClient = (r) => r?({id:r.id,name:r.name,dni:r.dni||"",phone:r.phone||"",email:r.email||"",addr:r.addr||"",pay:r.pay||"efectivo",pts:Number(r.pts)||0,active:r.active}):null;
const mapSale   = (r) => r?({id:r.id,date:r.date,cid:r.cid,items:r.items||[],sub:Number(r.sub)||0,disc:Number(r.disc)||0,total:Number(r.total)||0,pay:r.pay,ptsE:r.pts_e||0,ptsS:r.pts_s||0,uid:r.uid,localName:r.local_name||""}):null;
const mapCaja   = (r) => r?({id:r.id,closedAt:r.closed_at,closedBy:r.closed_by,closedByName:r.closed_by_name||"",saleIds:r.sale_ids||[],byPay:r.by_pay||{},totalEf:Number(r.total_ef)||0,totalDig:Number(r.total_dig)||0,totalAll:Number(r.total_all)||0,openingAmount:Number(r.opening_amount)||0,retiro_efectivo:Number(r.retiro_efectivo)||0,notes:r.notes||"",salesCount:r.sales_count||0,localName:r.local_name||""}):null;
const mapLocale = (r) => r?({id:r.id,name:r.name,auditoria_desde:r.auditoria_desde||null,turno_unico:r.turno_unico||false,conteos_por_dia:r.conteos_por_dia||10,tolerancia_kg:r.tolerancia_kg||0.3,corte_turno_hora:r.corte_turno_hora||13}):null;

const Login = ({onLogin}) => {
  const[un,setUn]=useState("");const[pw,setPw]=useState("");const[err,setErr]=useState("");const[loading,setLoading]=useState(false);
  const go=async()=>{
    setLoading(true);setErr("");
    try{
      const{data,error}=await sb.from("gp_users").select("*").eq("username",un).eq("password",pw).eq("active",true).single();
      if(error||!data){setErr("Usuario o contraseña incorrectos");}
      else{
        // Generar token de sesión único y guardarlo en el usuario
        const sessionToken=Date.now().toString(36)+Math.random().toString(36).slice(2);
        await sb.from("gp_users").update({session_token:sessionToken}).eq("id",data.id);
        onLogin({...mapUser(data),sessionToken});
      }
    }catch(e){setErr("Error de conexión.");}
    setLoading(false);
  };
  return(
    <div style={{minHeight:"100vh",background:"#030810",display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{width:380,padding:"42px 36px",background:"#060f1a",border:"1px solid #192a38",borderRadius:18,boxShadow:"0 50px 100px rgba(0,0,0,.8)"}}>
        <div style={{textAlign:"center",marginBottom:30}}>
          <div style={{fontSize:40,marginBottom:10}}>🐾</div>
          <div style={{fontSize:24,fontWeight:800,color:"#ffffff",letterSpacing:-1}}>GranelPro</div>
          <div style={{fontSize:9,color:"#ffffff",letterSpacing:3,marginTop:3}}>SISTEMA PET SHOP · ONLINE</div>
        </div>
        <div style={{marginBottom:12}}><Lbl t="Usuario"/><Inp placeholder="usuario" value={un} onChange={(e)=>setUn(e.target.value)} onKeyDown={(e)=>e.key==="Enter"&&go()}/></div>
        <div style={{marginBottom:18}}><Lbl t="Contraseña"/><Inp type="password" placeholder="••••••••" value={pw} onChange={(e)=>setPw(e.target.value)} onKeyDown={(e)=>e.key==="Enter"&&go()}/></div>
        {err&&<div style={{background:"#110305",border:"1px solid #2a0808",borderRadius:7,padding:"8px 12px",fontSize:12,color:"#ff8888",marginBottom:12,display:"flex",gap:7,alignItems:"center"}}><Ic n="warn" s={13}/>{err}</div>}
        <Btn v="g" sx={{width:"100%",justifyContent:"center",fontSize:13,padding:"12px"}} onClick={go} disabled={loading}>
          {loading?<><Ic n="spin" s={14}/>Ingresando...</>:<><Ic n="key" s={14}/>Ingresar</>}
        </Btn>
        <div style={{marginTop:16,fontSize:9,color:"#192a38",textAlign:"center"}}>GranelPro Pet Shop · Sistema en la nube</div>
      </div>
    </div>
  );
};

export default function App() {
  const[session,setSession]=useState(()=>{try{const s=sessionStorage.getItem("gp_sess");return s?JSON.parse(s):null;}catch{return null;}});
  const[users,setUsers]=useState([]);
  const[prods,setProds]=useState([]);
  const[stock,setStock]=useState([]);
  const[clients,setClients]=useState([]);
  const[sales,setSales]=useState([]);
const[caja,setCaja]=useState([]);
const[locales,setLocales]=useState([]);
  const[cuotasConfig,setCuotasConfig]=useState({interes:{"2":0,"3":0,"4":0,"5":0,"6":0},minLocal:{}});
const[stockMgt,setStockMgt]=useState([]);
const[loading,setLoading]=useState(true);
const[view,setView]=useState("dash");
  const[toast,setToast]=useState(null);
  const[online,setOnline]=useState(navigator.onLine);
  const[persistCart,setPersistCart]=useState([]);
  const[persistCid,setPersistCid]=useState("");
  const[persistCliQ,setPersistCliQ]=useState("");
  const[persistPay,setPersistPay]=useState("");
  const isAdmin=session?.role==="admin";
  const isVisor=session?.role==="visor";

  const notify=(msg,t="ok")=>{setToast({msg,t});setTimeout(()=>setToast(null),3400);};

  useEffect(()=>{
    if(!session) return;
    // Verificar cada 30 segundos que la sesión sigue siendo válida
    const checkSession=async()=>{
      const{data}=await sb.from("gp_users").select("session_token").eq("id",session.id).single();
      if(data&&session.sessionToken&&data.session_token!==session.sessionToken){
        // Otra sesión tomó el control — cerrar esta
        handleLogout();
        alert("Tu sesión fue cerrada porque el usuario inició sesión en otro dispositivo.");
      }
    };
    const interval=setInterval(checkSession,30000);
    return()=>clearInterval(interval);
  },[session]);

  useEffect(()=>{
    const on=()=>setOnline(true);const off=()=>setOnline(false);
    window.addEventListener("online",on);window.addEventListener("offline",off);
    return()=>{window.removeEventListener("online",on);window.removeEventListener("offline",off);};
  },[]);

  const loadAll=useCallback(async()=>{
    const isAdminSession=session?.role==="admin";
    try{
      // Clientes paginados
      const loadClients=async()=>{
        let all=[];let from=0;const size=1000;
        while(true){
          const{data,error}=await sb.from("gp_clients").select("*").order("id").range(from,from+size-1);
          if(error||!data||data.length===0) break;
          all=[...all,...data];
          if(data.length<size) break;
          from+=size;
        }
        return all;
      };
      // Admin: últimos 90 días. Vendedor: solo hoy
      const loadSales=async()=>{
        if(isAdminSession){
          const d90=nowAR();d90.setDate(d90.getDate()-90);
          const desde=d90.toISOString().split("T")[0];
          let all=[];let from=0;const size=1000;
          while(true){
            const{data,error}=await sb.from("gp_sales").select("*").gte("date",desde).order("id",{ascending:false}).range(from,from+size-1);
            if(error||!data||data.length===0) break;
            all=[...all,...data];
            if(data.length<size) break;
            from+=size;
          }
          return all;
        } else {
          // Vendedor: carga hoy + ayer (para permitir cierres tardíos después de las 21hs)
          const hoy=todayStr();
          const ayerD=new Date(new Date().toLocaleString("en-US",{timeZone:"America/Argentina/Buenos_Aires"}));
          ayerD.setDate(ayerD.getDate()-1);
          const ayer=`${ayerD.getFullYear()}-${String(ayerD.getMonth()+1).padStart(2,"0")}-${String(ayerD.getDate()).padStart(2,"0")}`;
          const{data}=await sb.from("gp_sales").select("*").in("date",[hoy,ayer]).eq("uid",session?.id).order("id",{ascending:false});
          return data||[];
        }
      };
      // Caja: últimos 2500, autodepuración del más viejo
      const loadCaja=async()=>{
        const{data:count}=await sb.from("gp_caja").select("id",{count:"exact",head:true});
        const total=(count as any)?.count||0;
        if(total>2500){
          // Borrar los más viejos que excedan 2500
          const{data:oldest}=await sb.from("gp_caja").select("id").order("id",{ascending:true}).limit(total-2500);
          if(oldest&&oldest.length>0){
            const ids=oldest.map((r:any)=>r.id);
            await sb.from("gp_caja").delete().in("id",ids);
          }
        }
        const{data}=await sb.from("gp_caja").select("*").order("id",{ascending:false}).limit(2500);
        return(data||[]).reverse();
      };
      const[u,p,sk,lc,c,s,cj]=await Promise.all([
        sb.from("gp_users").select("*").order("id"),
        sb.from("gp_products").select("*").order("id"),
        sb.from("gp_stock").select("*").range(0,4999),
        sb.from("gp_locales").select("*").order("id"),
        loadClients(),
        loadSales(),
        loadCaja(),
      ]);
      if(!u.error) setUsers((u.data||[]).map(mapUser));
      if(!p.error) setProds((p.data||[]).map(mapProd));
      if(!sk.error){
        setStock((sk.data||[]).map(mapStock));
        setStockMgt((sk.data||[]).map(mapStock));
      }
      if(!lc.error) setLocales((lc.data||[]).map(mapLocale));
      const{data:cfgData}=await sb.from("gp_config").select("*");
      if(cfgData){
        const intRow=cfgData.find((r:any)=>r.key==="cuotas_interes");
        const minRow=cfgData.find((r:any)=>r.key==="cuotas_min_local");
        setCuotasConfig({
          interes:intRow?.value||{"2":0,"3":0,"4":0,"5":0,"6":0},
          minLocal:minRow?.value||{}
        });
      }
      setClients((c||[]).map(mapClient));
      setSales((s||[]).map(mapSale));
      setCaja((cj||[]).map(mapCaja));
    }catch(e){notify("Error cargando datos","err");}
  },[session]);

  const loadFirst=useCallback(async()=>{
    setLoading(true);await loadAll();setLoading(false);
  },[loadAll]);

  useEffect(()=>{
    if(!session) return;
    loadFirst();
    const ch=sb.channel("gp_rt")
      .on("postgres_changes",{event:"*",schema:"public",table:"gp_products"},()=>loadAll())
      .on("postgres_changes",{event:"*",schema:"public",table:"gp_stock"},()=>{if(view!=="stockmgt")loadAll();})
      .on("postgres_changes",{event:"*",schema:"public",table:"gp_clients"},()=>loadAll())
      .on("postgres_changes",{event:"*",schema:"public",table:"gp_sales"},()=>loadAll())
      .on("postgres_changes",{event:"*",schema:"public",table:"gp_caja"},()=>loadAll())
      .on("postgres_changes",{event:"*",schema:"public",table:"gp_users"},()=>loadAll())
      .on("postgres_changes",{event:"*",schema:"public",table:"gp_locales"},()=>loadAll())
      .subscribe();
    return()=>{sb.removeChannel(ch);};
  },[session,loadFirst,loadAll]);

  const handleLogin=(u)=>{const withTime={...u,loginAt:new Date().toISOString()};setSession(withTime);setPersistCart([]);setPersistCid("");setPersistCliQ("");setPersistPay("");setView(u.role==="admin"?"dash":"sale");if(u.role==="vendedor"&&u.local){(async()=>{const hoy=todayStr();const{data:locData}=await sb.from("gp_locales").select("*").eq("name",u.local).single();if(locData?.auditoria_desde){await sb.rpc("vencer_tareas_anteriores",{p_local_name:u.local,p_fecha:hoy});await sb.rpc("generar_tareas_dia",{p_local_name:u.local,p_fecha:hoy,p_turno_unico:locData.turno_unico||false,p_cantidad:locData.conteos_por_dia||10});}})();}try{sessionStorage.setItem("gp_sess",JSON.stringify(withTime));}catch{}};
  const handleLogout=()=>{setSession(null);setPersistCart([]);setPersistCid("");setPersistCliQ("");setPersistPay("");try{sessionStorage.removeItem("gp_sess");}catch{};setView("dash");};

  const localeNames=locales.length>0?locales.map((l)=>l.name):["Centro","Norte","Sur"];
  const getStk=(pid,loc)=>{const s=stock.find(s=>s.productId===pid&&s.localName===loc);return s?s.stk:0;};
  const prodsWithStk=prods.map(p=>({...p,stk:isAdmin?p.stk:getStk(p.id,session?.local||"")}));

  if(!session) return(
    <div style={{fontFamily:"'Outfit','Trebuchet MS',sans-serif"}}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;700;800;900&display=swap" rel="stylesheet"/>
      <Login onLogin={handleLogin}/>
    </div>
  );

  const nav=[
    ...(isAdmin?[{v:"dash",icon:"db",label:"Dashboard"}]:[]),
    {v:"sale",   icon:"cart", label:"Nueva Venta"},
    {v:"history",icon:"hist", label:"Ventas"},
    {v:"clients",icon:"users",label:"Clientes"},
    {v:"caja",   icon:"cash", label:"Cierre Caja"},
    ...(!isAdmin&&session?.role==="vendedor"?[{v:"conteo",icon:"stk",label:"Conteo"}]:[]),
    ...(isAdmin?[
      {v:"auditoria", icon:"shld", label:"Auditoría"},
      {v:"prods",     icon:"box",  label:"Productos"},
      {v:"stockmgt",  icon:"stk",  label:"Stock x Local"},
      {v:"traslados",  icon:"trend",label:"Traslados"},
      {v:"rentab",     icon:"cash", label:"Rentabilidad"},
      {v:"estadisticas",icon:"trend",label:"Estadísticas"},
      {v:"proveedores",icon:"usr",  label:"Proveedores"},
      {v:"rpt_prov",   icon:"rpt",  label:"Reporte Prov."},
      {v:"gastos",     icon:"cash", label:"Gastos"},
      {v:"empleados",  icon:"users",label:"Empleados"},
      {v:"localmgt",  icon:"loc",  label:"Locales"},
      {v:"reporte",   icon:"rpt",  label:"Reportes"},
      {v:"usermgt",   icon:"shld", label:"Usuarios"},
      {v:"perfil",    icon:"pfil", label:"Mi Perfil"},
    ]:[]),
  ];

  return(
    <div style={{fontFamily:"'Outfit','Trebuchet MS',sans-serif",background:"#030810",minHeight:"100vh",color:"#ffffff"}}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;700;800;900&display=swap" rel="stylesheet"/>
      <style>{`
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:4px;height:4px}
        ::-webkit-scrollbar-track{background:#030810}
        ::-webkit-scrollbar-thumb{background:#192a38;border-radius:2px}
        @keyframes fu{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes ti{from{opacity:0;transform:translateX(60px)}to{opacity:1;transform:translateX(0)}}
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        .fade{animation:fu .22s ease}
        table{width:100%;border-collapse:collapse}
        th{font-size:8px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;color:#2a3d50;padding:10px 14px;border-bottom:1px solid #192a38;text-align:left;background:#040c16;position:sticky;top:0;z-index:1}
        td{padding:11px 14px;font-size:12px;border-bottom:1px solid #192a3814;color:#ffffff;vertical-align:middle}
        tr:hover td{background:#06111e}
        tr:last-child td{border-bottom:none}
        input::placeholder{color:#ffffff !important;opacity:0.7}
        input[type=number]::-webkit-inner-spin-button{display:none}
        input[type=number]::-webkit-outer-spin-button{display:none}
        input[type=number]{-moz-appearance:textfield}
        @media print{
          body *{visibility:hidden !important}
          .print-receipt, .print-receipt *{visibility:visible !important}
          .print-receipt{
            display:block !important;
            position:fixed !important;
            top:0 !important;left:0 !important;
            width:100% !important;
            background:#fff !important;
            color:#000 !important;
            font-family:monospace !important;
            padding:20px !important;
            font-size:13px !important;
          }
          .print-receipt *{color:#000 !important;background:transparent !important;border-color:#000 !important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
        }
        .print-receipt{display:none}
      `}</style>
      {toast&&(
        <div style={{position:"fixed",top:18,right:18,zIndex:9999,animation:"ti .3s ease",background:toast.t==="err"?"#110305":"#021408",border:`1px solid ${toast.t==="err"?"#ff3333":"#008833"}`,borderRadius:8,padding:"10px 15px",fontSize:12,color:toast.t==="err"?"#ff8888":"#00cc55",boxShadow:"0 8px 32px rgba(0,0,0,.7)",display:"flex",alignItems:"center",gap:8,maxWidth:320}}>
          <Ic n={toast.t==="err"?"x":"ok"} s={13}/> {toast.msg}
        </div>
      )}
      <div style={{display:"flex",height:"100vh",overflow:"hidden"}}>
        <aside className="sidebar-nav" style={{width:172,background:"#060f1a",borderRight:"1px solid #192a38",display:"flex",flexDirection:"column",flexShrink:0}}>
          <div style={{padding:"16px 14px",borderBottom:"1px solid #192a38"}}>
            <div style={{display:"flex",alignItems:"center",gap:9}}>
              <div style={{fontSize:22}}>🐾</div>
              <div>
                <div style={{fontSize:14,fontWeight:800,color:"#ffffff",letterSpacing:-0.5}}>GranelPro</div>
                <div style={{display:"flex",alignItems:"center",gap:5,marginTop:2}}>
                  <div style={{width:6,height:6,borderRadius:"50%",background:online?"#00cc55":"#ff4444"}}/>
                  <span style={{fontSize:8,color:online?"#00cc55":"#ff4444",letterSpacing:1}}>{online?"EN LÍNEA":"SIN CONEXIÓN"}</span>
                </div>
              </div>
            </div>
          </div>
          <div style={{padding:"9px 13px",borderBottom:"1px solid #192a38",background:"#040c16"}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:26,height:26,borderRadius:"50%",background:isAdmin?"#110310":"#021210",border:`1px solid ${isAdmin?"#cc44ff33":"#00883333"}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                <Ic n={isAdmin?"shld":"usr"} s={12} c={isAdmin?"#cc44ff":"#00cc55"}/>
              </div>
              <div style={{minWidth:0}}>
                <div style={{fontSize:11,fontWeight:700,color:"#ffffff",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{session.name}</div>
                <div style={{display:"flex",gap:4,alignItems:"center",flexWrap:"wrap"}}>
                  <Chip t={session.role}/>
                  {session.local&&<span style={{fontSize:8,color:"#00d4ff"}}>📍{session.local}</span>}
                </div>
              </div>
            </div>
          </div>
          <nav style={{flex:1,padding:"6px 0",overflow:"auto"}}>
            {nav.map(({v,icon,label})=>(
              <button key={v} onClick={()=>setView(v)} style={{display:"flex",alignItems:"center",gap:8,padding:"9px 14px",width:"100%",background:view===v?"#051626":"none",border:"none",borderLeft:`3px solid ${view===v?"#00d4ff":"transparent"}`,color:view===v?"#00d4ff":"#ffffff",cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:600,letterSpacing:1.2,textTransform:"uppercase",transition:"all .15s"}}>
                <Ic n={icon} s={13}/>{label}
              </button>
            ))}
          </nav>
          <div style={{padding:"10px 13px",borderTop:"1px solid #192a38"}}>
            <button onClick={handleLogout} style={{display:"flex",alignItems:"center",gap:7,background:"none",border:"none",color:"#ffffff",cursor:"pointer",fontFamily:"inherit",fontSize:10,fontWeight:600,letterSpacing:1,padding:0,width:"100%"}} onMouseEnter={(e)=>e.currentTarget.style.color="#bdd0e0"} onMouseLeave={(e)=>e.currentTarget.style.color="#2a3d50"}>
              <Ic n="out" s={12}/>Salir
            </button>
          </div>
        </aside>
        <main style={{flex:1,overflow:"auto",padding:"16px 14px"}}>
          {loading?(
            <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100%",flexDirection:"column",gap:14,color:"#ffffff"}}>
              <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="#00d4ff" strokeWidth={2} strokeLinecap="round" style={{animation:"spin 1s linear infinite"}}><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
              <span style={{fontSize:12}}>Conectando...</span>
            </div>
          ):<>
            {view==="dash"    &&<Dashboard prods={prodsWithStk} clients={clients} sales={sales} users={users} session={session} isAdmin={isAdmin} setView={setView} stock={stock} localeNames={localeNames} caja={caja}/>}
            {view==="sale"    &&<NewSale prods={prodsWithStk} clients={clients} notify={notify} session={session} stock={stock} loadAll={loadAll} isAdmin={isAdmin} persistCart={persistCart} setPersistCart={setPersistCart} persistCid={persistCid} setPersistCid={setPersistCid} persistCliQ={persistCliQ} setPersistCliQ={setPersistCliQ} persistPay={persistPay} setPersistPay={setPersistPay} cuotasConfig={cuotasConfig} setCuotasConfig={setCuotasConfig}/>}
            {view==="history" &&<History sales={sales} clients={clients} users={users} isAdmin={isAdmin} notify={notify} loadAll={loadAll} session={session}/>}
            {view==="clients" &&<Clients clients={clients} sales={sales} notify={notify} isAdmin={isAdmin} loadAll={loadAll}/>}
            {view==="caja"    &&<CashClose sales={sales} caja={caja} notify={notify} session={session} loadAll={loadAll} isAdmin={isAdmin} locales={locales} users={users}/>}
            {session?.role==="vendedor"&&view==="conteo"&&<ConteoVendedor session={session} locales={locales} prods={prods} notify={notify}/>}
            {isAdmin&&view==="auditoria"&&<Auditoria prods={prods} locales={locales} localeNames={localeNames} notify={notify} loadAll={loadAll} users={users} sales={sales}/>}
            {isAdmin&&view==="prods"    &&<Products prods={prods} notify={notify} loadAll={loadAll}/>}
            {isAdmin&&view==="stockmgt" &&<StockMgt prods={prods} notify={notify} localeNames={localeNames} stockMgt={stockMgt} setStockMgt={setStockMgt} session={session}/>}
            {isAdmin&&view==="traslados" &&<Traslados prods={prods} localeNames={localeNames} notify={notify} session={session} loadAll={loadAll} stockMgt={stockMgt}/>}
            {isAdmin&&view==="rentab"        &&<Rentabilidad prods={prods} sales={sales} stock={stock} localeNames={localeNames} stockMgt={stockMgt}/>}
            {isAdmin&&view==="estadisticas"  &&<Estadisticas prods={prods} sales={sales} localeNames={localeNames} stock={stock}/>}
            {isAdmin&&view==="proveedores" &&<Proveedores notify={notify}/>}
            {isAdmin&&view==="rpt_prov"    &&<ReporteProveedores sales={sales}/>}
            {isAdmin&&view==="gastos"      &&<Gastos notify={notify}/>}
            {isAdmin&&view==="empleados"   &&<Empleados notify={notify}/>}
            {isAdmin&&view==="localmgt" &&<LocalMgt locales={locales} notify={notify} loadAll={loadAll} cuotasConfig={cuotasConfig} setCuotasConfig={setCuotasConfig}/>}
            {isAdmin&&view==="reporte"  &&<Reportes sales={sales} users={users} localeNames={localeNames}/>}
            {isAdmin&&view==="usermgt"  &&<UserMgmt users={users} notify={notify} session={session} loadAll={loadAll} localeNames={localeNames}/>}
            {isAdmin&&view==="perfil"   &&<AdminProfile session={session} setSession={setSession} notify={notify} loadAll={loadAll}/>}
          </>}
        </main>
      </div>
    </div>
  );
}

function Dashboard({prods,clients,sales,users,session,isAdmin,setView,stock,localeNames,caja}) {
  const td=todayStr();
  const st=sales.filter((s)=>s.date===td);
  const hoy=st.reduce((a,b)=>a+b.total,0);
  const getCritical=()=>{
    if(isAdmin){
      const all=[];
      prods.forEach((p)=>{
        localeNames.forEach((loc)=>{
          const s=stock.find((s)=>s.productId===p.id&&s.localName===loc);
          const stk=s?s.stk:0;const min=s?s.min:0;
          if(stk<0) all.push({...p,stk,localName:loc,isNeg:true});
          else if(min>0&&stk<=min) all.push({...p,stk,localName:loc,isNeg:false});
        });
      });
      return all;
    } else {
      return prods.map((p)=>{
        const s=stock.find((s)=>s.productId===p.id&&s.localName===session?.local);
        const stk=s?s.stk:p.stk;const min=s?s.min:0;
        return{...p,stk,localName:session?.local,minLocal:min,isNeg:stk<0};
      }).filter((p)=>p.stk<0||(p.minLocal>0&&p.stk<=p.minLocal));
    }
  };
  const critical=getCritical();
  return(
    <div className="fade">
      <div style={{marginBottom:20}}>
        <h1 style={{fontSize:20,fontWeight:800,margin:0}}>Dashboard 🐾</h1>
        <p style={{color:"#ffffff",fontSize:9,margin:"4px 0 0",letterSpacing:2.5}}>{new Date().toLocaleDateString("es-AR",{weekday:"long",year:"numeric",month:"long",day:"numeric"}).toUpperCase()}{!isAdmin&&session?.local&&<span style={{marginLeft:8,color:"#00d4ff"}}>· LOCAL {session.local.toUpperCase()}</span>}</p>
      </div>
      {isAdmin&&<div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:16}}>
        <Stat label="Ventas Hoy" value={`${fmtM(hoy)}`} sub={`${st.length} operaciones`} color="#00cc55" icon="trend"/>
        <Stat label="Venta Efectivo" value={fmtM(st.filter((s)=>s.pay==="efectivo").reduce((a,b)=>a+b.total,0))} sub={`${st.filter((s)=>s.pay==="efectivo").length} operaciones`} color="#00cc55" icon="money"/>
        <Stat label="Venta Digital" value={fmtM(st.filter((s)=>["debito","credito","QR"].includes(s.pay)).reduce((a,b)=>a+b.total,0))} sub={`${st.filter((s)=>["debito","credito","QR"].includes(s.pay)).length} operaciones`} color="#3388ff" icon="card"/>
      </div>}
      {isAdmin&&(()=>{
        // Alertas de cierre — diferencia negativa en efectivo O en Payway vs Digital — últimos 7 días
        const hace7=new Date();hace7.setDate(hace7.getDate()-7);
        const cierresNeg=[...caja].filter(d=>{
          try{
            const cajaTotalDec=parseFloat((d.notes?.match(/\[CajaTotal: ([^\]]+)\]/)?.[1]||"0").trim())||0;
            const fechaCierre=new Date(d.closedAt);
            if(fechaCierre<hace7) return false;
            const prev=[...caja].filter(c=>c.localName===d.localName&&c.id<d.id).sort((a,b)=>b.id-a.id)[0];
            const fondoRec=prev?.openingAmount||0;
            const esperado=d.totalEf+fondoRec;
            const difEf=cajaTotalDec>0?(cajaTotalDec-esperado):0;
            const paywayDec=parseFloat((d.notes?.match(/\[PaywayLote: ([^\]]+)\]/)?.[1]||"0").trim())||0;
            const difPay=paywayDec>0?(paywayDec-d.totalDig):0;
            return difEf<-500||difPay<-500;
          }catch{return false;}
        }).sort((a,b)=>b.id-a.id).slice(0,30);
        return(
          <Card sx={{overflow:"hidden",marginBottom:14}}>
            <div style={{padding:"11px 16px",borderBottom:"1px solid #192a38",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{fontSize:8,fontWeight:700,letterSpacing:2.5,color:"#ff4444",textTransform:"uppercase"}}>🔴 Alertas de Cierre · Últimos 7 días</span>
              <span style={{fontSize:10,color:"#ffffff"}}>{cierresNeg.length} alertas</span>
            </div>
            {cierresNeg.length===0
              ?<div style={{padding:16,color:"#00cc55",textAlign:"center",fontSize:12}}>✓ Sin alertas en los últimos 7 días</div>
              :<table style={{fontSize:10}}>
                <thead><tr>
                  <th style={{minWidth:72}}>Local/Turno</th>
                  <th style={{minWidth:68}}>Fecha</th>
                  <th style={{minWidth:62,color:"#00cc55"}}>Ef.Ventas</th>
                  <th style={{minWidth:62}}>Declarado</th>
                  <th style={{minWidth:62,color:"#ff4444"}}>Dif.Ef</th>
                  <th style={{minWidth:62,color:"#3388ff"}}>Digital</th>
                  <th style={{minWidth:62,color:"#3388ff"}}>Payway</th>
                </tr></thead>
                <tbody>{cierresNeg.map((d,i)=>{
                  const cajaTotalDec=parseFloat((d.notes?.match(/\[CajaTotal: ([^\]]+)\]/)?.[1]||"0").trim())||0;
                  const turnoNote=d.notes?.match(/\[Turno: ([^\]]+)\]/)?.[1]||"—";
                  const paywayDec=parseFloat((d.notes?.match(/\[PaywayLote: ([^\]]+)\]/)?.[1]||"0").trim())||0;
                  const prev=[...caja].filter(c=>c.localName===d.localName&&c.id<d.id).sort((a,b)=>b.id-a.id)[0];
                  const fondoRec=prev?.openingAmount||0;
                  const esperado=d.totalEf+fondoRec;
                  const difEf=cajaTotalDec>0?cajaTotalDec-esperado:null;
                  const difPay=paywayDec>0?paywayDec-d.totalDig:null;
                  const fechaCorta=new Date(d.closedAt).toLocaleDateString("es-AR",{day:"2-digit",month:"2-digit"});
                  const horaAR=new Date(d.closedAt).toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit",hour12:false});
                  const esMañana=turnoNote==="Mañana";
                  return(<tr key={i}>
                    <td style={{lineHeight:1.3}}>
                      <div style={{color:"#00d4ff",fontWeight:700,fontSize:11}}>{d.localName}</div>
                      <div style={{fontSize:9,color:esMañana?"#ff9900":"#cc44ff",fontWeight:600}}>{esMañana?"🌅 M":"🌙 T"}</div>
                    </td>
                    <td>{fechaCorta}<br/><span style={{color:"#00d4ff",fontSize:9}}>{horaAR}</span></td>
                    <td style={{color:"#00cc55"}}>{fmtM(d.totalEf)}</td>
                    <td style={{color:"#ffffff"}}>{cajaTotalDec>0?fmtM(cajaTotalDec):"—"}</td>
                    <td style={{color:difEf!==null&&difEf<-500?"#ff4444":"#ffffff",fontWeight:difEf!==null&&difEf<-500?800:400}}>{difEf!==null?fmtM(difEf):"—"}</td>
                    <td style={{color:"#3388ff"}}>{fmtM(d.totalDig)}</td>
                    <td style={{color:difPay!==null&&difPay<-500?"#ff4444":"#3388ff",fontWeight:difPay!==null&&difPay<-500?800:400}}>{paywayDec>0?fmtM(paywayDec):"—"}</td>
                  </tr>);
                })}</tbody>
              </table>}
          </Card>
        );
      })()}
      <Card sx={{overflow:"hidden"}}>
        <div style={{padding:"11px 16px",borderBottom:"1px solid #192a38"}}><span style={{fontSize:8,fontWeight:700,letterSpacing:2.5,color:"#ffffff",textTransform:"uppercase"}}>🏆 Ranking por Puntos</span></div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)"}}>
          {[...clients].sort((a,b)=>b.pts-a.pts).slice(0,4).map((c,i)=>(
            <div key={c.id} style={{padding:"13px 15px",borderRight:"1px solid #192a3810"}}>
              <div style={{fontSize:8,color:"#ffffff",marginBottom:3}}>#{i+1}</div>
              <div style={{fontSize:11,fontWeight:700,color:"#ffffff",marginBottom:4}}>{c.name}</div>
              <div style={{display:"flex",alignItems:"center",gap:5}}><Ic n="star" s={13} c="#ff9900"/><span style={{fontSize:18,fontWeight:800,color:"#ff9900"}}>{c.pts}</span></div>
              <div style={{fontSize:9,color:"#ffffff",marginTop:2}}>≡ {fmtM((c.pts*POINT_VALUE))}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function NewSale({prods,clients,notify,session,stock,loadAll,isAdmin,persistCart,setPersistCart,persistCid,setPersistCid,persistCliQ,setPersistCliQ,persistPay,setPersistPay,cuotasConfig,setCuotasConfig}) {
  const[cart,setCart_]=useState(persistCart||[]);
  const setCart=(fn)=>{setCart_(prev=>{const next=typeof fn==="function"?fn(prev):fn;setPersistCart(next);return next;});};
  const[cid,setCid_]=useState(persistCid||"");
  const setCid=(v)=>{setCid_(v);setPersistCid(v);};
  const[cliQ,setCliQ_]=useState(persistCliQ||"");
  const setCliQ=(v)=>{setCliQ_(v);setPersistCliQ(v);};
  const[pay,setPay_]=useState(persistPay||"");
  const setPay=(v)=>{setPay_(v);setPersistPay(v);if(v!=="credito"){setCuotas("");}};
  const[pay2,setPay2]=useState("");
  const[mixedMode,setMixedMode]=useState(false);
  const[cashAmount,setCashAmount]=useState("");
  const[cuotas,setCuotas]=useState("");
  const[date,setDate]=useState(todayStr());
  const[usePts,setUsePts]=useState(false);
  const[ptsIn,setPtsIn]=useState(0);
  const[q,setQ]=useState("");
  const[catF,setCatF]=useState("Todas");
  const[receipt,setReceipt]=useState(null);
  const[showCliList,setShowCliList]=useState(false);
  const[saving,setSaving]=useState(false);
  const[expandedId,setExpandedId]=useState(null);

  const client=clients.find((c)=>c.id===parseInt(cid));
  const filteredClients=clients.filter((c)=>{
    if(!c.active) return false;
    const q=cliQ.toLowerCase().trim();
    if(!q) return false;
    const matchName=c.name.toLowerCase().includes(q);
    const onlyDigits=/^\d+$/.test(cliQ.trim());
    const matchDni=onlyDigits&&c.dni&&c.dni.replace(/\D/g,"").includes(cliQ.trim());
    return matchName||matchDni;
  });
  const visible=prods.filter((p)=>{
    const matchQ=q===""||p.name.toLowerCase().includes(q.toLowerCase())||(p.code&&p.code.toLowerCase().includes(q.toLowerCase()));
    const matchCat=catF==="Todas"||p.cat===catF;
    return matchQ&&matchCat;
  });
  const sub=cart.reduce((a,b)=>a+b.sub,0);
  const ptsUs=usePts?Math.min(parseInt(String(ptsIn))||0,client?.pts||0):0;
  const disc=Math.min(ptsUs*POINT_VALUE,sub*MAX_DISC_PCT);
  const subtotalSinInteres=Math.max(0,sub-disc);
  const interesPct=pay==="credito"&&cuotas?(parseFloat(cuotasConfig?.interes?.[cuotas])||0):0;
  const montoInteres=Math.round(subtotalSinInteres*interesPct/100);
  const total=subtotalSinInteres+montoInteres;
  const valorCuota=pay==="credito"&&cuotas&&total>0?Math.ceil(total/parseInt(cuotas)):0;
  const hasEfectivo=pay==="efectivo"&&!mixedMode;
  const ptsMultiplier=hasEfectivo?2:1;
  const isConsumidorFinal=client?.name?.toUpperCase().includes("CONSUMIDOR FINAL");
  const ptsE=isConsumidorFinal?0:Math.floor(subtotalSinInteres/POINTS_DENOM)*ptsMultiplier;
  const cash2=mixedMode?Math.max(0,total-parseFloat(cashAmount||"0")):0;
  const payLabel=mixedMode&&pay2?`efectivo + ${pay2}`:(pay||"");

  const selectClient=(c)=>{setCid(String(c.id));setCliQ(c.name);setShowCliList(false);setUsePts(false);setPtsIn(0);};

  const addToCart=(prod,type,inputValue)=>{
    const val=parseFloat(inputValue);
    if(!val||val<=0){notify("Ingresá un valor válido","err");return;}
    let qty,unitDisplay,sub_val;
    if(type==="granel"&&prod.unit==="kg"){qty=val/prod.pricePerKg;sub_val=val;unitDisplay=fmtW(qty);}
    else if(type==="granel_kg"&&prod.unit==="kg"){qty=val;sub_val=val*prod.pricePerKg;unitDisplay=fmtW(qty);type="granel";}
    else if(type==="bulto"&&prod.unit==="kg"){qty=Math.round(val)*prod.bulkWeight;sub_val=Math.round(val)*prod.bulkPrice;unitDisplay=`${Math.round(val)} bulto${Math.round(val)>1?"s":""} (${fmtW(qty)})`;}
    else{qty=Math.round(val);sub_val=qty*(prod.unitPrice||0);unitDisplay=`${qty} u`;}
    const key=`${prod.id}-${type}`;
    setCart((prev)=>{
      const ex=prev.find(i=>i.key===key);
      if(ex) return prev.map(i=>i.key===key?{...i,qty:i.qty+qty,sub:i.sub+sub_val,unitDisplay:type==="granel"&&prod.unit==="kg"?fmtW(i.qty+qty):type==="unidad"?`${i.qty+qty} u`:type==="bulto"?`${Math.round((i.qty+qty)/prod.bulkWeight)} bultos (${fmtW(i.qty+qty)})`:unitDisplay}:i);
      return[...prev,{key,pid:prod.id,name:prod.name,unit:prod.unit,type,qty,sub:sub_val,unitDisplay}];
    });
  };

  const confirm=async()=>{
    if(!cid){notify("Seleccioná un cliente","err");return;}
    if(!pay){notify("Seleccioná un medio de pago","err");return;}
    if(mixedMode&&!pay2){notify("Seleccioná el segundo medio de pago","err");return;}
    if(mixedMode&&(parseFloat(cashAmount||"0")<=0||parseFloat(cashAmount||"0")>=total)){notify("Ingresá un monto válido en efectivo","err");return;}
    if(pay==="credito"&&!cuotas){notify("Seleccioná la cantidad de cuotas","err");return;}
    if(!cart.length){notify("Carrito vacío","err");return;}
    if(total<=0){notify("El total no puede ser $0,00","err");return;}
    setSaving(true);
    try{
      const saleId=Date.now();
      const cartSnapshot=[...cart];
      const clientSnapshot={...client};
      const finalPay=mixedMode?`efectivo + ${pay2}`:pay==="credito"?`credito ${cuotas}c`:pay;
      await sb.from("gp_sales").insert([{id:saleId,date,cid:parseInt(cid),items:cartSnapshot,sub,disc,total,pay:finalPay,pts_e:ptsE,pts_s:ptsUs,uid:session.id,local_name:session.local||""}]);

      for(const it of cartSnapshot){
        const prod=prods.find((p)=>p.id===it.pid);
        if(!prod) continue;
        const delta=prod.unit==="kg"?it.qty:(it.type==="bulto"?it.qty/prod.bulkWeight:it.qty);
        const localName=session.local||"";
        const{data:stkRow}=await sb.from("gp_stock").select("*").eq("product_id",it.pid).eq("local_name",localName).single();
        if(stkRow){
          await sb.from("gp_stock").update({stk:stkRow.stk-delta}).eq("id",stkRow.id);
          await sb.from("gp_stock_mov").insert([{id:Date.now()+it.pid,product_id:it.pid,local_name:localName,tipo:"venta",cantidad:delta,stock_antes:stkRow.stk,stock_despues:stkRow.stk-delta,usuario:session.name||session.username||"vendedor",fecha:new Date().toISOString()}]);
        } else {
          await sb.from("gp_stock").insert([{product_id:it.pid,local_name:localName,stk:-delta}]);
          await sb.from("gp_stock_mov").insert([{id:Date.now()+it.pid,product_id:it.pid,local_name:localName,tipo:"venta",cantidad:delta,stock_antes:0,stock_despues:-delta,usuario:session.name||session.username||"vendedor",fecha:new Date().toISOString()}]);
        }
      }

      if(clientSnapshot) await sb.from("gp_clients").update({pts:clientSnapshot.pts-ptsUs+ptsE}).eq("id",clientSnapshot.id);
      const receiptData={sale:{id:saleId,date,pay:finalPay,total,disc,items:cartSnapshot,cashAmount:mixedMode?parseFloat(cashAmount||"0"):null,cash2:mixedMode?cash2:null,pay2:mixedMode?pay2:null,cuotas:pay==="credito"?cuotas:null,interesPct:pay==="credito"?interesPct:0,interesMonto:pay==="credito"?montoInteres:0},clientName:clientSnapshot?.name,clientDni:clientSnapshot?.dni||"",clientPts:(clientSnapshot?.pts||0)-ptsUs+ptsE,ptsE,ptsUs,local:session.local};
      setCart([]);setCid("");setCliQ("");setUsePts(false);setPtsIn(0);
      setSaving(false);setReceipt(receiptData);loadAll();
    }catch(e){notify("Error al guardar venta","err");setSaving(false);}
  };

  const printReceipt=()=>{
    const el=document.getElementById("receipt-print");
    if(el){el.style.display="block";window.print();setTimeout(()=>{el.style.display="none";},800);}
  };

  if(receipt) return(
    <div className="fade" style={{maxWidth:440,margin:"32px auto"}}>
      <div className="print-receipt" id="receipt-print">
        <div style={{textAlign:"center",borderBottom:"2px dashed #000",paddingBottom:8,marginBottom:8}}>
          <div style={{fontSize:18,fontWeight:900,color:"#000"}}>Masc🐾tas Pet Shop</div>
          <div style={{fontSize:10,color:"#000",marginTop:2}}>RECIBO · #{String(receipt.sale.id).slice(-6)}</div>
          <div style={{fontSize:10,color:"#000"}}>{receipt.sale.date}{receipt.local&&` · ${receipt.local}`}</div>
        </div>
        <div style={{fontSize:11,marginBottom:4,color:"#000"}}>Cliente: {receipt.clientName}{receipt.clientDni&&` · DNI: ${receipt.clientDni}`}</div>
        {receipt.sale.items.map((it,i)=>(<div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:11,marginBottom:3,color:"#000"}}><span>{it.name} ({it.unitDisplay})</span><span>{fmtM(it.sub)}</span></div>))}
        {receipt.sale.disc>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"#000"}}><span>Desc.</span><span>-{fmtM(receipt.sale.disc)}</span></div>}
        {receipt.sale.pay?.startsWith("credito")&&receipt.sale.interesMonto>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"#000"}}><span>Interés ({receipt.sale.interesPct}%):</span><span>+{fmtM(receipt.sale.interesMonto)}</span></div>}
        <div style={{borderTop:"2px dashed #000",paddingTop:6,display:"flex",justifyContent:"space-between",fontWeight:900,fontSize:14,color:"#000"}}><span>TOTAL</span><span>{fmtM(receipt.sale.total)}</span></div>
        {receipt.sale.pay?.startsWith("credito")&&receipt.sale.cuotas&&<div style={{marginTop:4,fontSize:11,fontWeight:700,color:"#000",textAlign:"center",borderTop:"1px dashed #000",paddingTop:5}}>{receipt.sale.cuotas} cuota{parseInt(receipt.sale.cuotas)>1?"s":""} de {fmtM(Math.ceil(receipt.sale.total/parseInt(receipt.sale.cuotas)))}</div>}
        {receipt.sale.cashAmount&&<div style={{marginTop:4,fontSize:10,color:"#000"}}>
          <div>Efectivo: {fmtM(receipt.sale.cashAmount)}</div>
          <div>{receipt.sale.pay2}: {fmtM(receipt.sale.cash2)}</div>
        </div>}
        {receipt.ptsE>0&&<div style={{borderTop:"1px dashed #000",marginTop:6,paddingTop:6,fontSize:10,color:"#000",textAlign:"center"}}>Puntos acreditados: +{receipt.ptsE} pts</div>}
        {receipt.ptsE>0&&(receipt.sale.pay==="tarjeta"||receipt.sale.pay==="QR"||(receipt.sale.pay&&receipt.sale.pay.includes("+")))&&<div style={{borderTop:"1px dashed #000",marginTop:6,paddingTop:8,fontSize:10,color:"#000",textAlign:"center"}}>
          <div style={{fontWeight:900,fontSize:12}}>* La proxima paga en efectivo!</div>
          <div style={{marginTop:3}}>Hubieras sumado +{receipt.ptsE} pts extra pagando en efectivo</div>
        </div>}
        <div style={{borderTop:"1px dashed #000",marginTop:8,paddingTop:8,textAlign:"center"}}>
          {receipt.clientPts!=null&&<div style={{fontSize:10,fontWeight:700,color:"#000",marginBottom:6}}>Puntos acumulados: {receipt.clientPts} pts</div>}
          <div style={{fontSize:9,color:"#000",lineHeight:1.5}}>Estimado cliente, cualquier sugerencia o queja puede comunicarse al <strong>2236786886</strong></div>
          <div style={{fontSize:12,fontWeight:900,color:"#000",marginTop:6}}>¡Muchas gracias por su compra!</div>
        </div>
      </div>
      <Card sx={{padding:28,textAlign:"center"}} className="no-print">
        <div style={{fontSize:44,marginBottom:12}}>✅</div>
        <div style={{fontSize:18,fontWeight:800,color:"#ffffff",marginBottom:4}}>¡Venta Cobrada!</div>
        <div style={{fontSize:12,color:"#ffffff",marginBottom:18,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>{receipt.clientName} <Chip t={receipt.sale.pay}/></div>
        <div style={{background:"#040c16",borderRadius:9,padding:"14px 16px",marginBottom:14,textAlign:"left"}}>
          {receipt.sale.items.map((it,i)=>(<div key={i} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:"1px solid #192a3818",fontSize:12}}><div><span style={{color:"#ffffff"}}>{it.name}</span><div style={{fontSize:9,color:"#ffffff"}}>{it.unitDisplay}</div></div><span style={{color:"#00cc55",fontWeight:700}}>{fmtM(it.sub)}</span></div>))}
          {receipt.sale.disc>0&&<div style={{display:"flex",justifyContent:"space-between",padding:"5px 0",fontSize:12,color:"#ff9900"}}><span>Desc. puntos</span><span>−{fmtM(receipt.sale.disc)}</span></div>}
          <div style={{display:"flex",justifyContent:"space-between",paddingTop:10,fontWeight:800,fontSize:15,borderTop:"1px solid #192a38"}}><span style={{color:"#ffffff"}}>TOTAL</span><span style={{color:"#00cc55"}}>{fmtM(receipt.sale.total)}</span></div>
          {receipt.sale.cashAmount&&<div style={{marginTop:6,paddingTop:6,borderTop:"1px solid #192a3820",fontSize:11}}>
            <div style={{display:"flex",justifyContent:"space-between"}}><span style={{color:"#ffffff"}}>Efectivo</span><span style={{color:"#00cc55",fontWeight:700}}>{fmtM(receipt.sale.cashAmount)}</span></div>
            <div style={{display:"flex",justifyContent:"space-between"}}><span style={{color:"#ffffff"}}>{receipt.sale.pay2}</span><span style={{color:"#3388ff",fontWeight:700}}>{fmtM(receipt.sale.cash2)}</span></div>
          </div>}
        </div>
        {receipt.ptsE>0&&<div style={{marginBottom:16}}>
          <div style={{fontSize:13,color:"#ff9900",display:"flex",alignItems:"center",gap:6,justifyContent:"center",fontWeight:800}}>
            <Ic n="star" s={15} c="#ff9900"/>+{receipt.ptsE} pts acreditados
          </div>
          {receipt.sale.pay==="efectivo"&&<div style={{marginTop:8,background:"#140800",border:"1px solid #ff990055",borderRadius:8,padding:"8px 14px",textAlign:"center"}}>
            <div style={{fontSize:11,color:"#ff9900",fontWeight:700,display:"flex",alignItems:"center",gap:6,justifyContent:"center"}}>
              <span style={{fontSize:14}}>★</span> ¡Pagando en efectivo sumás el doble de puntos!
            </div>
            <div style={{fontSize:9,color:"#cc7700",marginTop:3}}>Próxima compra podés canjear {fmtM((receipt.ptsE*0.5))} en descuento</div>
          </div>}
          {(receipt.sale.pay==="tarjeta"||receipt.sale.pay==="QR")&&<div style={{marginTop:10,background:"#0a0500",border:"2px solid #ff990088",borderRadius:10,padding:"12px 16px",textAlign:"center",boxShadow:"0 0 18px #ff990033"}}>
            <div style={{fontSize:16,marginBottom:4}}>💡</div>
            <div style={{fontSize:13,color:"#ffbb00",fontWeight:800,marginBottom:4}}>¡La próxima pagá en efectivo!</div>
            <div style={{fontSize:11,color:"#ff9900",fontWeight:600,marginBottom:6}}>Hubieras sumado <strong style={{fontSize:14,color:"#ffdd00"}}>+{receipt.ptsE} pts extra</strong> pagando en efectivo</div>
            <div style={{background:"#1a0a00",borderRadius:7,padding:"6px 10px",fontSize:10,color:"#cc7700"}}>
              💰 Efectivo = <span style={{color:"#ffbb00",fontWeight:800}}>puntos x2</span> · ¡El doble de beneficios!
            </div>
          </div>}
        </div>}
        <div style={{display:"flex",gap:9}}>
          <Btn v="cy" sx={{flex:1,justifyContent:"center",fontSize:12}} onClick={printReceipt}><Ic n="prt" s={14}/>Imprimir Recibo</Btn>
          <Btn v="g" sx={{flex:1,justifyContent:"center",fontSize:12}} onClick={()=>{setCart([]);setCid("");setCliQ("");setPay("");setPay2("");setMixedMode(false);setCashAmount("");setDate(todayStr());setQ("");setCatF("Todas");setExpandedId(null);setUsePts(false);setPtsIn(0);setReceipt(null);}}><Ic n="plus" s={14}/>Nueva Venta</Btn>
        </div>
      </Card>
    </div>
  );

  return(
    <div className="fade" style={{display:"grid",gridTemplateColumns:"1fr 310px",gap:16,height:"calc(100vh - 44px)"}}>
      <div style={{overflow:"auto"}}>
        <h1 style={{fontSize:18,fontWeight:800,margin:"0 0 14px"}}>Nueva Venta {session?.local&&<span style={{fontSize:12,color:"#00d4ff",fontWeight:400}}>· {session.local}</span>}</h1>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:9,marginBottom:10}}>
          <div style={{position:"relative"}}>
            <Lbl t="Cliente"/>
            <div style={{position:"relative"}}>
              <Inp placeholder="Buscar..." value={cliQ} onChange={(e)=>{setCliQ(e.target.value);setCid("");setShowCliList(true);}} onFocus={()=>setShowCliList(true)} sx={{paddingLeft:34,color:"#ffffff",border:"2px solid #ff2222"}}/>
              <span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",opacity:.7}}><Ic n="srch" s={13}/></span>
            </div>
            {showCliList&&cliQ&&filteredClients.length>0&&(
              <div style={{position:"absolute",top:"100%",left:0,right:0,background:"#060f1a",border:"1px solid #192a38",borderRadius:7,zIndex:100,maxHeight:200,overflowY:"auto",boxShadow:"0 12px 32px rgba(0,0,0,.7)"}}>
                {filteredClients.map((c)=>(<div key={c.id} onClick={()=>selectClient(c)} style={{padding:"9px 13px",cursor:"pointer",borderBottom:"1px solid #192a3820",fontSize:12}} onMouseEnter={(e)=>e.currentTarget.style.background="#0b1825"} onMouseLeave={(e)=>e.currentTarget.style.background="transparent"}><div style={{fontWeight:700,color:"#ffffff"}}>{c.name}</div><div style={{fontSize:10,color:"#ffffff"}}>DNI:{c.dni} · {c.pts}pts</div></div>))}
              </div>
            )}
            {cid&&client&&<div style={{fontSize:10,color:"#00cc55",marginTop:3}}>✓ {client.name} · {client.pts} pts</div>}
          </div>
          <div>
            <Lbl t="Pago"/>
            <div style={{display:"flex",gap:5,marginBottom:5}}>
              <Sel value={pay} onChange={(e)=>{setPay(e.target.value);if(e.target.value!=="efectivo"){setMixedMode(false);setCashAmount("");}}} sx={{flex:1,border:"2px solid #ff2222"}}>
                <option value="" disabled>— Seleccioná —</option>
                <option value="efectivo">💵 Efectivo</option>
                <option value="debito">💳 Tarjeta Débito</option>
                <option value="credito">💳 Tarjeta Crédito</option>
                <option value="QR">📱 QR</option>
              </Sel>
              {pay==="efectivo"&&<button onClick={()=>{setMixedMode(!mixedMode);setCashAmount("");setPay2("");}} style={{background:mixedMode?"#082244":"transparent",border:`1px solid ${mixedMode?"#3388ff":"#192a38"}`,color:mixedMode?"#3388ff":"#2a3d50",borderRadius:6,padding:"0 8px",cursor:"pointer",fontFamily:"inherit",fontSize:9,fontWeight:700,whiteSpace:"nowrap"}}>+ 2do medio</button>}
            </div>
            {/* Selector de cuotas para crédito */}
            {pay==="credito"&&<>
              <div style={{display:"flex",gap:5,marginBottom:4,flexWrap:"wrap"}}>
                {[...Array(6)].map((_,i)=>{
                  const n=String(i+1);
                  const minCuotas=parseInt(cuotasConfig?.minLocal?.[session?.local||""]||"2");
                  if(i+1<minCuotas) return null;
                  const pct=parseFloat(cuotasConfig?.interes?.[n])||0;
                  const sel=cuotas===n;
                  return(
                    <button key={n} onClick={()=>setCuotas(n)}
                      style={{padding:"5px 10px",borderRadius:6,border:`2px solid ${sel?"#cc44ff":"#192a38"}`,background:sel?"#100a1a":"transparent",color:sel?"#cc44ff":"#ffffff",cursor:"pointer",fontFamily:"inherit",fontSize:10,fontWeight:sel?800:400}}>
                      {n}c{pct>0?` +${pct}%`:" sin int."}
                    </button>
                  );
                })}
              </div>
              {cuotas&&subtotalSinInteres>0&&<div style={{background:"#100a1a",border:"1px solid #cc44ff44",borderRadius:7,padding:"8px 10px",marginBottom:4,fontSize:11}}>
                <div style={{display:"flex",justifyContent:"space-between"}}><span style={{color:"#ffffff"}}>Subtotal:</span><span style={{color:"#ffffff"}}>{fmtM(subtotalSinInteres)}</span></div>
                {montoInteres>0&&<div style={{display:"flex",justifyContent:"space-between"}}><span style={{color:"#ff9900"}}>Interés ({interesPct}%):</span><span style={{color:"#ff9900"}}>+{fmtM(montoInteres)}</span></div>}
                <div style={{display:"flex",justifyContent:"space-between",fontWeight:800,borderTop:"1px solid #cc44ff33",marginTop:4,paddingTop:4}}><span style={{color:"#ffffff"}}>TOTAL:</span><span style={{color:"#cc44ff",fontSize:14}}>{fmtM(total)}</span></div>
                <div style={{display:"flex",justifyContent:"space-between",marginTop:2}}><span style={{color:"#ffffff"}}>{cuotas} cuota{parseInt(cuotas)>1?"s":""} de:</span><span style={{color:"#cc44ff",fontWeight:800}}>{fmtM(valorCuota)}</span></div>
              </div>}
              {!cuotas&&<div style={{fontSize:9,color:"#ff6666",marginBottom:3}}>Seleccioná la cantidad de cuotas</div>}
            </>}
            {mixedMode&&pay==="efectivo"&&<div style={{display:"flex",gap:5,marginBottom:4}}>
              <Sel value={pay2} onChange={(e)=>setPay2(e.target.value)} sx={{flex:1,fontSize:11}}>
                <option value="" disabled>2do medio...</option>
                <option value="debito">💳 Débito</option>
                <option value="QR">📱 QR</option>
              </Sel>
              <Inp type="number" placeholder="$ efectivo" value={cashAmount} onChange={(e)=>setCashAmount(e.target.value)} sx={{width:90,fontSize:11}}/>
            </div>}
            {mixedMode&&cashAmount&&pay2&&total>0&&<div style={{fontSize:9,color:"#3388ff",marginBottom:3}}>Efectivo: {fmtM(parseFloat(cashAmount||"0"))} · {pay2}: {fmtM(Math.max(0,total-parseFloat(cashAmount||"0")))}</div>}
            {!pay&&<div style={{fontSize:9,color:"#ff6666",marginTop:3}}>Requerido</div>}
            {hasEfectivo&&<div style={{fontSize:9,color:"#ff9900",marginTop:2,display:"flex",alignItems:"center",gap:4}}><Ic n="star" s={10} c="#ff9900"/>Puntos x2 por efectivo</div>}
          </div>
          <div><Lbl t="Fecha"/><Inp type="date" value={date} onChange={(e)=>setDate(e.target.value)}/></div>
        </div>
        <div style={{display:"flex",gap:9,marginBottom:10}}>
          <div style={{flex:1,position:"relative"}}>
            <Inp placeholder="Buscar por nombre o código..." value={q} onChange={(e)=>setQ(e.target.value)} sx={{paddingLeft:34,color:"#ffffff",border:"2px solid #ff2222"}}/>
            <span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",opacity:.7}}><Ic n="srch" s={13}/></span>
          </div>
          <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>{["Todas",...CATEGORIES].map(c=>{const[,,tx,em]=CAT_STYLE[c]||["","","#6a8090",""];const active=catF===c;const isTodas=c==="Todas";return<button key={c} onClick={()=>setCatF(c)} style={{background:active?(isTodas?"#ffffff":"#0b1825"):"transparent",border:`2px solid ${active?(isTodas?"#ffffff":tx):(isTodas?"#8ab4c8":"#4a6070")}`,color:active?(isTodas?"#030810":tx):"#ffffff",borderRadius:7,padding:"6px 10px",cursor:"pointer",fontFamily:"inherit",fontSize:10,fontWeight:800,transition:"all .15s"}}>{em?`${em} ${c}`:c}</button>;})}</div>
        </div>
        <Card sx={{overflow:"hidden"}}>
          {visible.length===0&&<div style={{padding:20,color:"#ffffff",textAlign:"center",fontSize:12}}>No hay productos</div>}
          {visible.map((p)=>{
            const[,,,catEm]=CAT_STYLE[p.cat]||["","","#fff",""];
            const expanded=expandedId===p.id;
            return(
              <div key={p.id} style={{borderBottom:"1px solid #192a3820"}}>
                <div onClick={()=>setExpandedId(expanded?null:p.id)} style={{display:"flex",alignItems:"center",padding:"10px 14px",cursor:"pointer",background:expanded?"#051626":"transparent",transition:"background .15s"}}
                  onMouseEnter={(e)=>{if(!expanded)e.currentTarget.style.background="#06111e"}}
                  onMouseLeave={(e)=>{if(!expanded)e.currentTarget.style.background="transparent"}}>
                  <div style={{flex:1,display:"flex",alignItems:"center",gap:10}}>
                    <div style={{fontSize:18,lineHeight:1}}>{catEm}</div>
                    <div>
                      <div style={{fontSize:12,fontWeight:700,color:"#ffffff"}}>{p.name}{p.code&&<span style={{marginLeft:8,fontFamily:"monospace",fontSize:10,color:"#ffffff",fontWeight:400}}>#{p.code}</span>}</div>
                      <div style={{fontSize:11,color:"#ffffff",marginTop:1}}>{p.cat} · <span style={{color:"#00cc55",fontWeight:800,fontSize:14}}>{p.unit==="kg"?`$${p.pricePerKg}/kg`:`$${p.unitPrice}/u`}</span>{p.unit==="kg"&&p.bulkWeight>0&&<span style={{color:"#ff2222",fontWeight:700,fontSize:13,marginLeft:8}}>| Bulto: ${p.bulkPrice} · {fmtW(p.bulkWeight)}</span>}</div>
                    </div>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    {isAdmin&&<span style={{fontSize:11,fontWeight:700,color:p.stk<0?"#ff4444":p.stk<=p.min?"#ff9900":"#2a3d50"}}>{p.unit==="kg"?fmtW(p.stk):`${p.stk} u`}</span>}
                    <div style={{transform:expanded?"rotate(180deg)":"rotate(0deg)",transition:"transform .2s",color:"#ffffff"}}><Ic n="chev" s={14}/></div>
                  </div>
                </div>
                {expanded&&<div style={{padding:"10px 14px 14px",background:"#040c16",borderTop:"1px solid #192a3820"}}>
                  <ProdCardInline p={p} onAdd={(prod,type,val)=>{addToCart(prod,type,val);}}/>
                </div>}
              </div>
            );
          })}
        </Card>
      </div>
      <Card sx={{display:"flex",flexDirection:"column",overflow:"hidden",position:"sticky",top:0,maxHeight:"calc(100vh - 44px)"}}>
        <div style={{padding:"13px 15px",borderBottom:"1px solid #192a38",flexShrink:0}}>
          <div style={{fontSize:8,fontWeight:700,letterSpacing:2.5,color:"#ffffff",textTransform:"uppercase",marginBottom:4}}>Carrito · {cart.length} ítems</div>
          <div style={{fontSize:24,fontWeight:800,color:"#00cc55"}}>{fmtM(total)}</div>
          {disc>0&&<div style={{fontSize:10,color:"#ff9900",marginTop:2}}>−{fmtM(disc)} desc.</div>}
        </div>
        <div style={{flex:1,overflow:"auto"}}>
          {!cart.length&&<div style={{padding:22,color:"#ffffff",textAlign:"center",fontSize:11}}>Seleccioná productos</div>}
          {cart.map((it)=>(<div key={it.key} style={{padding:"8px 13px",borderBottom:"1px solid #192a3814",display:"flex",justifyContent:"space-between",alignItems:"center",gap:7}}><div style={{flex:1,minWidth:0}}><div style={{fontSize:11,fontWeight:700,color:"#ffffff",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{it.name}</div><div style={{display:"flex",gap:5,marginTop:2}}><Chip t={it.type}/><span style={{fontSize:9,color:"#ffffff"}}>{it.type==="unidad"?`${it.qty} u`:it.unitDisplay}</span></div></div><div style={{display:"flex",alignItems:"center",gap:5,flexShrink:0}}><span style={{fontWeight:800,color:"#00cc55",fontSize:12}}>{fmtM(it.sub)}</span><button onClick={()=>setCart((p)=>p.filter((i)=>i.key!==it.key))} style={{background:"none",border:"none",color:"#ff4444",cursor:"pointer",fontSize:18,padding:0,lineHeight:1}}>×</button></div></div>))}
        </div>
        {client&&client.pts>0&&(
          <div style={{padding:"9px 13px",borderTop:"1px solid #192a38",background:"#030e06",flexShrink:0}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
              <div style={{display:"flex",alignItems:"center",gap:5}}><Ic n="star" s={12} c="#ff9900"/><span style={{fontSize:11,color:"#ff9900",fontWeight:700}}>{client.pts} pts</span></div>
              <label style={{display:"flex",alignItems:"center",gap:5,cursor:"pointer"}}><input type="checkbox" checked={usePts} onChange={(e)=>{setUsePts(e.target.checked);if(!e.target.checked)setPtsIn(0);}} style={{accentColor:"#ff9900"}}/><span style={{fontSize:10,color:"#ffffff"}}>Canjear</span></label>
            </div>
            {usePts&&<div style={{display:"flex",gap:7,alignItems:"center"}}><Inp type="number" min={0} max={client.pts} value={ptsIn} onChange={(e)=>setPtsIn(Math.min(parseInt(e.target.value)||0,client.pts))} sx={{width:72}}/><span style={{fontSize:9,color:"#ffffff"}}>= {fmtM((Math.min(parseInt(String(ptsIn))||0,client.pts)*POINT_VALUE))}</span></div>}
          </div>
        )}
        {client&&<div style={{padding:"5px 13px",background:"#02090e",flexShrink:0,fontSize:9,color:"#ffffff",display:"flex",justifyContent:"space-between"}}><span>Genera:</span><span style={{color:"#ff9900",fontWeight:700}}>+{ptsE} pts{pay==="efectivo"&&<span style={{color:"#ffbb00"}}> ★x2</span>}</span></div>}
        <div style={{padding:"11px 13px",borderTop:"1px solid #192a38",flexShrink:0}}>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:11,marginBottom:4}}><span style={{color:"#ffffff"}}>Subtotal</span><span>{fmtM(sub)}</span></div>
          {disc>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:11,marginBottom:4,color:"#ff9900"}}><span>Desc.</span><span>−{fmtM(disc)}</span></div>}
          <div style={{display:"flex",justifyContent:"space-between",fontWeight:800,fontSize:14,marginBottom:12}}><span style={{color:"#ffffff"}}>TOTAL</span><span style={{color:"#00cc55"}}>{fmtM(total)}</span></div>
          <Btn v="g" sx={{width:"100%",justifyContent:"center",fontSize:12}} onClick={confirm} disabled={saving}>
            {saving?<><Ic n="spin" s={13}/>Guardando...</>:<><Ic n="ok" s={13}/>Confirmar y Cobrar</>}
          </Btn>
        </div>
      </Card>
    </div>
  );
}

function ProdCardInline({p,onAdd}) {
  const isKg=p.unit==="kg";
  const[granelMonto,setGranelMonto]=useState("");
  const[granelKg,setGranelKg]=useState("");
  const[bultoQty,setBultoQty]=useState(1);
  const[unitQty,setUnitQty]=useState(1);
  const kgPorMonto=isKg&&p.pricePerKg>0&&granelMonto?parseFloat(granelMonto)/p.pricePerKg:0;
  const montoPorKg=isKg&&p.pricePerKg>0&&granelKg?parseFloat(granelKg)*p.pricePerKg:0;

  const handleAddPesos=()=>{
    const val=parseFloat(granelMonto);
    if(!val||val<=0) return;
    onAdd(p,"granel",val);
    setGranelMonto("");
  };
  const handleAddKg=(kg)=>{
    onAdd(p,"granel_kg",kg);
    setGranelKg("");
  };

  return(
    <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
      {isKg&&<>
        <div style={{background:"#020e06",border:"1px solid #00882220",borderRadius:7,padding:"10px 12px",flex:1,minWidth:200}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:10,alignItems:"center"}}>
            <Chip t="granel"/><span style={{color:"#00cc55",fontWeight:700,fontSize:10}}>{fmtM(p.pricePerKg)}/kg</span>
          </div>

          {/* PESOS */}
          <div style={{marginBottom:10}}>
            <div style={{fontSize:8,fontWeight:700,letterSpacing:1.5,color:"#ffffff",textTransform:"uppercase",marginBottom:5}}>$ Pesos</div>
            {kgPorMonto>0&&<div style={{background:"#060f1a",borderRadius:5,padding:"2px 8px",marginBottom:5,fontSize:10,color:"#00cc55",fontWeight:700}}>${granelMonto} = {fmtW(kgPorMonto)}</div>}
            <div style={{display:"flex",gap:6,alignItems:"center"}}>
              <div style={{position:"relative",flex:1}}>
                <span style={{position:"absolute",left:8,top:"50%",transform:"translateY(-50%)",fontSize:11,color:"#ffffff",fontWeight:700,pointerEvents:"none"}}>$</span>
                <input type="number" min="1" placeholder="Importe..." value={granelMonto}
                  onChange={(e)=>setGranelMonto(e.target.value)}
                  onKeyDown={(e)=>e.key==="Enter"&&handleAddPesos()}
                  style={{width:"100%",fontSize:13,background:"#060f1a",border:"1px solid #192a38",color:"#ffffff",padding:"7px 8px 7px 20px",borderRadius:6,fontFamily:"inherit",outline:"none",boxSizing:"border-box"}}/>
              </div>
              <Btn v="g" sx={{padding:"6px 12px",fontSize:9,flexShrink:0}} onClick={handleAddPesos} disabled={!granelMonto}>+ Ag.</Btn>
            </div>
          </div>

          {/* Divisor */}
          <div style={{height:1,background:"#192a38",marginBottom:10}}/>

          {/* KG */}
          <div>
            <div style={{fontSize:8,fontWeight:700,letterSpacing:1.5,color:"#ffffff",textTransform:"uppercase",marginBottom:5}}>Kilogramos</div>
            {montoPorKg>0&&<div style={{background:"#060f1a",borderRadius:5,padding:"2px 8px",marginBottom:5,fontSize:10,color:"#00d4ff",fontWeight:700}}>{fmtW(parseFloat(granelKg)||0)} = {fmtM(montoPorKg)}</div>}
            {/* Botones rápidos */}
            <div style={{display:"flex",gap:5,marginBottom:7}}>
              {[0.5,1,2].map(kg=>(
                <button key={kg} onClick={()=>handleAddKg(kg)}
                  style={{flex:1,padding:"7px 4px",borderRadius:6,border:"1px solid #00d4ff44",background:"#021520",color:"#00d4ff",cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:800,transition:"all .15s"}}
                  onMouseEnter={(e)=>{e.currentTarget.style.background="#032a30";e.currentTarget.style.borderColor="#00d4ff"}}
                  onMouseLeave={(e)=>{e.currentTarget.style.background="#021520";e.currentTarget.style.borderColor="#00d4ff44"}}>
                  {kg===0.5?"½ kg":`${kg} kg`}
                </button>
              ))}
            </div>
            {/* Campo libre */}
            <div style={{display:"flex",gap:6,alignItems:"center"}}>
              <input type="number" min="0.1" step="0.1" placeholder="Otro kg..." value={granelKg}
                onChange={(e)=>setGranelKg(e.target.value)}
                onKeyDown={(e)=>e.key==="Enter"&&granelKg&&handleAddKg(parseFloat(granelKg))}
                style={{flex:1,fontSize:12,background:"#060f1a",border:"1px solid #192a38",color:"#ffffff",padding:"6px 8px",borderRadius:6,fontFamily:"inherit",outline:"none"}}/>
              <span style={{fontSize:9,color:"#ffffff",flexShrink:0}}>kg</span>
              <Btn v="cy" sx={{padding:"6px 10px",fontSize:9,flexShrink:0}} onClick={()=>granelKg&&handleAddKg(parseFloat(granelKg))} disabled={!granelKg}>+ Ag.</Btn>
            </div>
          </div>
        </div>

        {p.bulkWeight>0&&<div style={{background:"#02060e",border:"1px solid #2266ee20",borderRadius:7,padding:"8px 10px",minWidth:160,flex:"0 0 auto"}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:4,alignItems:"center"}}><Chip t="bulto"/><span style={{color:"#ff2222",fontWeight:700,fontSize:10}}>${p.bulkPrice} · {fmtW(p.bulkWeight)}</span></div>
          <div style={{display:"flex",gap:5,alignItems:"center"}}><input type="number" min="1" value={bultoQty} onChange={(e)=>setBultoQty(e.target.value)} style={{width:52,background:"#030810",border:"1px solid #192a38",color:"#ffffff",padding:"4px 7px",borderRadius:5,fontFamily:"inherit",fontSize:11,outline:"none"}}/><span style={{fontSize:9,color:"#ffffff"}}>bultos</span><Btn v="b" sx={{flex:1,justifyContent:"center",fontSize:9,padding:"4px 6px"}} onClick={()=>onAdd(p,"bulto",parseInt(String(bultoQty))||1)}>+ Ag.</Btn></div>
        </div>}
      </>}
      {!isKg&&<div style={{background:"#080310",border:"1px solid #aa44ff20",borderRadius:7,padding:"8px 10px",minWidth:180,flex:1}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:4,alignItems:"center"}}><Chip t="unidad"/><span style={{color:"#cc44ff",fontWeight:700,fontSize:10}}>{fmtM((p.unitPrice||0))}/u</span></div>
        <div style={{display:"flex",gap:5,alignItems:"center"}}><input type="number" min="1" value={unitQty} onChange={(e)=>setUnitQty(e.target.value)} style={{width:52,background:"#030810",border:"1px solid #192a38",color:"#ffffff",padding:"4px 7px",borderRadius:5,fontFamily:"inherit",fontSize:11,outline:"none"}}/><span style={{fontSize:9,color:"#ffffff"}}>u</span><Btn v="pu" sx={{flex:1,justifyContent:"center",fontSize:9,padding:"4px 6px"}} onClick={()=>onAdd(p,"unidad",parseInt(String(unitQty))||1)}>+ Ag.</Btn></div>
      </div>}
    </div>
  );
}

function History({sales,clients,users,isAdmin,notify,loadAll,session}) {
  const PAGE=50;
  const[rows,setRows]=useState([]);
  const[total,setTotal]=useState(0);
  const[page,setPage]=useState(0);
  const[loading,setLoading]=useState(false);
  const[q,setQ]=useState("");
  const[pf,setPf]=useState("todos");
  const[localF,setLocalF]=useState("todos");
  const[vendF,setVendF]=useState("todos");
  const[dateFrom,setDateFrom]=useState("");
  const[dateTo,setDateTo]=useState("");
  const[det,setDet]=useState(null);
  const[confirmDel,setConfirmDel]=useState(null);
  const[editPay,setEditPay]=useState(null);
  const[newPay,setNewPay]=useState("");
  const[savingPay,setSavingPay]=useState(false);

  const localeNames=[...new Set(sales.map(s=>s.localName).filter(Boolean))].sort();
  const vendedores=users.filter(u=>u.role==="vendedor");

  const fetchRows=useCallback(async(pg=0)=>{
    setLoading(true);
    try{
      let query=sb.from("gp_sales").select("*",{count:"exact"});
      if(!isAdmin){query=query.eq("uid",session?.id).eq("date",todayStr());}
      if(pf!=="todos") query=query.eq("pay",pf);
      if(localF!=="todos") query=query.eq("local_name",localF);
      if(vendF!=="todos") query=query.eq("uid",vendF);
      if(dateFrom) query=query.gte("date",dateFrom);
      if(dateTo) query=query.lte("date",dateTo);
      query=query.order("id",{ascending:false}).range(pg*PAGE,(pg+1)*PAGE-1);
      const{data,count,error}=await query;
      if(!error){
        setRows((data||[]).map(mapSale));
        setTotal(count||0);
        setPage(pg);
      }
    }catch(e){}
    setLoading(false);
  },[pf,localF,vendF,dateFrom,dateTo,isAdmin,session]);

  useEffect(()=>{fetchRows(0);},[fetchRows]);

  // Client search filter (local, since clients are in memory)
  const filtered=q.trim()
    ?rows.filter(s=>{
        const cl=clients.find(c=>c.id===s.cid);
        return cl?.name?.toLowerCase().includes(q.toLowerCase());
      })
    :rows;

  const delSale=async(id)=>{
    await sb.from("gp_sales").delete().eq("id",id);
    notify("Venta eliminada");setConfirmDel(null);
    fetchRows(page);loadAll();
  };

  const doEditPay=async()=>{
    if(!newPay||newPay===editPay?.currentPay){notify("Seleccioná un medio diferente","err");return;}
    setSavingPay(true);
    try{
      await sb.from("gp_sales").update({pay:newPay}).eq("id",editPay.saleId);
      notify("Medio de pago actualizado");
      setEditPay(null);setNewPay("");
      if(det) setDet(prev=>({...prev,pay:newPay}));
      fetchRows(page);
    }catch(e){notify("Error","err");}
    setSavingPay(false);
  };

  const totalPages=Math.ceil(total/PAGE);

  return(
    <div className="fade">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
        <div><h1 style={{fontSize:18,fontWeight:800,margin:0}}>Ventas</h1>
          <p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>{total.toLocaleString("es-AR")} REGISTROS · {isAdmin?"TODAS LAS VENTAS":"MIS VENTAS"}</p>
        </div>
        <Btn v="gh" sx={{padding:"5px 12px",fontSize:10}} onClick={()=>fetchRows(page)}><Ic n="trend" s={12}/>Actualizar</Btn>
      </div>

      {/* Filtros */}
      <Card sx={{padding:"10px 14px",marginBottom:12}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr 1fr 1fr",gap:8,alignItems:"end"}}>
          <div><Lbl t="Buscar cliente"/><Inp placeholder="Nombre..." value={q} onChange={(e)=>setQ(e.target.value)}/></div>
          <div><Lbl t="Medio de pago"/>
            <Sel value={pf} onChange={(e)=>{setPf(e.target.value);setPage(0);}}>
              <option value="todos">Todos</option>
              {PAY_OPTS.map(m=><option key={m}>{m}</option>)}
            </Sel>
          </div>
          {isAdmin&&<div><Lbl t="Local"/>
            <Sel value={localF} onChange={(e)=>{setLocalF(e.target.value);setPage(0);}}>
              <option value="todos">Todos</option>
              {localeNames.map(l=><option key={l}>{l}</option>)}
            </Sel>
          </div>}
          {isAdmin&&<div><Lbl t="Vendedor"/>
            <Sel value={vendF} onChange={(e)=>{setVendF(e.target.value);setPage(0);}}>
              <option value="todos">Todos</option>
              {vendedores.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
            </Sel>
          </div>}
          <div><Lbl t="Desde"/><Inp type="date" value={dateFrom} onChange={(e)=>{setDateFrom(e.target.value);setPage(0);}}/></div>
          <div><Lbl t="Hasta"/><Inp type="date" value={dateTo} onChange={(e)=>{setDateTo(e.target.value);setPage(0);}}/></div>
        </div>
        {(pf!=="todos"||localF!=="todos"||vendF!=="todos"||dateFrom||dateTo)&&
          <Btn v="gh" sx={{marginTop:8,padding:"3px 10px",fontSize:9}} onClick={()=>{setPf("todos");setLocalF("todos");setVendF("todos");setDateFrom("");setDateTo("");}}>Limpiar filtros</Btn>}
      </Card>

      {/* Tabla */}
      <Card sx={{overflow:"hidden"}}>
        <div style={{padding:"8px 14px",borderBottom:"1px solid #192a38",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{fontSize:9,color:"#ffffff",letterSpacing:1}}>
            {loading?"Cargando...":`Mostrando ${page*PAGE+1}–${Math.min((page+1)*PAGE,total)} de ${total.toLocaleString("es-AR")} ventas`}
          </span>
          <div style={{display:"flex",gap:6,alignItems:"center"}}>
            <Btn v="gh" sx={{padding:"3px 8px",fontSize:9}} disabled={page===0} onClick={()=>fetchRows(page-1)}>← Ant.</Btn>
            <span style={{fontSize:10,color:"#ffffff"}}>{page+1} / {totalPages||1}</span>
            <Btn v="gh" sx={{padding:"3px 8px",fontSize:9}} disabled={page>=totalPages-1} onClick={()=>fetchRows(page+1)}>Sig. →</Btn>
          </div>
        </div>
        <table>
          <thead><tr><th>Fecha</th><th>Cliente</th><th>Total</th><th>Pago</th><th>Pts</th>{isAdmin&&<><th>Local</th><th>Vendedor</th></>}<th></th></tr></thead>
          <tbody>
            {filtered.map(s=>{
              const cl=clients.find(c=>c.id===s.cid);
              const us=users.find(u=>u.id===s.uid);
              return(<tr key={s.id} style={{cursor:"pointer"}} onClick={()=>setDet(s)}>
                <td style={{fontSize:11}}>{s.date}<span style={{color:"#00d4ff",marginLeft:4,fontSize:9}}>{new Date(s.id).toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit",hour12:false})}</span></td>
                <td style={{fontWeight:700,color:"#ffffff"}}>{cl?.name||"—"}</td>
                <td style={{color:"#00cc55",fontWeight:800}}>{fmtM(s.total)}</td>
                <td><Chip t={s.pay}/></td>
                <td style={{color:"#ff9900",fontSize:11}}>{s.ptsE>0?`+${s.ptsE}`:"-"}</td>
                {isAdmin&&<><td style={{color:"#00d4ff",fontSize:11}}>{s.localName||"—"}</td><td style={{color:"#ffffff",fontSize:11}}>{us?.name||"—"}</td></>}
                <td onClick={(e)=>e.stopPropagation()}>
                  {isAdmin&&<Btn v="r" sx={{padding:"2px 6px",fontSize:9}} onClick={()=>setConfirmDel(s)}><Ic n="del" s={11}/></Btn>}
                </td>
              </tr>);
            })}
            {filtered.length===0&&!loading&&<tr><td colSpan={isAdmin?8:6} style={{textAlign:"center",padding:20,color:"#ffffff"}}>Sin resultados</td></tr>}
          </tbody>
        </table>
        <div style={{padding:"8px 14px",borderTop:"1px solid #192a38",display:"flex",justifyContent:"flex-end",gap:6}}>
          <Btn v="gh" sx={{padding:"3px 8px",fontSize:9}} disabled={page===0} onClick={()=>fetchRows(page-1)}>← Anterior</Btn>
          <Btn v="gh" sx={{padding:"3px 8px",fontSize:9}} disabled={page>=totalPages-1} onClick={()=>fetchRows(page+1)}>Siguiente →</Btn>
        </div>
      </Card>

      {/* Modal detalle */}
      {det&&(<Modal close={()=>setDet(null)} w={440}><div style={{padding:22}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:14}}>
          <h2 style={{margin:0,fontSize:15,fontWeight:800}}>Detalle #{String(det.id).slice(-6)}</h2>
          <div style={{display:"flex",gap:6}}>
            {isAdmin&&<Btn v="or" sx={{padding:"3px 10px",fontSize:9}} onClick={()=>{setEditPay({saleId:det.id,currentPay:det.pay});setNewPay(det.pay);}}><Ic n="edit" s={11}/>Editar pago</Btn>}
            <Btn v="gh" sx={{padding:"3px 8px"}} onClick={()=>setDet(null)}><Ic n="x" s={13}/></Btn>
          </div>
        </div>
        <div style={{fontSize:10,color:"#ffffff",marginBottom:12}}>
          {det.date}<span style={{color:"#00d4ff",marginLeft:6}}>{new Date(det.id).toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit",hour12:false})}</span> · <Chip t={det.pay}/>{det.localName&&<span style={{color:"#00d4ff",marginLeft:6}}>📍{det.localName}</span>}
        </div>
        <div style={{marginBottom:12}}>
          {(det.items||[]).map((it,i)=>(
            <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid #192a3820",fontSize:12}}>
              <span style={{color:"#ffffff"}}>{it.name} <span style={{color:"#ffffff",fontSize:10}}>{it.unitDisplay||""}</span></span>
              <span style={{color:"#00cc55",fontWeight:700}}>{fmtM(it.sub)}</span>
            </div>
          ))}
        </div>
        {det.disc>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"#ff9900",marginBottom:4}}><span>Descuento puntos</span><span>−{fmtM(det.disc)}</span></div>}
        <div style={{display:"flex",justifyContent:"space-between",fontWeight:900,fontSize:15,borderTop:"1px solid #192a38",paddingTop:8}}><span style={{color:"#ffffff"}}>TOTAL</span><span style={{color:"#00cc55"}}>{fmtM(det.total)}</span></div>
        {det.ptsE>0&&<div style={{fontSize:10,color:"#ff9900",marginTop:6}}>+{det.ptsE} pts generados</div>}
        {det.ptsUs>0&&<div style={{fontSize:10,color:"#ff9900"}}>−{det.ptsUs} pts usados</div>}
        {isAdmin&&<div style={{marginTop:12,display:"flex",gap:8,justifyContent:"flex-end"}}>
          <Btn v="r" sx={{padding:"4px 10px",fontSize:10}} onClick={()=>{setDet(null);setConfirmDel(det);}}><Ic n="del" s={12}/>Eliminar</Btn>
        </div>}
      </div></Modal>)}

      {editPay&&<Modal close={()=>setEditPay(null)} w={380}><div style={{padding:22}}>
        <h2 style={{margin:"0 0 14px",fontSize:15,fontWeight:800}}>Editar Medio de Pago</h2>
        <div style={{background:"#040c16",borderRadius:8,padding:"10px 14px",marginBottom:14,fontSize:11}}>
          <div style={{color:"#ffffff",marginBottom:4}}>Venta #{String(editPay.saleId).slice(-6)}</div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>Pago actual: <Chip t={editPay.currentPay}/></div>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:16}}>
          {PAY_OPTS.map(opt=>(
            <label key={opt} style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer",padding:"8px 12px",borderRadius:7,background:newPay===opt?"#021408":"#060f1a",border:`1px solid ${newPay===opt?"#00cc55":"#192a38"}`}}>
              <input type="radio" checked={newPay===opt} onChange={()=>setNewPay(opt)} style={{accentColor:"#00cc55"}}/>
              <Chip t={opt}/><span style={{fontSize:12,color:"#ffffff"}}>{opt}</span>
            </label>
          ))}
        </div>
        <div style={{display:"flex",gap:9,justifyContent:"flex-end"}}>
          <Btn v="gh" onClick={()=>setEditPay(null)}>Cancelar</Btn>
          <Btn v="or" onClick={doEditPay} disabled={savingPay||!newPay||newPay===editPay.currentPay}>{savingPay?"Guardando...":"Confirmar"}</Btn>
        </div>
      </div></Modal>}

      {confirmDel&&(<Modal close={()=>setConfirmDel(null)} w={380}><div style={{padding:24,textAlign:"center"}}>
        <div style={{fontSize:36,marginBottom:12}}>🗑️</div>
        <h2 style={{margin:"0 0 8px",fontSize:16,fontWeight:800}}>¿Eliminar venta?</h2>
        <p style={{color:"#ffffff",fontSize:13,marginBottom:8}}>Venta <strong>#{String(confirmDel.id).slice(-6)}</strong> · {fmtM(confirmDel.total)}</p>
        <p style={{color:"#ff9900",fontSize:11,marginBottom:20}}>⚠ El stock no se repondrá automáticamente</p>
        <div style={{display:"flex",gap:10,justifyContent:"center"}}>
          <Btn v="gh" onClick={()=>setConfirmDel(null)}>Cancelar</Btn>
          <Btn v="r" onClick={()=>delSale(confirmDel.id)}><Ic n="del" s={13}/>Eliminar</Btn>
        </div>
      </div></Modal>)}
    </div>
  );
}

function Clients({clients,sales,notify,isAdmin,loadAll}) {
  const[modal,setModal]=useState(false);const[form,setForm]=useState(null);const[det,setDet]=useState(null);const[rdm,setRdm]=useState(null);const[rpts,setRpts]=useState(0);const[q,setQ]=useState("");const[confirmDel,setConfirmDel]=useState(null);const[saving,setSaving]=useState(false);
  const openNew=()=>{setForm({name:"",dni:"",phone:"",pts:0,active:true});setModal(true);};
  const openEdit=(c)=>{setForm({...c});setModal(true);};
  const save=async()=>{
    if(!form.name.trim()){notify("Nombre requerido","err");return;}
    if(form.dni&&form.dni.trim()!==""){
      const{data:dup}=await sb.from("gp_clients").select("id,name").eq("dni",form.dni.trim()).neq("id",form.id||0).maybeSingle();
      if(dup){notify(`DNI ya registrado para: ${dup.name}`,"err");return;}
    }
    setSaving(true);
    try{
      if(form.id) await sb.from("gp_clients").update({name:form.name,dni:form.dni,phone:form.phone,pts:form.pts,active:form.active}).eq("id",form.id);
      else await sb.from("gp_clients").insert([{name:form.name,dni:form.dni,phone:form.phone,pts:form.pts||0,active:form.active!==false}]);
      notify(form.id?"Actualizado":"Cliente creado");loadAll();setModal(false);
    }catch(e){notify("Error","err");}
    setSaving(false);
  };
  const doRedeem=async()=>{
    const pts=parseInt(String(rpts))||0;
    if(pts<=0||pts>rdm.pts){notify("Puntos inválidos","err");return;}
    await sb.from("gp_clients").update({pts:rdm.pts-pts}).eq("id",rdm.id);
    notify(`${pts} pts canjeados`);setRdm(null);setRpts(0);loadAll();
  };
  const del=async(id)=>{await sb.from("gp_clients").delete().eq("id",id);notify("Eliminado");setConfirmDel(null);loadAll();};
  const vis=clients.filter((c)=>c.name.toLowerCase().includes(q.toLowerCase())||(c.dni&&c.dni.toLowerCase().includes(q.toLowerCase())));
  return(
    <div className="fade">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}><div><h1 style={{fontSize:18,fontWeight:800,margin:0}}>Clientes</h1><p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>{clients.length} REGISTROS</p></div><Btn v="g" onClick={openNew}><Ic n="plus" s={13}/>Nuevo</Btn></div>
      <div style={{position:"relative",marginBottom:12}}><Inp placeholder="Buscar..." value={q} onChange={(e)=>setQ(e.target.value)} sx={{paddingLeft:34}}/><span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",opacity:.3}}><Ic n="srch" s={13}/></span></div>
      <Card sx={{overflow:"hidden"}}><table><thead><tr><th>Nombre</th><th>DNI</th><th>Teléfono</th><th>Compras</th>{isAdmin&&<th>Facturado</th>}<th>Puntos</th><th></th></tr></thead>
        <tbody>{vis.map((c)=>{const cs=sales.filter((s)=>s.cid===c.id);const tf=cs.reduce((a,b)=>a+b.total,0);return(<tr key={c.id}><td style={{fontWeight:700,color:"#ffffff"}}>{c.name}</td><td style={{color:"#ffffff",fontFamily:"monospace",fontSize:10}}>{c.dni||"—"}</td><td style={{color:"#ffffff"}}>{c.phone||"—"}</td><td>{cs.length}</td>{isAdmin&&<td style={{color:"#00cc55",fontWeight:700}}>{fmtM(tf)}</td>}<td><div style={{display:"flex",alignItems:"center",gap:4}}><Ic n="star" s={11} c="#ff9900"/><span style={{fontWeight:800,color:"#ff9900"}}>{c.pts}</span></div></td><td><div style={{display:"flex",gap:4}}><Btn v="gh" sx={{padding:"3px 6px",fontSize:9}} onClick={()=>setDet(c.id)}><Ic n="eye" s={11}/></Btn><Btn v="gh" sx={{padding:"3px 6px",fontSize:9}} onClick={()=>openEdit(c)}><Ic n="edit" s={11}/></Btn><Btn v="or" sx={{padding:"3px 6px",fontSize:9}} onClick={()=>{setRdm(c);setRpts(0);}}><Ic n="gift" s={11}/></Btn>{isAdmin&&<Btn v="r" sx={{padding:"3px 6px",fontSize:9}} onClick={()=>setConfirmDel(c)}><Ic n="del" s={11}/></Btn>}</div></td></tr>);})}</tbody>
      </table></Card>
      {modal&&form&&(<Modal close={()=>setModal(false)}><div style={{padding:22}}><h2 style={{margin:"0 0 16px",fontSize:15,fontWeight:800}}>{form.id?"Editar":"Nuevo"} Cliente</h2><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11}}><div style={{gridColumn:"1/-1"}}><Lbl t="Nombre"/><Inp value={form.name} onChange={(e)=>setForm((f)=>({...f,name:e.target.value}))} sx={{border:"2px solid #ff2222"}}/></div><div><Lbl t="DNI"/><Inp value={form.dni||""} onChange={(e)=>setForm((f)=>({...f,dni:e.target.value}))} sx={{border:"2px solid #ff2222"}}/></div><div><Lbl t="Teléfono"/><Inp value={form.phone||""} onChange={(e)=>setForm((f)=>({...f,phone:e.target.value}))} sx={{border:"2px solid #ff2222"}}/></div>{form.id&&isAdmin&&<div><Lbl t="Puntos"/><Inp type="number" value={form.pts} onChange={(e)=>setForm((f)=>({...f,pts:parseInt(e.target.value)||0}))} sx={{border:"2px solid #ff2222"}}/></div>}<div style={{display:"flex",alignItems:"center",gap:8}}><input type="checkbox" checked={form.active!==false} onChange={(e)=>setForm((f)=>({...f,active:e.target.checked}))} style={{accentColor:"#00cc55"}}/><span style={{fontSize:12,color:"#ffffff"}}>Activo</span></div></div><div style={{display:"flex",gap:9,marginTop:16,justifyContent:"flex-end"}}><Btn v="gh" onClick={()=>setModal(false)}>Cancelar</Btn><Btn v="g" onClick={save} disabled={saving}>{saving?"Guardando...":"Guardar"}</Btn></div></div></Modal>)}
      {confirmDel&&(<Modal close={()=>setConfirmDel(null)} w={380}><div style={{padding:24,textAlign:"center"}}><div style={{fontSize:36,marginBottom:12}}>⚠️</div><h2 style={{margin:"0 0 8px",fontSize:16,fontWeight:800}}>¿Eliminar?</h2><p style={{color:"#ffffff",fontSize:13,marginBottom:20}}><strong style={{color:"#ffffff"}}>{confirmDel.name}</strong></p><div style={{display:"flex",gap:10,justifyContent:"center"}}><Btn v="gh" onClick={()=>setConfirmDel(null)}>Cancelar</Btn><Btn v="r" onClick={()=>del(confirmDel.id)}><Ic n="del" s={13}/>Eliminar</Btn></div></div></Modal>)}
      {det&&(()=>{const c=clients.find((x)=>x.id===det);const cs=sales.filter((s)=>s.cid===det);const tf=cs.reduce((a,b)=>a+b.total,0);return(<Modal close={()=>setDet(null)} w={460}><div style={{padding:22}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:14}}><h2 style={{margin:0,fontSize:16,fontWeight:800}}>{c?.name}</h2><Btn v="gh" sx={{padding:"3px 8px"}} onClick={()=>setDet(null)}><Ic n="x" s={13}/></Btn></div><div style={{background:"#020e06",border:"1px solid #00882220",borderRadius:9,padding:"12px 14px",marginBottom:13,display:"flex",justifyContent:"space-between"}}><div style={{display:"flex",alignItems:"center",gap:8}}><Ic n="star" s={22} c="#ff9900"/><div><div style={{fontSize:22,fontWeight:800,color:"#ff9900"}}>{c?.pts}</div><div style={{fontSize:8,color:"#ffffff"}}>PUNTOS</div></div></div>{isAdmin&&<div style={{textAlign:"right"}}><div style={{fontSize:13,color:"#00cc55",fontWeight:700}}>{fmtM(tf)}</div><div style={{fontSize:8,color:"#ffffff"}}>total</div></div>}</div><div style={{fontSize:11,color:"#ffffff",marginBottom:8}}>{c?.phone&&<div>📞 {c.phone}</div>}{c?.dni&&<div>DNI: {c.dni}</div>}</div><div style={{maxHeight:200,overflowY:"auto"}}>{cs.map((s)=>(<div key={s.id} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #192a3814"}}><div><div style={{fontSize:11,color:"#ffffff",fontWeight:600}}>{s.date}</div><Chip t={s.pay}/></div><div style={{textAlign:"right"}}>{isAdmin&&<div style={{fontWeight:800,color:"#00cc55"}}>{fmtM(s.total)}</div>}</div></div>))}</div></div></Modal>);})()}
      {rdm&&(<Modal close={()=>setRdm(null)} w={340}><div style={{padding:22}}><h2 style={{margin:"0 0 14px",fontSize:15,fontWeight:800}}>Canjear — {rdm.name}</h2><div style={{background:"#020e06",border:"1px solid #ff990022",borderRadius:9,padding:14,marginBottom:14,textAlign:"center"}}><div style={{fontSize:30,fontWeight:800,color:"#ff9900"}}>{rdm.pts} pts</div><div style={{fontSize:9,color:"#ffffff"}}>≡ {fmtM((rdm.pts*POINT_VALUE))}</div></div><div style={{marginBottom:13}}><Lbl t="Puntos a canjear"/><Inp type="number" min={0} max={rdm.pts} value={rpts} onChange={(e)=>setRpts(e.target.value)}/></div><div style={{display:"flex",gap:9,justifyContent:"flex-end"}}><Btn v="gh" onClick={()=>setRdm(null)}>Cancelar</Btn><Btn v="or" onClick={doRedeem}><Ic n="gift" s={13}/>Canjear</Btn></div></div></Modal>)}
    </div>
  );
}

// Modal de cierre separado para evitar re-renders del historial
function CashClose({sales,caja,notify,session,loadAll,isAdmin,locales,users}) {
  // Fecha hoy en hora Argentina — evita bug de timezone a las 21hs
  const todayAR=()=>{const d=nowAR();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;};
  const[closing,setClosing]=useState(false);
  const[saving,setSaving]=useState(false);
  const[confirmDel,setConfirmDel]=useState(null);
  const[filtLocal,setFiltLocal]=useState("todos");
  const[filtUser,setFiltUser]=useState("todos");
  const[turno,setTurno]=useState("");
  const[localCierre,setLocalCierre]=useState(""); // admin selecciona qué local cerrar
  const[cajaTotal,setCajaTotal]=useState("");
  const[fondo,setFondo]=useState("");
  const[retiro,setRetiro]=useState("");
  const[paywayLote,setPaywayLote]=useState("");
  const[otros,setOtros]=useState([{desc:"",monto:""}]);
  const[verMas,setVerMas]=useState(20);

  const myCaja=isAdmin?caja:caja.filter((d)=>String(d.closedBy)===String(session?.id));
  // Fecha de ayer en Argentina
  const yesterdayAR=()=>{const d=nowAR();d.setDate(d.getDate()-1);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;};
  const mySales=isAdmin?sales:sales.filter(s=>String(s.uid)===String(session?.id));
  // Incluye ventas de hoy Y de ayer sin cerrar (para cierres tardíos después de las 21hs)
  const todaySales=mySales.filter(s=>s.date===todayAR()||s.date===yesterdayAR());
  const closedSet=new Set(caja.flatMap(d=>(d.saleIds||[]).map(String)));
  const unclosed=todaySales.filter(s=>{
    if(!closedSet.has(String(s.id))) {
      // Admin: filtrar por local seleccionado si hay uno elegido
      if(isAdmin&&localCierre) return s.localName===localCierre;
      return true;
    }
    return false;
  });
  const byPay=PAY_OPTS.reduce((acc,m)=>{acc[m]=unclosed.filter(s=>s.pay===m).reduce((a,b)=>a+b.total,0);return acc;},{});
  // Ventas mixtas (ej: "efectivo + QR") — sumar al medio digital para que totalEf+totalDig = totalAll
  const mixedSales=unclosed.filter(s=>s.pay&&s.pay.includes("+"));
  const mixedTotal=mixedSales.reduce((a,b)=>a+b.total,0);
  const totalEf=byPay["efectivo"]||0;
  const totalDig=(byPay["debito"]||0)+(byPay["credito"]||0)+(byPay["QR"]||0)+mixedTotal;
  const totalAll=unclosed.reduce((a,b)=>a+b.total,0);
  const last=myCaja[myCaja.length-1];
  const lastByLocal=[...caja].reverse().find(d=>d.localName===(session?.local||""));
  const filteredCaja=[...myCaja].reverse().filter(d=>{
    if(filtLocal!=="todos"&&d.localName!==filtLocal) return false;
    if(filtUser!=="todos"&&String(d.closedBy)!==filtUser) return false;
    return true;
  });
  const cajaLocales=[...new Set(myCaja.map(d=>d.localName).filter(Boolean))];
  const cajaUsers=[...new Set(myCaja.map(d=>JSON.stringify({id:String(d.closedBy),name:d.closedByName})))].map(s=>JSON.parse(s));
  const totalOtros=otros.reduce((a,b)=>a+(parseFloat(b.monto)||0),0);

  const imprimirCierre=(data)=>{
    const{turno,cajaTotal,fondo,retiro,paywayLote,otros,local,nombre,fecha}=data;
    const totalOtrosP=otros.reduce((a,b)=>a+(parseFloat(b.monto)||0),0);
    const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Cierre de Caja</title>
    <style>body{font-family:Arial,sans-serif;padding:20px;max-width:380px;margin:0 auto;color:#000;font-size:13px}h1{text-align:center;font-size:16px;margin-bottom:2px}.sub{text-align:center;color:#555;font-size:10px;margin-bottom:16px}.row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #eee}.label{color:#555;font-size:12px}.value{font-weight:700;font-size:13px}.otros{background:#f9f9f9;border:1px solid #eee;border-radius:4px;padding:8px;margin:8px 0}.otros-row{display:flex;justify-content:space-between;font-size:11px;padding:2px 0}.no-print{text-align:center;margin-bottom:12px}.firma{border-top:1px solid #000;margin-top:40px;padding-top:6px;text-align:center;font-size:10px;color:#555}@media print{.no-print{display:none}}</style></head><body>
    <div class="no-print"><button onclick="window.print()" style="background:#1a1a2e;color:#fff;border:none;padding:8px 20px;border-radius:5px;font-size:13px;cursor:pointer;margin-right:8px">🖨️ Imprimir</button><button onclick="window.close()" style="background:#666;color:#fff;border:none;padding:8px 14px;border-radius:5px;font-size:13px;cursor:pointer">✕ Cerrar</button></div>
    <h1>🐾 Mascotas Pet Shop</h1><div class="sub">Cierre de Caja</div>
    <div class="row"><span class="label">Fecha</span><span class="value">${fecha}</span></div>
    <div class="row"><span class="label">Local</span><span class="value">${local}</span></div>
    <div class="row"><span class="label">Turno</span><span class="value">${turno}</span></div>
    <div class="row"><span class="label">Vendedor</span><span class="value">${nombre}</span></div>
    <div class="row"><span class="label">Caja total (efectivo físico)</span><span class="value">$${(parseFloat(cajaTotal)||0).toLocaleString("es-AR")}</span></div>
    ${totalOtrosP>0?`<div class="otros"><div style="font-weight:700;margin-bottom:4px;font-size:11px">OTROS GASTOS</div>${otros.filter(o=>o.desc||o.monto).map(o=>`<div class="otros-row"><span>${o.desc||"—"}</span><span>$${(parseFloat(o.monto)||0).toLocaleString("es-AR")}</span></div>`).join("")}<div class="otros-row" style="font-weight:700;border-top:1px solid #ccc;margin-top:4px;padding-top:4px"><span>Total otros</span><span>$${totalOtrosP.toLocaleString("es-AR")}</span></div></div>`:""}
    ${(parseFloat(paywayLote)||0)>0?`<div class="row"><span class="label">Cierre de lote Payway</span><span class="value" style="color:#0055cc">$${(parseFloat(paywayLote)||0).toLocaleString("es-AR")}</span></div>`:""}
    <div class="row"><span class="label">Fondo (queda en caja)</span><span class="value" style="color:#006600">$${(parseFloat(fondo)||0).toLocaleString("es-AR")}</span></div>
    <div class="row"><span class="label">Retiro</span><span class="value" style="color:#cc0000">$${(parseFloat(retiro)||0).toLocaleString("es-AR")}</span></div>
    <div class="firma">Firma y aclaración: ___________________</div>
    </body></html>`;
    const win=window.open("","_blank");if(win){win.document.write(html);win.document.close();}
  };

  const doClose=async()=>{
    if(!turno){notify("Seleccioná el turno antes de cerrar","err");return;}
    if(isAdmin&&!localCierre){notify("Seleccioná el local a cerrar","err");return;}
    if(!unclosed.length){notify("No hay ventas sin cerrar","err");return;}
    if(session?.role==="vendedor"&&session?.local){
      const hoy=todayStr();
      const hora=nowAR().getHours();
      const loc=locales.find(l=>l.name===session.local);
      if(loc?.auditoria_desde){
        const corte=loc.corte_turno_hora||13;
        const turnoActual=loc.turno_unico?"unico":(hora<corte?"manana":"tarde");
        const{data:pendientes}=await sb.from("gp_conteo_tareas").select("id").eq("local_name",session.local).eq("fecha",hoy).eq("turno",turnoActual).eq("estado","pendiente");
        if(pendientes&&pendientes.length>0){notify(`Tenés ${pendientes.length} conteo${pendientes.length>1?"s":""} pendiente${pendientes.length>1?"s":""}. Completalos antes de cerrar.`,"err");return;}
      }
    }
    setSaving(true);
    const otrosStr=otros.filter(o=>o.desc||o.monto).map(o=>`${o.desc}: $${o.monto}`).join(" | ");
    try{
      await sb.from("gp_caja").insert([{
        id:Date.now(),closed_by:session.id,closed_by_name:session.name,
        sale_ids:unclosed.map(s=>s.id),by_pay:byPay,
        total_ef:totalEf,total_dig:totalDig,total_all:totalAll,
        opening_amount:parseFloat(fondo)||0,
        retiro_efectivo:parseFloat(retiro)||0,
        notes:`[Turno: ${turno}] [CajaTotal: ${cajaTotal}] [PaywayLote: ${paywayLote||"0"}] [Otros: ${otrosStr||"—"}]`,
        sales_count:unclosed.length,local_name:isAdmin?localCierre:(session.local||"")
      }]);
      notify(`Caja cerrada · Turno ${turno} · ${fmtM(totalAll)}`);
      imprimirCierre({turno,cajaTotal,fondo,retiro,paywayLote,otros,local:session.local||"",nombre:session.name,fecha:new Date().toLocaleString("es-AR")});
      setClosing(false);setTurno("");setCajaTotal("");setFondo("");setRetiro("");setPaywayLote("");setOtros([{desc:"",monto:""}]);setLocalCierre("");loadAll();
    }catch(e){notify("Error","err");}
    setSaving(false);
  };

  const delCierre=async(id)=>{await sb.from("gp_caja").delete().eq("id",id);notify("Cierre eliminado");setConfirmDel(null);loadAll();};

  return(
    <div className="fade">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <div><h1 style={{fontSize:18,fontWeight:800,margin:0}}>Cierre de Caja</h1><p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>{last?`ÚLTIMO: ${new Date(last.closedAt).toLocaleDateString("es-AR")} ${new Date(last.closedAt).toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit",hour12:false})}`:"SIN CIERRES"}</p></div>
        <Btn v="g" onClick={()=>setClosing(true)}><Ic n="cash" s={14}/>Cerrar Caja</Btn>
      </div>
      {lastByLocal&&<Card sx={{padding:"12px 18px",marginBottom:14,display:"flex",alignItems:"center",gap:14,background:"#03120a",border:"1px solid #00882233"}}>
        <Ic n="cash" s={20} c="#00cc55"/>
        <div>
          <div style={{fontSize:8,fontWeight:700,letterSpacing:2.5,color:"#ffffff",textTransform:"uppercase",marginBottom:3}}>Fondo del turno anterior · {lastByLocal.localName}</div>
          <div style={{fontSize:22,fontWeight:800,color:"#00cc55"}}>{fmtM(lastByLocal.openingAmount||0)}</div>
          <div style={{fontSize:9,color:"#ffffff",marginTop:2}}>Dejado por {lastByLocal.closedByName} · {new Date(lastByLocal.closedAt).toLocaleDateString("es-AR")} {new Date(lastByLocal.closedAt).toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit",hour12:false})}</div>
        </div>
      </Card>}
      {isAdmin&&<div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:14}}>
        <Stat label="Sin Cerrar" value={unclosed.length} sub="ventas hoy" color="#00d4ff" icon="hist"/>
        <Stat label="Efectivo" value={fmtM(totalEf)} sub="físico" color="#00cc55" icon="cash"/>
        <Stat label="Digital" value={fmtM(totalDig)} sub="POS/QR" color="#3388ff" icon="star"/>
        <Stat label="Total" value={fmtM(totalAll)} sub="del turno" color="#ff9900" icon="trend"/>
      </div>}

      {/* Panel locales sin cierre hoy — solo admin */}
      {isAdmin&&(()=>{
        const hoyStr=todayAR();
        const cierresHoy=myCaja.filter(d=>{
          try{
            // Convertir closedAt (UTC) a fecha Argentina
            const utc=new Date(d.closedAt);
            const arStr=utc.toLocaleDateString("en-CA",{timeZone:"America/Argentina/Buenos_Aires"});
            return arStr===hoyStr;
          }catch{return false;}
        });
        const localesConCierre=new Set(cierresHoy.map(d=>(d.localName||"").toUpperCase()));
        const todosLocales=locales.filter(l=>!l.name.toUpperCase().includes("DEPOSIT")).map(l=>l.name);
        const sinCierre=todosLocales.filter(l=>!localesConCierre.has(l.toUpperCase())&&l);
        if(sinCierre.length===0) return <Card sx={{padding:"8px 16px",marginBottom:12,background:"#021408",border:"1px solid #00882233",display:"flex",alignItems:"center",gap:8}}><span>✅</span><span style={{fontSize:11,color:"#00cc55",fontWeight:700}}>Todos los locales hicieron cierre hoy</span></Card>;
        return <Card sx={{padding:"10px 16px",marginBottom:12,background:"#110305",border:"1px solid #ff333333"}}><div style={{fontSize:11,fontWeight:800,color:"#ff4444",marginBottom:6}}>⚠ Sin cierre hoy ({sinCierre.length})</div><div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{sinCierre.map(l=><span key={l} style={{fontSize:10,fontWeight:700,padding:"3px 10px",borderRadius:6,background:"#1a0305",border:"1px solid #ff444433",color:"#ff6666"}}>📍 {l}</span>)}</div></Card>;
      })()}

      {isAdmin&&myCaja.length>0&&<Card sx={{padding:0,overflow:"hidden"}}>
        <div style={{padding:"11px 16px",borderBottom:"1px solid #192a38",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
          <span style={{fontSize:8,fontWeight:700,letterSpacing:2.5,color:"#ffffff",textTransform:"uppercase"}}>Historial · {filteredCaja.length} cierres</span>
          <div style={{display:"flex",gap:7,alignItems:"center",flexWrap:"wrap"}}>
            <Sel value={filtLocal} onChange={(e)=>{setFiltLocal(e.target.value);setVerMas(20);}} sx={{width:130,fontSize:10,padding:"4px 8px"}}>
              <option value="todos">📍 Todos</option>
              {cajaLocales.map(l=><option key={l} value={l}>{l}</option>)}
            </Sel>
            <Sel value={filtUser} onChange={(e)=>{setFiltUser(e.target.value);setVerMas(20);}} sx={{width:150,fontSize:10,padding:"4px 8px"}}>
              <option value="todos">👤 Todos</option>
              {cajaUsers.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
            </Sel>
            {(filtLocal!=="todos"||filtUser!=="todos")&&<Btn v="gh" sx={{padding:"3px 8px",fontSize:9}} onClick={()=>{setFiltLocal("todos");setFiltUser("todos");setVerMas(20);}}>Limpiar</Btn>}
          </div>
        </div>
        {/* Leyenda */}
        <div style={{padding:"5px 14px",fontSize:9,background:"#060f1a",borderBottom:"1px solid #192a38",display:"flex",gap:14}}>
          <span style={{color:"#00cc55",fontWeight:700}}>✓ OK = cuadra</span>
          <span style={{color:"#ff4444",fontWeight:700}}>Rojo = falta efectivo</span>
          <span style={{color:"#ff9900",fontWeight:700}}>Naranja = sobra efectivo</span>
          <span style={{color:"#ffffff"}}>— = sin declarar</span>
        </div>
        <div style={{overflowX:"auto",maxHeight:"55vh",overflowY:"auto"}}>
        <table style={{minWidth:820,fontSize:11}}>
          <thead><tr>
            <th>Fecha</th><th>Local</th><th>Turno</th>
            <th style={{color:"#00cc55"}}>Efectivo</th>
            <th style={{color:"#00cc55"}}>Fondo</th>
            <th style={{color:"#00d4ff",minWidth:90}}>Diferencia</th>
            <th style={{color:"#ff9900"}}>Retiro</th>
            <th>Por</th>
            <th style={{color:"#3388ff"}}>Digital</th>
            <th style={{color:"#3388ff"}}>Payway</th>
            <th>Total</th>
            <th>V.</th>
            <th></th>
          </tr></thead>
          <tbody>{filteredCaja.slice(0,verMas).map((d)=>{
            const turnoNote=d.notes?.match(/\[Turno: ([^\]]+)\]/)?.[1]||"—";
            const cajaTotalDec=parseFloat((d.notes?.match(/\[CajaTotal: ([^\]]+)\]/)?.[1]||"0").trim())||0;
            // Fondo recibido = opening_amount del cierre inmediatamente anterior del mismo local
            const prevCierre=[...myCaja].filter(c=>c.localName===d.localName&&c.id<d.id).sort((a,b)=>b.id-a.id)[0];
            const fondoRecibido=prevCierre?.openingAmount||0;
            // Esperado = ventas efectivo + fondo recibido
            const esperado=d.totalEf+fondoRecibido;
            const diferencia=cajaTotalDec-esperado;
            const diffColor=Math.abs(diferencia)<500?"#00cc55":diferencia>0?"#ff9900":"#ff4444";
            const diffLabel=Math.abs(diferencia)<500?"✓ OK":diferencia>0?`+${fmtM(diferencia)}`:fmtM(diferencia);
            return(<tr key={d.id}>
              <td style={{fontSize:10,whiteSpace:"nowrap"}}>{new Date(d.closedAt).toLocaleDateString("es-AR")} <span style={{color:"#00d4ff"}}>{new Date(d.closedAt).toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit",hour12:false})}</span></td>
              <td style={{color:"#00d4ff",fontSize:10}}>{d.localName||"—"}</td>
              <td style={{fontSize:10,fontWeight:700,color:turnoNote==="Mañana"?"#ff9900":turnoNote==="Tarde"?"#cc44ff":"#ffffff"}}>{turnoNote}</td>
              <td style={{color:"#00cc55",fontWeight:700}}>{fmtM(d.totalEf||0)}</td>
              <td style={{color:"#00cc55",fontSize:10}}>{fmtM(d.openingAmount||0)}</td>
              <td style={{fontWeight:700,color:diffColor,fontSize:10}}>{cajaTotalDec>0?<span title={`Esperado: ${fmtM(esperado)} | Declarado: ${fmtM(cajaTotalDec)}`}>{diffLabel}</span>:"—"}</td>
              <td style={{color:d.retiro_efectivo>0?"#ff9900":"#2a3d50",fontSize:10}}>{d.retiro_efectivo>0?fmtM(d.retiro_efectivo):"—"}</td>
              <td style={{color:"#ffffff",fontSize:10}}>{d.closedByName}</td>
              <td style={{color:"#3388ff",fontWeight:700}}>{fmtM(d.totalDig||0)}</td>
              <td style={{color:"#3388ff",fontSize:10}}>{(()=>{const v=parseFloat((d.notes?.match(/\[PaywayLote: ([^\]]+)\]/)?.[1]||"0").trim())||0;return v>0?fmtM(v):"—";})()}</td>
              <td style={{fontWeight:700,color:"#00cc55"}}>{fmtM(d.totalAll||0)}</td>
              <td style={{fontSize:10}}>{d.salesCount}</td>
              <td><Btn v="r" sx={{padding:"2px 5px",fontSize:8}} onClick={()=>setConfirmDel(d)}><Ic n="del" s={10}/></Btn></td>
            </tr>);
          })}
          {filteredCaja.length===0&&<tr><td colSpan={13} style={{textAlign:"center",color:"#ffffff",padding:20}}>Sin resultados</td></tr>}
          </tbody>
        </table>
        </div>
        {filteredCaja.length>verMas&&<div style={{padding:"8px 14px",borderTop:"1px solid #192a38",textAlign:"center"}}>
          <Btn v="gh" sx={{fontSize:10,padding:"5px 16px"}} onClick={()=>setVerMas(v=>v+20)}>
            Ver más ({filteredCaja.length-verMas} restantes)
          </Btn>
        </div>}
      </Card>}

      {/* Modal cierre */}
      {closing&&<Modal close={()=>setClosing(false)} w={500}><div style={{padding:24}}>
        <h2 style={{margin:"0 0 16px",fontSize:15,fontWeight:800}}>Cerrar Caja · {session?.local}</h2>
        <div style={{marginBottom:14}}>
          <Lbl t="Turno *"/>
          <div style={{display:"flex",gap:10,marginTop:6}}>
            {["Mañana","Tarde"].map(t=>(
              <button key={t} onClick={()=>setTurno(t)} style={{flex:1,padding:"10px",borderRadius:8,border:`2px solid ${turno===t?(t==="Mañana"?"#ff9900":"#cc44ff"):"#192a38"}`,background:turno===t?(t==="Mañana"?"#140800":"#100a1a"):"transparent",color:turno===t?(t==="Mañana"?"#ff9900":"#cc44ff"):"#ffffff",cursor:"pointer",fontFamily:"inherit",fontSize:13,fontWeight:700}}>
                {t==="Mañana"?"🌅 Mañana":"🌙 Tarde"}
              </button>
            ))}
          </div>
          {!turno&&<div style={{fontSize:10,color:"#ff4444",marginTop:4}}>⚠ Seleccioná el turno para poder cerrar</div>}
        </div>
        {isAdmin&&<div style={{marginBottom:14}}>
          <Lbl t="Local a cerrar *"/>
          <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:6}}>
            {locales.filter(l=>!l.name.toUpperCase().includes("DEPOSIT")).map(l=>{
              const vSinCerrar=todaySales.filter(s=>s.localName===l.name&&!closedSet.has(String(s.id))).length;
              return(
                <button key={l.id} onClick={()=>setLocalCierre(l.name)}
                  style={{padding:"7px 14px",borderRadius:7,border:`2px solid ${localCierre===l.name?"#00d4ff":"#192a38"}`,background:localCierre===l.name?"#021520":"transparent",color:localCierre===l.name?"#00d4ff":"#ffffff",cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:localCierre===l.name?800:400}}>
                  📍 {l.name}{vSinCerrar>0?<span style={{marginLeft:5,fontSize:9,color:"#ff9900",fontWeight:700}}>({vSinCerrar})</span>:null}
                </button>
              );
            })}
          </div>
          {!localCierre&&<div style={{fontSize:10,color:"#ff4444",marginTop:4}}>⚠ Seleccioná el local para poder cerrar</div>}
        </div>}
        {isAdmin&&<div style={{background:"#040c16",borderRadius:9,padding:14,marginBottom:14}}>
          {PAY_OPTS.filter(m=>(byPay[m]||0)>0).map(m=>(<div key={m} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:"1px solid #192a3818",alignItems:"center"}}><Chip t={m}/><span style={{fontWeight:700,color:"#00cc55"}}>{fmtM(byPay[m]||0)}</span></div>))}
          <div style={{display:"flex",justifyContent:"space-between",paddingTop:8,fontWeight:800,fontSize:14,borderTop:"1px solid #192a38",marginTop:4}}><span style={{color:"#ffffff"}}>TOTAL</span><span style={{color:"#00cc55"}}>{fmtM(totalAll)}</span></div>
        </div>}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:12}}>
          <div>
            <Lbl t="Caja Total ($)"/>
            <Inp type="number" step="1" min="0" placeholder="0" value={cajaTotal} onChange={(e)=>setCajaTotal(e.target.value)}/>
            <div style={{fontSize:11,fontWeight:700,color:"#00cc55",marginTop:2,minHeight:16}}>{cajaTotal&&Number(cajaTotal)>0?`$ ${Math.round(Number(cajaTotal)).toLocaleString("es-AR")}`:"Efectivo en caja"}</div>
          </div>
          <div>
            <Lbl t="Fondo ($)"/>
            <Inp type="number" step="1" min="0" placeholder="0" value={fondo} onChange={(e)=>setFondo(e.target.value)}/>
            <div style={{fontSize:11,fontWeight:700,color:"#00cc55",marginTop:2,minHeight:16}}>{fondo&&Number(fondo)>0?`$ ${Math.round(Number(fondo)).toLocaleString("es-AR")}`:"Queda para el próximo"}</div>
          </div>
          <div>
            <Lbl t="Retiro ($)"/>
            <Inp type="number" step="1" min="0" placeholder="0" value={retiro} onChange={(e)=>setRetiro(e.target.value)}/>
            <div style={{fontSize:11,fontWeight:700,color:"#00cc55",marginTop:2,minHeight:16}}>{retiro&&Number(retiro)>0?`$ ${Math.round(Number(retiro)).toLocaleString("es-AR")}`:"Se retira"}</div>
          </div>
        </div>
        <div style={{marginBottom:12}}>
          <Lbl t="Cierre de lote Payway ($)"/>
          <Inp type="number" step="1" min="0" placeholder="0" value={paywayLote} onChange={(e)=>setPaywayLote(e.target.value)}/>
          <div style={{fontSize:11,fontWeight:700,color:"#3388ff",marginTop:2,minHeight:16}}>{paywayLote&&Number(paywayLote)>0?`$ ${Math.round(Number(paywayLote)).toLocaleString("es-AR")}`:"Importe del resumen Payway"}</div>
        </div>
        <div style={{marginBottom:12}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
            <Lbl t="Otros gastos"/>
            <Btn v="gh" sx={{padding:"2px 8px",fontSize:9}} onClick={()=>setOtros(prev=>[...prev,{desc:"",monto:""}])}>+ Agregar</Btn>
          </div>
          {otros.map((o,i)=>(
            <div key={i} style={{display:"flex",gap:7,marginBottom:5,alignItems:"center"}}>
              <Inp placeholder="Descripción..." value={o.desc} onChange={(e)=>setOtros(prev=>prev.map((x,xi)=>xi===i?{...x,desc:e.target.value}:x))} sx={{flex:2}}/>
              <Inp type="number" step=".01" placeholder="$0" value={o.monto} onChange={(e)=>setOtros(prev=>prev.map((x,xi)=>xi===i?{...x,monto:e.target.value}:x))} sx={{flex:1}}/>
              {otros.length>1&&<button onClick={()=>setOtros(prev=>prev.filter((_,xi)=>xi!==i))} style={{background:"none",border:"none",color:"#ff4444",cursor:"pointer",fontSize:16}}>×</button>}
            </div>
          ))}
          {totalOtros>0&&<div style={{fontSize:11,color:"#ff6666",textAlign:"right"}}>Total otros: {fmtM(totalOtros)}</div>}
        </div>
        <div style={{display:"flex",gap:9,justifyContent:"flex-end"}}>
          <Btn v="gh" onClick={()=>setClosing(false)}>Cancelar</Btn>
          <Btn v="g" onClick={doClose} disabled={saving||!turno||(isAdmin&&!localCierre)}>{saving?"Cerrando...":"🖨️ Cerrar e Imprimir"}</Btn>
        </div>
      </div></Modal>}

      {confirmDel&&<Modal close={()=>setConfirmDel(null)} w={380}><div style={{padding:24,textAlign:"center"}}>
        <div style={{fontSize:36,marginBottom:12}}>🗑️</div>
        <h2 style={{margin:"0 0 8px",fontSize:16,fontWeight:800}}>¿Eliminar cierre?</h2>
        <p style={{color:"#ffffff",fontSize:13,marginBottom:4}}>Cierre del <strong>{new Date(confirmDel.closedAt).toLocaleDateString("es-AR")}</strong></p>
        <p style={{color:"#ff9900",fontSize:11,marginBottom:20}}>⚠ Las ventas asociadas quedarán sin cerrar</p>
        <div style={{display:"flex",gap:10,justifyContent:"center"}}>
          <Btn v="gh" onClick={()=>setConfirmDel(null)}>Cancelar</Btn>
          <Btn v="r" onClick={()=>delCierre(confirmDel.id)}><Ic n="del" s={13}/>Eliminar</Btn>
        </div>
      </div></Modal>}
    </div>
  );
}

function Products({prods,notify,loadAll}) {
  const[modal,setModal]=useState(false);const[form,setForm]=useState(null);const[q,setQ]=useState("");const[catF,setCatF]=useState("Todas");const[saving,setSaving]=useState(false);const[confirmDel,setConfirmDel]=useState(null);
  const openNew=()=>{setForm({name:"",code:"",cat:"Perro",unit:"kg",pricePerKg:0,bulkWeight:25,bulkPrice:0,unitPrice:0,costo:0,stk:0});setModal(true);};
  const openEdit=(p)=>{setForm({...p});setModal(true);};

  const[exportCat,setExportCat]=useState("Todas");

  const exportPDF=()=>{
    const fecha=new Date().toLocaleDateString("es-AR");
    const catEmojis={"Perro":"🐶","Gato":"🐱","Accesorios":"🛍️","Granja":"🌾","Golosinas":"🍬"};
    const catsToExport=exportCat==="Todas"?CATEGORIES:[exportCat];
    const totalExport=prods.filter(p=>catsToExport.includes(p.cat)).length;

    let html=`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Lista de Precios - Masc🐾tas Pet Shop</title>
    <style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{font-family:Arial,sans-serif;padding:15px;color:#000;background:#fff;font-size:11px}
      h1{text-align:center;font-size:18px;margin-bottom:2px}
      .subtitle{text-align:center;color:#555;font-size:10px;margin-bottom:12px}
      .grid{display:grid;grid-template-columns:1fr 1fr;gap:0 20px}
      .cat-block{break-inside:avoid;margin-bottom:10px}
      h2{background:#1a1a2e;color:#fff;padding:4px 8px;font-size:11px;margin-bottom:0;display:flex;align-items:center;gap:4px}
      table{width:100%;border-collapse:collapse}
      th{background:#f0f0f0;padding:3px 6px;text-align:left;font-size:9px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;border-bottom:1px solid #ccc}
      td{padding:3px 6px;border-bottom:1px solid #f0f0f0;font-size:10px;line-height:1.3}
      tr:nth-child(even) td{background:#fafafa}
      .code{color:#777;font-size:9px;font-family:monospace}
      .pkg{font-weight:700;color:#006600}
      .bulk{color:#cc0000}
      .unit{color:#006600;font-weight:700}
      .footer{text-align:center;margin-top:15px;font-size:9px;color:#888;border-top:1px solid #ccc;padding-top:8px;grid-column:1/-1}
      .no-print{text-align:center;margin-bottom:12px;grid-column:1/-1}
      @media print{.no-print{display:none}body{padding:8px}}
    </style></head><body>
    <div class="no-print">
      <button onclick="window.print()" style="background:#006600;color:#fff;border:none;padding:8px 20px;border-radius:5px;font-size:13px;cursor:pointer;margin-right:8px">🖨️ Imprimir / Guardar PDF</button>
      <button onclick="window.close()" style="background:#666;color:#fff;border:none;padding:8px 14px;border-radius:5px;font-size:13px;cursor:pointer">✕ Cerrar</button>
    </div>
    <h1>🐾 Masc🐾tas Pet Shop</h1>
    <div class="subtitle">Lista de Precios · ${fecha}${exportCat!=="Todas"?` · ${exportCat}`:""} · ${totalExport} productos</div>
    <div class="grid">`;

    catsToExport.forEach(cat=>{
      const ps=prods.filter(p=>p.cat===cat).sort((a,b)=>a.name.localeCompare(b.name));
      if(ps.length===0) return;
      const em=catEmojis[cat]||"";
      html+=`<div class="cat-block"><h2>${em} ${cat} (${ps.length})</h2>
      <table><thead><tr><th>#</th><th>Producto</th><th>$/kg</th><th>Bulto</th></tr></thead><tbody>`;
      ps.forEach(p=>{
        if(p.unit==="kg"){
          html+=`<tr>
            <td class="code">${p.code||"—"}</td>
            <td>${p.name}</td>
            <td class="pkg">$${p.pricePerKg.toLocaleString("es-AR")}</td>
            <td class="bulk">${p.bulkWeight>0?`$${p.bulkPrice.toLocaleString("es-AR")}·${fmtW(p.bulkWeight)}`:"—"}</td>
          </tr>`;
        } else {
          html+=`<tr>
            <td class="code">${p.code||"—"}</td>
            <td colspan="2">${p.name}</td>
            <td class="unit">$${(p.unitPrice||0).toLocaleString("es-AR")}/u</td>
          </tr>`;
        }
      });
      html+=`</tbody></table></div>`;
    });

    html+=`<div class="footer">Masc🐾tas Pet Shop · Tel: 2236786886 · Generado el ${fecha}</div></div></body></html>`;
    const win=window.open("","_blank");
    if(win){win.document.write(html);win.document.close();}
    else notify("Permitir ventanas emergentes para exportar","err");
  };

  const save=async()=>{
    if(!form.name.trim()){notify("Nombre requerido","err");return;}
    if(form.code&&form.code.trim()!==""){
      const{data:dup}=await sb.from("gp_products").select("id").eq("code",form.code.trim()).neq("id",form.id||0).maybeSingle();
      if(dup){notify("Ya existe un producto con ese código","err");return;}
    }
    setSaving(true);
    const payload={code:form.code||"",name:form.name,cat:form.cat,unit:form.unit,price_per_kg:form.pricePerKg||0,bulk_weight:form.bulkWeight||0,bulk_price:form.bulkPrice||0,unit_price:form.unitPrice||0,costo:form.costo||0,stk:form.stk||0,min_stk:0,updated_at:new Date().toISOString()};
    try{
      if(form.id) await sb.from("gp_products").update(payload).eq("id",form.id);
      else{
        const{data:newProd}=await sb.from("gp_products").insert([payload]).select().single();
        if(newProd){
          const locs=await sb.from("gp_locales").select("name");
          const locNames=locs.data?.map((l)=>l.name)||["Centro","Norte","Sur"];
          for(const loc of locNames) await sb.from("gp_stock").insert([{product_id:newProd.id,local_name:loc,stk:0}]);
        }
      }
      notify(form.id?"Actualizado":"Creado");loadAll();setModal(false);
    }catch(e){notify("Error","err");}
    setSaving(false);
  };
  const del=async(id)=>{await sb.from("gp_products").delete().eq("id",id);notify("Eliminado");setConfirmDel(null);loadAll();};
  const isKg=form?.unit==="kg";
  const vis=prods.filter((p)=>p.name.toLowerCase().includes(q.toLowerCase())&&(catF==="Todas"||p.cat===catF));
  return(
    <div className="fade">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}><div><h1 style={{fontSize:18,fontWeight:800,margin:0}}>Productos</h1><p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>{prods.length} REGISTROS</p></div><div style={{display:"flex",gap:8,alignItems:"center"}}><Sel value={exportCat} onChange={(e)=>setExportCat(e.target.value)} sx={{width:130,fontSize:11}}><option value="Todas">Todas las cats.</option>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</Sel><Btn v="cy" onClick={exportPDF}><Ic n="prt" s={13}/>PDF</Btn><Btn v="g" onClick={openNew}><Ic n="plus" s={13}/>Nuevo</Btn></div></div>
      <div style={{display:"flex",gap:9,marginBottom:12}}><div style={{flex:1,position:"relative"}}><Inp placeholder="Buscar..." value={q} onChange={(e)=>setQ(e.target.value)} sx={{paddingLeft:34}}/><span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",opacity:.3}}><Ic n="srch" s={13}/></span></div><div style={{display:"flex",gap:6,flexWrap:"wrap"}}>{["Todas",...CATEGORIES].map(c=>{const[,,tx,em]=CAT_STYLE[c]||["","","#6a8090",""];const active=catF===c;return<button key={c} onClick={()=>setCatF(c)} style={{background:active?"#0b1825":"transparent",border:`1px solid ${active?tx:"#192a38"}`,color:active?tx:"#ffffff",borderRadius:7,padding:"6px 10px",cursor:"pointer",fontFamily:"inherit",fontSize:10,fontWeight:700,transition:"all .15s"}}>{em?`${em} ${c}`:c}</button>;})}</div></div>
      <Card sx={{overflow:"hidden"}}><table><thead><tr><th>Código</th><th>Nombre</th><th>Cat.</th><th>P./Kg</th><th>Bulto</th><th>P.Unit.</th><th></th></tr></thead>
        <tbody>{vis.map((p)=>{const[,,catTx,catEm]=CAT_STYLE[p.cat]||["","","#fff",""];return(<tr key={p.id}><td style={{fontFamily:"monospace",fontSize:11,color:"#00d4ff",fontWeight:700}}>{p.code||"—"}</td><td style={{fontWeight:700,color:"#ffffff"}}>{catEm} {p.name}</td><td><span style={{fontSize:9,background:"#192a38",color:catTx,padding:"2px 7px",borderRadius:10,fontWeight:700}}>{p.cat}</span></td><td style={{color:"#00cc55"}}>{p.unit==="kg"?`${fmtM(p.pricePerKg)}/kg`:"—"}</td><td style={{color:"#3388ff"}}>{p.unit==="kg"&&p.bulkWeight>0?`${fmtW(p.bulkWeight)} $${p.bulkPrice}`:"—"}</td><td style={{color:"#cc44ff"}}>{p.unit!=="kg"?`${fmtM((p.unitPrice||0))}`:"—"}</td><td style={{display:"flex",gap:4}}><Btn v="gh" sx={{padding:"3px 6px",fontSize:9}} onClick={()=>openEdit(p)}><Ic n="edit" s={11}/></Btn><Btn v="r" sx={{padding:"3px 6px",fontSize:9}} onClick={()=>setConfirmDel(p)}><Ic n="del" s={11}/></Btn></td></tr>);})}</tbody>
      </table></Card>
      {confirmDel&&(<Modal close={()=>setConfirmDel(null)} w={360}><div style={{padding:24,textAlign:"center"}}><div style={{fontSize:36,marginBottom:12}}>🗑️</div><h2 style={{margin:"0 0 8px",fontSize:16,fontWeight:800}}>¿Eliminar?</h2><p style={{color:"#ffffff",fontSize:13,marginBottom:20}}><strong style={{color:"#ffffff"}}>{confirmDel.name}</strong></p><div style={{display:"flex",gap:10,justifyContent:"center"}}><Btn v="gh" onClick={()=>setConfirmDel(null)}>Cancelar</Btn><Btn v="r" onClick={()=>del(confirmDel.id)}><Ic n="del" s={13}/>Eliminar</Btn></div></div></Modal>)}
      {modal&&form&&(<Modal close={()=>setModal(false)}><div style={{padding:22}}><h2 style={{margin:"0 0 16px",fontSize:15,fontWeight:800}}>{form.id?"Editar":"Nuevo"} Producto</h2><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11}}>
        <div>
          <Lbl t="Código"/>
          <Inp value={form.code||""} onChange={(e)=>setForm((f)=>({...f,code:e.target.value}))} placeholder="ej: 1001"/>
          {!form.id&&(()=>{
            const usedCodes=new Set(prods.map(p=>parseInt(p.code)).filter(n=>!isNaN(n)));
            const maxCode=usedCodes.size>0?Math.max(...usedCodes):0;
            const nextCode=maxCode+1;
            const gaps=[];
            for(let i=1;i<maxCode&&gaps.length<5;i++){if(!usedCodes.has(i)) gaps.push(i);}
            return(
              <div style={{marginTop:5}}>
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:3}}>
                  <span style={{fontSize:9,color:"#ffffff"}}>Próximo libre:</span>
                  <button onClick={()=>setForm(f=>({...f,code:String(nextCode)}))}
                    style={{background:"#021408",border:"1px solid #00882255",color:"#00cc55",padding:"2px 8px",borderRadius:5,cursor:"pointer",fontFamily:"inherit",fontSize:10,fontWeight:700}}>
                    #{nextCode} ← usar
                  </button>
                </div>
                {gaps.length>0&&<div style={{display:"flex",alignItems:"center",gap:4,flexWrap:"wrap"}}>
                  <span style={{fontSize:9,color:"#ffffff"}}>Gaps:</span>
                  {gaps.map(g=>(
                    <button key={g} onClick={()=>setForm(f=>({...f,code:String(g)}))}
                      style={{background:"#030810",border:"1px solid #3388ff44",color:"#3388ff",padding:"2px 6px",borderRadius:5,cursor:"pointer",fontFamily:"inherit",fontSize:9}}>
                      #{g}
                    </button>
                  ))}
                </div>}
              </div>
            );
          })()}
        </div>
        <div><Lbl t="Nombre"/><Inp value={form.name} onChange={(e)=>setForm((f)=>({...f,name:e.target.value}))}/></div><div><Lbl t="Categoría"/><Sel value={form.cat} onChange={(e)=>setForm((f)=>({...f,cat:e.target.value}))}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</Sel></div><div><Lbl t="Tipo"/><Sel value={form.unit} onChange={(e)=>setForm((f)=>({...f,unit:e.target.value}))}><option value="kg">Por Peso (kg)</option><option value="u">Por Unidad</option></Sel></div>{isKg&&<><div><Lbl t="Precio/Kg ($)"/><Inp type="number" step=".01" value={form.pricePerKg} onChange={(e)=>setForm((f)=>({...f,pricePerKg:parseFloat(e.target.value)||0}))}/></div><div><Lbl t="Peso Bulto (kg)"/><Inp type="number" step=".5" value={form.bulkWeight} onChange={(e)=>setForm((f)=>({...f,bulkWeight:parseFloat(e.target.value)||0}))}/></div><div><Lbl t="Precio Bulto ($)"/><Inp type="number" step=".01" value={form.bulkPrice} onChange={(e)=>setForm((f)=>({...f,bulkPrice:parseFloat(e.target.value)||0}))}/></div></>}{!isKg&&<div><Lbl t="Precio Unitario ($)"/><Inp type="number" step=".01" value={form.unitPrice||0} onChange={(e)=>setForm((f)=>({...f,unitPrice:parseFloat(e.target.value)||0}))}/></div>}<div style={{gridColumn:"1/-1",background:"#03120a",border:"1px solid #00882233",borderRadius:8,padding:"10px 12px"}}><Lbl t="💰 Costo del producto ($)"/><Inp type="number" step=".01" value={form.costo||0} onChange={(e)=>setForm((f)=>({...f,costo:parseFloat(e.target.value)||0}))} placeholder="Precio al que comprás (sin IVA)"/><div style={{fontSize:9,color:"#00cc55",marginTop:4}}>Usado para calcular margen real y valor de stock</div></div>
        {/* PANEL RENTABILIDAD */}
        {(()=>{
          const IMP=9;
          const costo=parseFloat(form.costo)||0;
          const pesoB=parseFloat(form.bulkWeight)||0;
          const pvBulto=parseFloat(form.bulkPrice)||0;
          const pvKg=parseFloat(form.pricePerKg)||0;
          const pvUnit=parseFloat(form.unitPrice)||0;
          if(costo<=0) return <div style={{gridColumn:"1/-1",background:"#060f1a",border:"1px solid #192a38",borderRadius:8,padding:"10px 14px",fontSize:10,color:"#ffffff"}}>📊 Cargá el costo para ver la rentabilidad estimada</div>;
          const costoKg=pesoB>0?costo/pesoB:0;
          // BULTO
          const mbBulto=pvBulto>0?((pvBulto-costo)/pvBulto*100):0;
          const mnBulto=mbBulto-IMP;
          const gananciaBulto=pvBulto>0?(pvBulto*mnBulto/100):0;
          // GRANEL/KG
          const mbKg=pvKg>0&&costoKg>0?((pvKg-costoKg)/pvKg*100):0;
          const mnKg=mbKg-IMP;
          const gananciaKg=pvKg>0?(pvKg*mnKg/100):0;
          // UNIDAD
          const mbUnit=pvUnit>0&&costo>0?((pvUnit-costo)/pvUnit*100):0;
          const mnUnit=mbUnit-IMP;
          const gananciaUnit=pvUnit>0?(pvUnit*mnUnit/100):0;
          const mnColor="#00cc55";
          const pct=(n)=>n.toFixed(1)+"%";
          return(
            <div style={{gridColumn:"1/-1",background:"#040c18",border:"1px solid #00d4ff33",borderRadius:10,padding:"14px 16px"}}>
              <div style={{fontSize:11,fontWeight:800,color:"#00d4ff",marginBottom:10}}>📊 Rentabilidad Estimada · Impuestos/comisiones: {IMP}%</div>
              {isKg&&costoKg>0&&<div style={{fontSize:10,color:"#ffffff",marginBottom:8}}>Costo por kg: <strong style={{color:"#ff9900"}}>{fmtM(costoKg)}/kg</strong></div>}
              <div style={{display:"grid",gridTemplateColumns:isKg?"1fr 1fr":"1fr",gap:10}}>
                {isKg&&pvBulto>0&&pesoB>0&&<div style={{background:"#030810",border:"1px solid #00d4ff22",borderRadius:8,padding:"10px 12px"}}>
                  <div style={{fontSize:10,fontWeight:700,color:"#ff9900",marginBottom:6}}>📦 BULTO ({pesoB}kg) — {fmtM(pvBulto)}</div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:4,fontSize:10}}>
                    
                    <div><span style={{color:"#ffffff"}}>Mg. Bruto:</span> <span style={{color:"#ffffff",fontWeight:700}}>{pct(mbBulto)}</span></div>
                    <div style={{gridColumn:"1/-1",marginTop:4,paddingTop:4,borderTop:"1px solid #192a38"}}>
                      <span style={{color:"#ffffff"}}>Mg. Neto:</span> <span style={{fontSize:13,fontWeight:900,color:mnColor}}>{pct(mnBulto)}</span>
                      
                    </div>
                    <div style={{gridColumn:"1/-1"}}><span style={{color:"#ffffff"}}>Ganancia/bulto:</span> <span style={{fontWeight:700,color:mnColor}}>{fmtM(gananciaBulto)}</span></div>
                  </div>
                </div>}
                {isKg&&pvKg>0&&costoKg>0&&<div style={{background:"#030810",border:"1px solid #00d4ff22",borderRadius:8,padding:"10px 12px"}}>
                  <div style={{fontSize:10,fontWeight:700,color:"#00cc55",marginBottom:6}}>🌾 GRANEL — {fmtM(pvKg)}/kg</div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:4,fontSize:10}}>
                    
                    <div><span style={{color:"#ffffff"}}>Mg. Bruto:</span> <span style={{color:"#ffffff",fontWeight:700}}>{pct(mbKg)}</span></div>
                    <div style={{gridColumn:"1/-1",marginTop:4,paddingTop:4,borderTop:"1px solid #192a38"}}>
                      <span style={{color:"#ffffff"}}>Mg. Neto:</span> <span style={{fontSize:13,fontWeight:900,color:mnColor}}>{pct(mnKg)}</span>
                      
                    </div>
                    <div style={{gridColumn:"1/-1"}}><span style={{color:"#ffffff"}}>Ganancia/kg:</span> <span style={{fontWeight:700,color:mnColor}}>{fmtM(gananciaKg)}</span></div>
                  </div>
                </div>}
                {!isKg&&pvUnit>0&&costo>0&&<div style={{background:"#030810",border:"1px solid #00d4ff22",borderRadius:8,padding:"10px 12px"}}>
                  <div style={{fontSize:10,fontWeight:700,color:"#00d4ff",marginBottom:6}}>📦 UNIDAD — {fmtM(pvUnit)}</div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:4,fontSize:10}}>
                    
                    <div><span style={{color:"#ffffff"}}>Mg. Bruto:</span> <span style={{color:"#ffffff",fontWeight:700}}>{pct(mbUnit)}</span></div>
                    <div style={{gridColumn:"1/-1",marginTop:4,paddingTop:4,borderTop:"1px solid #192a38"}}>
                      <span style={{color:"#ffffff"}}>Mg. Neto:</span> <span style={{fontSize:13,fontWeight:900,color:mnColor}}>{pct(mnUnit)}</span>
                      
                    </div>
                    <div style={{gridColumn:"1/-1"}}><span style={{color:"#ffffff"}}>Ganancia/u:</span> <span style={{fontWeight:700,color:mnColor}}>{fmtM(gananciaUnit)}</span></div>
                  </div>
                </div>}
              </div>
            </div>
          );
        })()}
        </div><div style={{display:"flex",gap:9,marginTop:16,justifyContent:"flex-end"}}><Btn v="gh" onClick={()=>setModal(false)}>Cancelar</Btn><Btn v="g" onClick={save} disabled={saving}>{saving?"Guardando...":"Guardar"}</Btn></div></div></Modal>)}
    </div>
  );
}

// ─── STOCK X LOCAL ─────────────────────────────────────────────────────────

function StockMgt({prods,notify,localeNames,stockMgt,setStockMgt,session}) {
  const[localF,setLocalF]=useState("");
  const[q,setQ]=useState("");
  const[catF,setCatF]=useState("Todas");
  const[soloMinimos,setSoloMinimos]=useState(false);
  const[vals,setVals]=useState({});
  const[minVals,setMinVals]=useState({});
  const[maxVals,setMaxVals]=useState({});
  const[ajusteVals,setAjusteVals]=useState({}); // true = ajuste (reemplaza), false/undefined = ingreso (suma)
  const[saving,setSaving]=useState(null);
  const[loading,setLoading]=useState(false);
  const[histProd,setHistProd]=useState(null);
  const[histRows,setHistRows]=useState([]);
  const[histLoading,setHistLoading]=useState(false);

  const localesSinDepo=localeNames.filter(l=>!l.toUpperCase().includes("DEPOSIT"));
  // No auto-seleccionar local — el usuario elige

  const fetchAll=async()=>{
    setLoading(true);
    let all=[];let from=0;const size=1000;
    while(true){
      const{data,error}=await sb.from("gp_stock").select("*").range(from,from+size-1);
      if(error||!data||data.length===0) break;
      all=[...all,...data];
      if(data.length<size) break;
      from+=size;
    }
    setStockMgt(all.map(r=>({id:r.id,productId:r.product_id,localName:r.local_name,stk:Number(r.stk)||0,min:Number(r.min_stk)||0,max:Number(r.max_stk)||0})));
    setLoading(false);
  };
  useEffect(()=>{fetchAll();},[]);

  const getStk=(pid)=>{const r=stockMgt.find(s=>s.productId===pid&&s.localName===localF);return r?r.stk:0;};
  const getMin=(pid)=>{const r=stockMgt.find(s=>s.productId===pid&&s.localName===localF);return r?r.min:0;};
  const getMax=(pid)=>{const r=stockMgt.find(s=>s.productId===pid&&s.localName===localF);return r?r.max:0;};

  const saveStk=async(prod)=>{
    const inputVal=vals[prod.id];
    const hasStk=inputVal!==undefined;
    const hasMin=minVals[prod.id]!==undefined;
    const hasMax=maxVals[prod.id]!==undefined;
    if(!hasStk&&!hasMin&&!hasMax){notify("No hay cambios para guardar","err");return;}
    setSaving(prod.id);
    try{
      const{data:rows,error:findErr}=await sb.from("gp_stock").select("id,stk,min_stk,max_stk").eq("product_id",prod.id).eq("local_name",localF);
      if(findErr){notify("Error: "+findErr.message,"err");setSaving(null);return;}
      const realStk=rows&&rows.length>0?Number(rows[0].stk)||0:0;
      const newStk=hasStk?parseFloat(inputVal):realStk;
      if(hasStk&&isNaN(newStk)){notify("Valor inválido","err");setSaving(null);return;}
      const esAjuste=ajusteVals[prod.id]===true;
      const finalStk=hasStk?(esAjuste?newStk:(realStk<0?newStk+realStk:realStk+newStk)):realStk;
      const newMin=hasMin?parseFloat(minVals[prod.id])||0:(rows&&rows.length>0?Number(rows[0].min_stk)||0:0);
      const newMax=hasMax?parseFloat(maxVals[prod.id])||0:(rows&&rows.length>0?Number(rows[0].max_stk)||0:0);
      const updatePayload={min_stk:newMin,max_stk:newMax,...(hasStk?{stk:finalStk}:{})};
      if(rows&&rows.length>0){
        await sb.from("gp_stock").update(updatePayload).eq("id",rows[0].id);
      }else{
        await sb.from("gp_stock").insert([{product_id:prod.id,local_name:localF,stk:finalStk,min_stk:newMin,max_stk:newMax}]);
      }
      if(hasStk){
        await sb.from("gp_stock_mov").insert([{id:Date.now(),product_id:prod.id,local_name:localF,tipo:esAjuste?"ajuste":"ingreso",cantidad:esAjuste?finalStk-realStk:newStk,stock_antes:realStk,stock_despues:finalStk,usuario:session?.name||"admin",fecha:new Date().toISOString()}]);
      }
      setStockMgt(prev=>{
        const exists=prev.find(s=>s.productId===prod.id&&s.localName===localF);
        if(exists) return prev.map(s=>s.productId===prod.id&&s.localName===localF?{...s,stk:finalStk,min:newMin,max:newMax}:s);
        return[...prev,{productId:prod.id,localName:localF,stk:finalStk,min:newMin,max:newMax}];
      });
      notify(`✓ ${prod.name} guardado`);
      setVals(v=>({...v,[prod.id]:undefined}));
      setMinVals(v=>({...v,[prod.id]:undefined}));
      setMaxVals(v=>({...v,[prod.id]:undefined}));
      setAjusteVals(v=>({...v,[prod.id]:undefined}));
    }catch(e){notify("Error: "+e.message,"err");}
    setSaving(null);
  };

  const openHist=async(prod)=>{
    setHistProd(prod);setHistLoading(true);setHistRows([]);
    const{data}=await sb.from("gp_stock_mov").select("*").eq("product_id",prod.id).eq("local_name",localF).order("fecha",{ascending:false}).limit(200);
    setHistRows(data||[]);setHistLoading(false);
  };

  const exportPedidoPDF=()=>{
    const items=bajosMinimo.map(p=>{const stk=getStk(p.id);const max=getMax(p.id);const pedir=Math.max(0,max-stk);return{...p,stk,max,pedir};}).filter(p=>p.pedir>0);
    if(!items.length){notify("Sin productos para pedir","err");return;}
    const rows=items.map(i=>`<tr><td>${i.code||"—"}</td><td>${i.name}</td><td>${i.cat}</td><td style="color:red;font-weight:700">${i.unit==="kg"?fmtW(i.stk):`${i.stk}u`}</td><td>${i.unit==="kg"?fmtW(i.max):`${i.max}u`}</td><td style="color:green;font-weight:900">${i.unit==="kg"?fmtW(i.pedir):`${i.pedir}u`}</td></tr>`).join("");
    const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:Arial;padding:20px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccc;padding:6px;font-size:12px}th{background:#f0f0f0}.noprint{margin-bottom:12px}@media print{.noprint{display:none}}</style></head><body><div class="noprint"><button onclick="window.print()">🖨️ Imprimir</button></div><h2>Pedido de Stock · ${localF}</h2><p>Fecha: ${todayStr()}</p><table><thead><tr><th>#</th><th>Producto</th><th>Cat.</th><th>Stock actual</th><th>Máximo</th><th>A pedir</th></tr></thead><tbody>${rows}</tbody></table></body></html>`;
    const w=window.open("","_blank");if(w){w.document.write(html);w.document.close();}
  };

  const CATEGORIES=["Perro","Gato","Accesorios","Granja","Golosinas"];
  const filtered=prods.filter(p=>{
    const matchQ=p.name.toLowerCase().includes(q.toLowerCase())||(p.code&&p.code.toLowerCase().includes(q.toLowerCase()));
    const matchCat=catF==="Todas"||p.cat===catF;
    if(!matchQ||!matchCat) return false;
    if(soloMinimos){const min=getMin(p.id);return min>0&&getStk(p.id)<=min;}
    return true;
  }).sort((a,b)=>a.name.localeCompare(b.name,"es",{sensitivity:"base"}));
  const bajosMinimo=prods.filter(p=>{const min=getMin(p.id);return min>0&&getStk(p.id)<=min;});

  return(
    <div className="fade">
      <div style={{marginBottom:16,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div><h1 style={{fontSize:18,fontWeight:800,margin:0}}>Stock por Local</h1><p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>ADMINISTRADOR · EDICIÓN LIBRE</p></div>
        <Btn v="gh" onClick={fetchAll} disabled={loading}><Ic n="spin" s={13}/>Actualizar</Btn>
      </div>

      {/* Selector local */}
      <div style={{marginBottom:16}}>
        <div style={{fontSize:9,fontWeight:700,letterSpacing:2,textTransform:"uppercase",color:"#3d5060",marginBottom:8}}>Seleccioná un local para ajustar stock</div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {localesSinDepo.map(l=>(
            <button key={l} onClick={()=>{setLocalF(l);setVals({});setMinVals({});setMaxVals({});setAjusteVals({});}} style={{padding:"7px 16px",borderRadius:7,border:`2px solid ${localF===l?"#00d4ff":"#192a38"}`,background:localF===l?"#021520":"transparent",color:localF===l?"#00d4ff":"#ffffff",cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:localF===l?800:400}}>
              📍 {l}
            </button>
          ))}
        </div>
      </div>

      {localF&&<>
        {/* Banner */}
        <div style={{background:"#021520",border:"2px solid #00d4ff66",borderRadius:10,padding:"14px 20px",marginBottom:12,textAlign:"center"}}>
          <div style={{fontSize:9,fontWeight:700,letterSpacing:3,color:"#00d4ff",textTransform:"uppercase",marginBottom:4}}>Stock activo</div>
          <div style={{fontSize:22,fontWeight:900,color:"#00d4ff",letterSpacing:1}}>📍 {localF}</div>
          <div style={{fontSize:10,color:"#ffffff",marginTop:4}}>{filtered.length} productos</div>
        </div>

        {/* Búsqueda */}
        <div style={{display:"flex",gap:8,marginBottom:10,alignItems:"center",flexWrap:"wrap"}}>
          <div style={{flex:1,position:"relative",minWidth:160}}><Inp placeholder="Buscar producto..." value={q} onChange={(e)=>setQ(e.target.value)} sx={{paddingLeft:34}}/><span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",opacity:.5}}><Ic n="srch" s={13}/></span></div>
          <Sel value={catF} onChange={(e)=>setCatF(e.target.value)} sx={{width:130}}>
            <option value="Todas">Todas las cats.</option>
            {CATEGORIES.map(c=><option key={c}>{c}</option>)}
          </Sel>
          <label style={{display:"flex",alignItems:"center",gap:5,cursor:"pointer",background:soloMinimos?"#110305":"transparent",border:`1px solid ${soloMinimos?"#ff444466":"#192a38"}`,borderRadius:6,padding:"5px 10px"}}>
            <input type="checkbox" checked={soloMinimos} onChange={(e)=>setSoloMinimos(e.target.checked)} style={{accentColor:"#ff4444"}}/>
            <span style={{fontSize:10,color:soloMinimos?"#ff4444":"#ffffff",fontWeight:soloMinimos?700:400}}>⚠ Solo bajo mínimo ({bajosMinimo.length})</span>
          </label>
          {bajosMinimo.length>0&&<Btn v="cy" sx={{padding:"5px 10px",fontSize:9}} onClick={exportPedidoPDF}><Ic n="prt" s={11}/>PDF Pedido</Btn>}
        </div>

        <Card sx={{overflow:"hidden"}}>
          <div style={{padding:"9px 14px",borderBottom:"1px solid #192a38",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:8,fontWeight:700,letterSpacing:2.5,color:"#ffffff",textTransform:"uppercase"}}>Stock · <span style={{color:"#00d4ff"}}>{localF}</span></span>
            <span style={{fontSize:10,color:"#00d4ff"}}>{filtered.length} productos</span>
          </div>
          {loading?<div style={{padding:20,textAlign:"center",color:"#ffffff"}}>Cargando stock...</div>:
          <table style={{fontSize:11}}>
            <thead><tr>
              <th>Producto</th><th>Cat.</th><th>Stock Actual</th>
              <th style={{color:"#00cc55"}}>Mín.</th>
              <th style={{color:"#00d4ff"}}>Máx.</th>
              <th>Modo</th><th>Cantidad</th><th>Quedará</th><th></th>
            </tr></thead>
            <tbody>{filtered.map((p)=>{
              const stk=getStk(p.id);
              const min=getMin(p.id);
              const max=getMax(p.id);
              const[,,catTx,catEm]=CAT_STYLE[p.cat]||["","","#fff",""];
              const edited=vals[p.id]!==undefined;
              const esAjuste=ajusteVals[p.id]===true;
              const inputVal=edited?parseFloat(vals[p.id])||0:0;
              const preview=edited?(esAjuste?inputVal:stk<0?inputVal+stk:stk+inputVal):null;
              const bajMin=min>0&&stk<=min;
              return(
                <tr key={p.id} style={{background:bajMin?"#0d0205":"transparent"}}>
                  <td style={{fontWeight:700,color:"#ffffff",maxWidth:130,wordBreak:"break-word"}}>{catEm} {p.name}{p.code&&<span style={{marginLeft:6,fontFamily:"monospace",fontSize:10,color:"#00d4ff"}}>#{p.code}</span>}{bajMin&&<span style={{marginLeft:6,fontSize:9,color:"#ff4444",fontWeight:900}}>⚠ BAJO MÍN.</span>}</td>
                  <td><span style={{fontSize:9,background:"#192a38",color:catTx,padding:"2px 7px",borderRadius:10,fontWeight:700}}>{p.cat}</span></td>
                  <td><span style={{fontWeight:800,color:stk<0?"#ff4444":bajMin?"#ff6666":"#00cc55"}}>{p.unit==="kg"?fmtW(stk):`${stk} u`}{stk<0?" ⚠":""}</span></td>
                  <td>
                    <input type="number" step={p.unit==="kg"?".5":"1"} min="0"
                      placeholder={min>0?String(min):"mín"}
                      value={minVals[p.id]!==undefined?minVals[p.id]:""}
                      onChange={(e)=>setMinVals(v=>({...v,[p.id]:e.target.value}))}
                      style={{width:52,fontSize:10,background:minVals[p.id]!==undefined?"#021408":"#060f1a",border:`1px solid ${minVals[p.id]!==undefined?"#00882266":"#192a38"}`,color:"#00cc55",padding:"3px 4px",borderRadius:5,fontFamily:"inherit",outline:"none",textAlign:"center"}}/>
                  </td>
                  <td>
                    <input type="number" step={p.unit==="kg"?".5":"1"} min="0"
                      placeholder={max>0?String(max):"máx"}
                      value={maxVals[p.id]!==undefined?maxVals[p.id]:""}
                      onChange={(e)=>setMaxVals(v=>({...v,[p.id]:e.target.value}))}
                      style={{width:52,fontSize:10,background:maxVals[p.id]!==undefined?"#021520":"#060f1a",border:`1px solid ${maxVals[p.id]!==undefined?"#00d4ff66":"#192a38"}`,color:"#00d4ff",padding:"3px 4px",borderRadius:5,fontFamily:"inherit",outline:"none",textAlign:"center"}}/>
                  </td>
                  <td>
                    <button onClick={()=>setAjusteVals(v=>({...v,[p.id]:!v[p.id]}))}
                      style={{fontSize:8,fontWeight:800,padding:"3px 6px",borderRadius:6,
                        border:`1px solid ${ajusteVals[p.id]?"#ff990055":"#00882255"}`,
                        background:ajusteVals[p.id]?"#140800":"#021408",
                        color:ajusteVals[p.id]?"#ff9900":"#00cc55",
                        cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}>
                      {ajusteVals[p.id]?"= Ajuste":"+ Ingreso"}
                    </button>
                  </td>
                  <td>
                    <input type="number" step={p.unit==="kg"?".5":"1"}
                      value={edited?vals[p.id]:0}
                      onChange={(e)=>setVals(v=>({...v,[p.id]:e.target.value}))}
                      onFocus={(e)=>e.target.select()}
                      style={{width:76,fontSize:11,background:edited?(ajusteVals[p.id]?"#140800":"#021408"):"#060f1a",border:`1px solid ${edited?(ajusteVals[p.id]?"#ff990055":"#00cc55"):"#192a38"}`,color:"#ffffff",padding:"4px 6px",borderRadius:6,fontFamily:"inherit",outline:"none"}}/>
                  </td>
                  <td>
                    {preview!==null
                      ?<span style={{fontWeight:800,fontSize:12,color:preview<0?"#ff4444":"#00cc55"}}>
                        {p.unit==="kg"?fmtW(preview):`${preview} u`}
                        {esAjuste&&edited&&<span style={{fontSize:10,marginLeft:4,color:preview-stk>0?"#00cc55":preview-stk<0?"#ff4444":"#ffffff",fontWeight:700}}>
                          ({preview-stk>0?"+":""}{p.unit==="kg"?fmtW(preview-stk):`${preview-stk} u`})
                        </span>}
                      </span>
                      :<span style={{color:"#ffffff",fontSize:11}}>—</span>}
                  </td>
                  <td>
                    <div style={{display:"flex",gap:5}}>
                      <Btn v="g" sx={{padding:"4px 10px",fontSize:9}} onClick={()=>saveStk(p)} disabled={saving===p.id}>
                        {saving===p.id?<><Ic n="spin" s={11}/>...</>:<><Ic n="ok" s={11}/>Guardar</>}
                      </Btn>
                      <Btn v="gh" sx={{padding:"4px 8px",fontSize:9}} onClick={()=>openHist(p)} title="Ver historial">
                        <Ic n="hist" s={11}/>
                      </Btn>
                    </div>
                  </td>
                </tr>
              );
            })}
            </tbody>
          </table>}
        </Card>
      </>}

      {/* Modal historial */}
      {histProd&&<Modal close={()=>setHistProd(null)} w={460}>
        <div style={{padding:22}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div>
              <h2 style={{margin:0,fontSize:15,fontWeight:800}}>Historial · {histProd.name}</h2>
              <div style={{fontSize:9,color:"#ffffff",marginTop:3,letterSpacing:2}}>📍 {localF} · últimos 200 movimientos</div>
            </div>
            <Btn v="gh" sx={{padding:"3px 8px"}} onClick={()=>setHistProd(null)}><Ic n="x" s={13}/></Btn>
          </div>
          {histLoading&&<div style={{padding:20,textAlign:"center",color:"#ffffff"}}>Cargando...</div>}
          {!histLoading&&histRows.length===0&&<div style={{padding:20,textAlign:"center",color:"#ffffff"}}>Sin movimientos registrados</div>}
          {!histLoading&&histRows.length>0&&<div style={{maxHeight:"60vh",overflowY:"auto"}}><table>
            <thead><tr><th>Fecha</th><th>Tipo</th><th>Cant.</th><th>Antes</th><th>Después</th><th>Usuario</th></tr></thead>
            <tbody>{histRows.map((r,i)=>(
              <tr key={i}>
                <td style={{fontSize:10}}>{new Date(r.fecha).toLocaleString("es-AR",{hour12:false})}</td>
                <td><span style={{fontSize:9,fontWeight:700,padding:"2px 7px",borderRadius:8,background:r.tipo==="venta"?"#110305":r.tipo==="ingreso"?"#03120a":"#080410",color:r.tipo==="venta"?"#ff4444":r.tipo==="ingreso"?"#00cc55":"#cc44ff"}}>{r.tipo}</span></td>
                <td style={{fontWeight:800,color:r.tipo==="venta"?"#ff4444":r.cantidad>0?"#00cc55":"#ff9900"}}>{r.tipo==="venta"?"-":r.cantidad>0?"+":""}{histProd.unit==="kg"?fmtW(Math.abs(r.cantidad)):`${Math.abs(r.cantidad)} u`}</td>
                <td style={{color:"#ffffff",fontSize:11}}>{histProd.unit==="kg"?fmtW(r.stock_antes):`${r.stock_antes} u`}</td>
                <td style={{color:"#00d4ff",fontSize:11}}>{histProd.unit==="kg"?fmtW(r.stock_despues):`${r.stock_despues} u`}</td>
                <td style={{color:"#ffffff",fontSize:10}}>{r.usuario}</td>
              </tr>
            ))}</tbody>
          </table></div>}
        </div>
      </Modal>}
    </div>
  );
}

function UserMgmt({users,notify,session,loadAll,localeNames}) {
  const[modal,setModal]=useState(false);const[form,setForm]=useState(null);const[saving,setSaving]=useState(false);
  const openNew=()=>{setForm({name:"",username:"",password:"",role:"vendedor",local:"",active:true});setModal(true);};
  const openEdit=(u)=>{setForm({...u});setModal(true);};
  const save=async()=>{
    if(!form.name||!form.username||!form.password){notify("Completá todos los campos","err");return;}
    setSaving(true);
    try{
      if(form.id) await sb.from("gp_users").update({name:form.name,username:form.username,password:form.password,role:form.role,local:form.local||"",active:form.active}).eq("id",form.id);
      else{
        const dup=users.find((u)=>u.username===form.username);
        if(dup){notify("Username ya existe","err");setSaving(false);return;}
        await sb.from("gp_users").insert([{name:form.name,username:form.username,password:form.password,role:form.role,local:form.local||"",active:form.active!==false}]);
      }
      notify(form.id?"Actualizado":"Creado");loadAll();setModal(false);
    }catch(e){notify("Error","err");}
    setSaving(false);
  };
  const toggle=async(u)=>{if(u.id===session.id){notify("No podés desactivarte","err");return;}await sb.from("gp_users").update({active:!u.active}).eq("id",u.id);loadAll();};
  const del=async(id)=>{if(id===session.id){notify("No podés eliminarte","err");return;}await sb.from("gp_users").delete().eq("id",id);notify("Eliminado");loadAll();};
  const LOCALES_OPT=["", ...localeNames];
  return(
    <div className="fade">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}><div><h1 style={{fontSize:18,fontWeight:800,margin:0}}>Usuarios</h1><p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>{users.length} USUARIOS</p></div><Btn v="g" onClick={openNew}><Ic n="plus" s={13}/>Nuevo</Btn></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(255px,1fr))",gap:12}}>
        {users.map((u)=>(<Card key={u.id} sx={{padding:17}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}><div style={{display:"flex",alignItems:"center",gap:9}}><div style={{width:34,height:34,borderRadius:"50%",background:u.role==="admin"?"#110310":"#021210",border:`2px solid ${u.role==="admin"?"#cc44ff33":"#00883333"}`,display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n={u.role==="admin"?"shld":"usr"} s={14} c={u.role==="admin"?"#cc44ff":"#00cc55"}/></div><div><div style={{fontSize:13,fontWeight:800,color:"#ffffff"}}>{u.name}</div><div style={{fontSize:9,color:"#ffffff",fontFamily:"monospace"}}>@{u.username}{u.local&&<span style={{marginLeft:5,color:"#00d4ff"}}>· 📍{u.local}</span>}</div></div></div><Chip t={u.role}/></div><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><span style={{fontSize:8,fontWeight:700,background:u.active?"#021408":"#130900",color:u.active?"#00cc55":"#ff9900",padding:"3px 9px",borderRadius:10,letterSpacing:1}}>{u.active?"ACTIVO":"INACTIVO"}</span>{u.id!==session.id&&(<div style={{display:"flex",gap:5}}><Btn v="gh" sx={{padding:"3px 6px",fontSize:9}} onClick={()=>openEdit(u)}><Ic n="edit" s={11}/></Btn><Btn v="gh" sx={{padding:"3px 6px",fontSize:9,color:u.active?"#ff5555":"#00cc55"}} onClick={()=>toggle(u)}>{u.active?"Off":"On"}</Btn><Btn v="r" sx={{padding:"3px 6px",fontSize:9}} onClick={()=>del(u.id)}><Ic n="del" s={11}/></Btn></div>)}{u.id===session.id&&<span style={{fontSize:9,color:"#ffffff"}}>← vos</span>}</div></Card>))}
      </div>
      {modal&&form&&(<Modal close={()=>setModal(false)} w={420}><div style={{padding:22}}><h2 style={{margin:"0 0 16px",fontSize:15,fontWeight:800}}>{form.id?"Editar":"Nuevo"} Usuario</h2><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11}}><div style={{gridColumn:"1/-1"}}><Lbl t="Nombre"/><Inp value={form.name} onChange={(e)=>setForm((f)=>({...f,name:e.target.value}))}/></div><div><Lbl t="Username"/><Inp value={form.username} onChange={(e)=>setForm((f)=>({...f,username:e.target.value}))}/></div><div><Lbl t="Contraseña"/><Inp value={form.password} onChange={(e)=>setForm((f)=>({...f,password:e.target.value}))}/></div><div><Lbl t="Rol"/><Sel value={form.role} onChange={(e)=>setForm((f)=>({...f,role:e.target.value}))}><option value="vendedor">Vendedor</option><option value="admin">Admin</option><option value="visor">Visor</option></Sel></div><div><Lbl t="Local"/><Sel value={form.local||""} onChange={(e)=>setForm((f)=>({...f,local:e.target.value}))}>{LOCALES_OPT.map(l=><option key={l} value={l}>{l||"— Sin local —"}</option>)}</Sel></div><div style={{gridColumn:"1/-1",display:"flex",alignItems:"center",gap:8}}><input type="checkbox" checked={form.active!==false} onChange={(e)=>setForm((f)=>({...f,active:e.target.checked}))} style={{accentColor:"#00cc55"}}/><span style={{fontSize:12,color:"#ffffff"}}>Activo</span></div></div><div style={{display:"flex",gap:9,marginTop:14,justifyContent:"flex-end"}}><Btn v="gh" onClick={()=>setModal(false)}>Cancelar</Btn><Btn v="g" onClick={save} disabled={saving}>{saving?"Guardando...":"Guardar"}</Btn></div></div></Modal>)}
    </div>
  );
}

function AdminProfile({session,setSession,notify,loadAll}) {
  const[name,setName]=useState(session.name);const[username,setUsername]=useState(session.username);const[pwOld,setPwOld]=useState("");const[pwNew,setPwNew]=useState("");const[pwConf,setPwConf]=useState("");const[showPw,setShowPw]=useState(false);const[saving,setSaving]=useState(false);
  const saveProfile=async()=>{
    if(!name.trim()||!username.trim()){notify("Campos requeridos","err");return;}
    setSaving(true);
    try{
      await sb.from("gp_users").update({name:name.trim(),username:username.trim()}).eq("id",session.id);
      const updated={...session,name:name.trim(),username:username.trim()};
      setSession(updated);try{sessionStorage.setItem("gp_sess",JSON.stringify(updated));}catch{}
      notify("Perfil actualizado ✓");loadAll();
    }catch(e){notify("Error","err");}
    setSaving(false);
  };
  const savePassword=async()=>{
    const{data:cur}=await sb.from("gp_users").select("password").eq("id",session.id).single();
    if(cur?.password!==pwOld){notify("Contraseña incorrecta","err");return;}
    if(!pwNew||pwNew.length<4){notify("Mínimo 4 caracteres","err");return;}
    if(pwNew!==pwConf){notify("No coinciden","err");return;}
    setSaving(true);
    try{await sb.from("gp_users").update({password:pwNew}).eq("id",session.id);setPwOld("");setPwNew("");setPwConf("");notify("Contraseña actualizada ✓");}catch(e){notify("Error","err");}
    setSaving(false);
  };
  return(
    <div className="fade" style={{maxWidth:540,margin:"0 auto"}}>
      <div style={{marginBottom:20}}><h1 style={{fontSize:18,fontWeight:800,margin:0}}>Mi Perfil</h1></div>
      <Card sx={{padding:20,marginBottom:14}}>
        <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:18}}><div style={{width:52,height:52,borderRadius:"50%",background:"#110310",border:"2px solid #cc44ff44",display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n="shld" s={22} c="#cc44ff"/></div><div><div style={{fontSize:16,fontWeight:800,color:"#ffffff"}}>{session.name}</div><div style={{fontSize:10,color:"#ffffff"}}>@{session.username} · Admin</div></div></div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11,marginBottom:14}}><div><Lbl t="Nombre"/><Inp value={name} onChange={(e)=>setName(e.target.value)}/></div><div><Lbl t="Username"/><Inp value={username} onChange={(e)=>setUsername(e.target.value)}/></div></div>
        <div style={{display:"flex",justifyContent:"flex-end"}}><Btn v="g" onClick={saveProfile} disabled={saving}>{saving?"Guardando...":"Guardar"}</Btn></div>
      </Card>
      <Card sx={{padding:20}}>
        <div style={{fontSize:11,fontWeight:700,color:"#ffffff",marginBottom:14,display:"flex",alignItems:"center",gap:7}}><Ic n="key" s={14} c="#00d4ff"/>Cambiar Contraseña</div>
        <div style={{marginBottom:11}}><Lbl t="Actual"/><div style={{position:"relative"}}><Inp type={showPw?"text":"password"} value={pwOld} onChange={(e)=>setPwOld(e.target.value)} placeholder="••••••••"/><button onClick={()=>setShowPw((s)=>!s)} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:"#ffffff",cursor:"pointer",fontSize:11}}>{showPw?"🙈":"👁"}</button></div></div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11,marginBottom:11}}><div><Lbl t="Nueva"/><Inp type={showPw?"text":"password"} value={pwNew} onChange={(e)=>setPwNew(e.target.value)}/></div><div><Lbl t="Confirmar"/><Inp type={showPw?"text":"password"} value={pwConf} onChange={(e)=>setPwConf(e.target.value)}/></div></div>
        {pwNew&&pwConf&&<div style={{fontSize:11,marginBottom:10,color:pwNew===pwConf?"#00cc55":"#ff6666"}}>{pwNew===pwConf?"✓ Coinciden":"✗ No coinciden"}</div>}
        <div style={{display:"flex",justifyContent:"flex-end"}}><Btn v="cy" onClick={savePassword} disabled={saving}><Ic n="key" s={13}/>Actualizar</Btn></div>
      </Card>
    </div>
  );
}

function Proveedores({notify}) {
  const[provs,setProvs]=useState([]);
  const[saldos,setSaldos]=useState({}); // {provId: {deuda, pagado, facturado}}
  const[loading,setLoading]=useState(true);
  const[modal,setModal]=useState(false);
  const[form,setForm]=useState(null);
  const[saving,setSaving]=useState(false);
  const[detId,setDetId]=useState(null);
  const[pagos,setPagos]=useState([]);
  const[facturas,setFacturas]=useState([]);
  const[tab,setTab]=useState("facturas");
  const[pagoModal,setPagoModal]=useState(false);
  const[factModal,setFactModal]=useState(false);
  const[pagoForm,setPagoForm]=useState(null);
  const[factForm,setFactForm]=useState(null);
  const[selectedFacts,setSelectedFacts]=useState([]);
  const[descuentoPct,setDescuentoPct]=useState("");
  const[tipoPagoPanel,setTipoPagoPanel]=useState("efectivo");
  const[mixedPago,setMixedPago]=useState(false);
  const[montoEfectivo,setMontoEfectivo]=useState("");
  const[q,setQ]=useState("");
  const[confirmDel,setConfirmDel]=useState(null);

  const load=async()=>{
    setLoading(true);
    const{data}=await sb.from("gp_proveedores").select("*").order("nombre");
    setProvs(data||[]);
    // Load summary saldos for all proveedores
    const[fc,pg]=await Promise.all([
      sb.from("gp_prov_facturas").select("proveedor_id,monto,pagada"),
      sb.from("gp_prov_pagos").select("proveedor_id,monto"),
    ]);
    const map={};
    (fc.data||[]).forEach(f=>{
      if(!map[f.proveedor_id]) map[f.proveedor_id]={facturado:0,pendiente:0,pagado:0};
      map[f.proveedor_id].facturado+=Number(f.monto)||0;
      if(!f.pagada) map[f.proveedor_id].pendiente+=Number(f.monto)||0;
    });
    (pg.data||[]).forEach(p=>{
      if(!map[p.proveedor_id]) map[p.proveedor_id]={facturado:0,pendiente:0,pagado:0};
      map[p.proveedor_id].pagado+=Number(p.monto)||0;
    });
    // Real deuda = pendiente - saldo a favor
    Object.keys(map).forEach(id=>{
      const m=map[id];
      const saldoFavor=Math.max(0,m.pagado-m.facturado);
      m.deuda=Math.max(0,m.pendiente-saldoFavor);
      m.saldoFavor=saldoFavor;
    });
    setSaldos(map);
    setLoading(false);
  };

  const loadDet=async(pid)=>{
    const[pg,fc]=await Promise.all([
      sb.from("gp_prov_pagos").select("*").eq("proveedor_id",pid).order("fecha",{ascending:false}),
      sb.from("gp_prov_facturas").select("*").eq("proveedor_id",pid).order("fecha",{ascending:false}),
    ]);
    setPagos(pg.data||[]);
    setFacturas(fc.data||[]);
  };

  useEffect(()=>{load();},[]);

  const openNew=()=>{setForm({nombre:"",cuit:"",telefono:"",vendedor:"",email:"",direccion:"",condiciones:"",descuentos:"",dias_plazo:0,notas:"",activo:true});setModal(true);};
  const openEdit=(p)=>{setForm({...p});setModal(true);};

  const save=async()=>{
    if(!form.nombre.trim()){notify("Nombre requerido","err");return;}
    setSaving(true);
    try{
      if(form.id) await sb.from("gp_proveedores").update({nombre:form.nombre,cuit:form.cuit,telefono:form.telefono,vendedor:form.vendedor,email:form.email,direccion:form.direccion,condiciones:form.condiciones,descuentos:form.descuentos,dias_plazo:parseInt(form.dias_plazo)||0,notas:form.notas,activo:form.activo}).eq("id",form.id);
      else await sb.from("gp_proveedores").insert([{nombre:form.nombre,cuit:form.cuit,telefono:form.telefono,vendedor:form.vendedor,email:form.email,direccion:form.direccion,condiciones:form.condiciones,descuentos:form.descuentos,dias_plazo:parseInt(form.dias_plazo)||0,notas:form.notas,activo:form.activo!==false}]);
      notify(form.id?"Proveedor actualizado":"Proveedor creado");setModal(false);load();
    }catch(e){notify("Error","err");}
    setSaving(false);
  };

  const del=async(id)=>{await sb.from("gp_proveedores").delete().eq("id",id);notify("Eliminado");setConfirmDel(null);load();};

  const savePago=async()=>{
    const esPagoACuenta=selectedFacts.length===0;
    const montoBase=esPagoACuenta
      ?parseFloat(pagoForm?.monto||"0")
      :selectedFacts.reduce((a,b)=>a+Number(b.monto),0);
    if(montoBase<=0){notify(esPagoACuenta?"Ingresá un monto":"Seleccioná facturas o ingresá monto","err");return;}
    const descPct=parseFloat(descuentoPct)||0;
    const montoFinal=esPagoACuenta?montoBase:montoBase*(1-descPct/100);
    const efVal=mixedPago?parseFloat(montoEfectivo)||0:0;
    const trVal=mixedPago?Math.max(0,montoFinal-efVal):0;
    const tipoStr=mixedPago?`efectivo + transferencia`:tipoPagoPanel;
    const refs=selectedFacts.map(f=>f.numero||`#${f.id}`).join(", ");
    setSaving(true);
    try{
      const notas=(pagoForm?.notas||"")
        +(descPct>0?` [Desc. ${descPct}% sobre ${fmtM(montoBase)}]`:"")
        +(mixedPago?` [Ef: ${fmtM(efVal)} / Transf: ${fmtM(trVal)}]`:"")
        +(esPagoACuenta?" [PAGO A CUENTA]":"");
      await sb.from("gp_prov_pagos").insert([{
        proveedor_id:detId,fecha:pagoForm.fecha,monto:montoFinal,
        tipo:tipoStr,factura:refs||"",es_blanco:pagoForm.es_blanco,notas
      }]);
      if(!esPagoACuenta){
        for(const f of selectedFacts){
          await sb.from("gp_prov_facturas").update({pagada:true}).eq("id",f.id);
        }
      }
      notify(esPagoACuenta?`Pago a cuenta registrado: ${fmtM(montoFinal)}`:`Pago registrado${descPct>0?` · Ahorro ${fmtM(montoBase-montoFinal)}`:""}`);
      setPagoModal(false);setSelectedFacts([]);setDescuentoPct("");setTipoPagoPanel("efectivo");setMixedPago(false);setMontoEfectivo("");loadDet(detId);
    }catch(e){notify("Error","err");}
    setSaving(false);
  };

  const saveFact=async()=>{
    if(!factForm.monto||parseFloat(factForm.monto)<=0){notify("Monto inválido","err");return;}
    setSaving(true);
    try{
      if(factForm.id){
        await sb.from("gp_prov_facturas").update({
          fecha:factForm.fecha,fecha_vencimiento:factForm.fecha_vencimiento||null,
          numero:factForm.numero,monto:parseFloat(factForm.monto),
          es_blanco:factForm.es_blanco,concepto:factForm.concepto,
          notas:factForm.notas,razon_social:factForm.razon_social||"Torres"
        }).eq("id",factForm.id);
        notify("Factura actualizada");
      } else {
        await sb.from("gp_prov_facturas").insert([{
          proveedor_id:detId,fecha:factForm.fecha,fecha_vencimiento:factForm.fecha_vencimiento||null,
          numero:factForm.numero,monto:parseFloat(factForm.monto),
          es_blanco:factForm.es_blanco,concepto:factForm.concepto,
          pagada:false,notas:factForm.notas,razon_social:factForm.razon_social||"Torres"
        }]);
        notify("Factura registrada");
      }
      setFactModal(false);loadDet(detId);
    }catch(e){notify("Error","err");}
    setSaving(false);
  };

  const togglePagada=async(f)=>{
    await sb.from("gp_prov_facturas").update({pagada:!f.pagada}).eq("id",f.id);
    loadDet(detId);
  };

  const vis=provs.filter(p=>p.nombre.toLowerCase().includes(q.toLowerCase())||(p.vendedor&&p.vendedor.toLowerCase().includes(q.toLowerCase())));
  const detProv=provs.find(p=>p.id===detId);
  const totalPagos=pagos.reduce((a,b)=>a+Number(b.monto),0);
  const totalFacturado=facturas.reduce((a,b)=>a+Number(b.monto),0);
  const totalPendiente=facturas.filter(f=>!f.pagada).reduce((a,b)=>a+Number(b.monto),0);
  const saldoFavor=Math.max(0,totalPagos-totalFacturado);
  const saldoReal=Math.max(0,totalPendiente-saldoFavor);
  const hoy=todayStr();

  return(
    <div className="fade">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div><h1 style={{fontSize:18,fontWeight:800,margin:0}}>Proveedores</h1><p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>{provs.length} REGISTROS</p></div>
        <Btn v="g" onClick={openNew}><Ic n="plus" s={13}/>Nuevo</Btn>
      </div>
      <div style={{position:"relative",marginBottom:8}}><Inp placeholder="Buscar por nombre o vendedor..." value={q} onChange={(e)=>setQ(e.target.value)} sx={{paddingLeft:34}}/><span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",opacity:.5}}><Ic n="srch" s={13}/></span></div>
      {(()=>{
        const deudaTotal=Object.values(saldos).reduce((a,b)=>a+(b.deuda||0),0);
        if(deudaTotal<=0) return null;
        return(
          <div style={{display:"flex",alignItems:"center",gap:10,background:"#110305",border:"1px solid #ff444433",borderRadius:8,padding:"8px 14px",marginBottom:12}}>
            <span style={{fontSize:11,color:"#ffffff"}}>Deuda total a proveedores:</span>
            <span style={{fontSize:16,fontWeight:900,color:"#ff4444"}}>{fmtM(deudaTotal)}</span>
            <span style={{fontSize:9,color:"#ffffff",marginLeft:4}}>{Object.values(saldos).filter(s=>s.deuda>0).length} proveedores con deuda</span>
          </div>
        );
      })()}

      {loading&&<div style={{padding:20,textAlign:"center",color:"#ffffff"}}>Cargando...</div>}
      {!loading&&<Card sx={{overflow:"hidden"}}>
        <table>
          <thead><tr><th>Proveedor</th><th>Vendedor</th><th>Plazo</th><th style={{color:"#ff9900"}}>Facturado</th><th style={{color:"#00cc55"}}>Pagado</th><th style={{color:"#ff4444"}}>Deuda</th><th>Estado</th><th></th></tr></thead>
          <tbody>{vis.map(p=>{
            const s=saldos[p.id]||{facturado:0,pagado:0,deuda:0,saldoFavor:0};
            return(<tr key={p.id}>
            <td style={{fontWeight:700,color:"#ffffff"}}>{p.nombre}</td>
            <td style={{color:"#ffffff"}}>{p.vendedor||"—"}</td>
            <td style={{color:"#00d4ff",fontWeight:700}}>{p.dias_plazo?`${p.dias_plazo}d`:"—"}</td>
            <td style={{color:"#ff9900",fontWeight:700}}>{s.facturado>0?fmtM(s.facturado):"—"}</td>
            <td style={{color:"#00cc55",fontWeight:700}}>{s.pagado>0?fmtM(s.pagado):"—"}</td>
            <td>
              {s.saldoFavor>0
                ?<span style={{color:"#00d4ff",fontWeight:700}}>▲ {fmtM(s.saldoFavor)}</span>
                :s.deuda>0
                  ?<span style={{color:"#ff4444",fontWeight:800}}>{fmtM(s.deuda)}</span>
                  :<span style={{color:"#00cc55",fontSize:11}}>✓ Al día</span>}
            </td>
            <td><span style={{fontSize:9,fontWeight:700,padding:"2px 8px",borderRadius:10,background:p.activo?"#021408":"#130900",color:p.activo?"#00cc55":"#ff9900",border:`1px solid ${p.activo?"#00882233":"#ff990033"}`}}>{p.activo?"ACTIVO":"INACTIVO"}</span></td>
            <td><div style={{display:"flex",gap:4}}>
              <Btn v="cy" sx={{padding:"3px 6px",fontSize:9}} onClick={()=>{setDetId(p.id);setTab("facturas");loadDet(p.id);}}><Ic n="hist" s={11}/>C.Cte</Btn>
              <Btn v="gh" sx={{padding:"3px 6px",fontSize:9}} onClick={()=>openEdit(p)}><Ic n="edit" s={11}/></Btn>
              <Btn v="r" sx={{padding:"3px 6px",fontSize:9}} onClick={()=>setConfirmDel(p)}><Ic n="del" s={11}/></Btn>
            </div></td>
          </tr>);})}
          {vis.length===0&&<tr><td colSpan={8} style={{textAlign:"center",padding:20,color:"#ffffff"}}>Sin proveedores</td></tr>}
          </tbody>
        </table>
      </Card>}

      {/* Modal nuevo/editar proveedor */}
      {modal&&form&&<Modal close={()=>setModal(false)} w={600}><div style={{padding:22}}>
        <h2 style={{margin:"0 0 16px",fontSize:15,fontWeight:800}}>{form.id?"Editar":"Nuevo"} Proveedor</h2>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11}}>
          <div style={{gridColumn:"1/-1"}}><Lbl t="Nombre del proveedor"/><Inp value={form.nombre} onChange={(e)=>setForm(f=>({...f,nombre:e.target.value}))}/></div>
          <div><Lbl t="CUIT"/><Inp value={form.cuit||""} onChange={(e)=>setForm(f=>({...f,cuit:e.target.value}))}/></div>
          <div><Lbl t="Teléfono"/><Inp value={form.telefono||""} onChange={(e)=>setForm(f=>({...f,telefono:e.target.value}))}/></div>
          <div><Lbl t="Vendedor"/><Inp value={form.vendedor||""} onChange={(e)=>setForm(f=>({...f,vendedor:e.target.value}))}/></div>
          <div><Lbl t="Email"/><Inp value={form.email||""} onChange={(e)=>setForm(f=>({...f,email:e.target.value}))}/></div>
          <div style={{gridColumn:"1/-1"}}><Lbl t="Dirección"/><Inp value={form.direccion||""} onChange={(e)=>setForm(f=>({...f,direccion:e.target.value}))}/></div>
          <div><Lbl t="Días plazo de pago"/><Inp type="number" value={form.dias_plazo||0} onChange={(e)=>setForm(f=>({...f,dias_plazo:e.target.value}))}/></div>
          <div style={{display:"flex",alignItems:"center",gap:8,paddingTop:20}}><input type="checkbox" checked={form.activo!==false} onChange={(e)=>setForm(f=>({...f,activo:e.target.checked}))} style={{accentColor:"#00cc55"}}/><span style={{fontSize:12,color:"#ffffff"}}>Activo</span></div>
          <div style={{gridColumn:"1/-1"}}><Lbl t="Condiciones de venta (ej: 10+1, bonificaciones)"/><textarea value={form.condiciones||""} onChange={(e)=>setForm(f=>({...f,condiciones:e.target.value}))} style={{background:"#060f1a",border:"1px solid #192a38",color:"#ffffff",padding:"9px 12px",borderRadius:6,fontFamily:"inherit",fontSize:13,width:"100%",resize:"vertical",minHeight:60,outline:"none",boxSizing:"border-box"}}/></div>
          <div style={{gridColumn:"1/-1"}}><Lbl t="Descuentos extra"/><Inp value={form.descuentos||""} onChange={(e)=>setForm(f=>({...f,descuentos:e.target.value}))}/></div>
          <div style={{gridColumn:"1/-1"}}><Lbl t="Notas / Comentarios"/><textarea value={form.notas||""} onChange={(e)=>setForm(f=>({...f,notas:e.target.value}))} style={{background:"#060f1a",border:"1px solid #192a38",color:"#ffffff",padding:"9px 12px",borderRadius:6,fontFamily:"inherit",fontSize:13,width:"100%",resize:"vertical",minHeight:60,outline:"none",boxSizing:"border-box"}}/></div>
        </div>
        <div style={{display:"flex",gap:9,marginTop:16,justifyContent:"flex-end"}}><Btn v="gh" onClick={()=>setModal(false)}>Cancelar</Btn><Btn v="g" onClick={save} disabled={saving}>{saving?"Guardando...":"Guardar"}</Btn></div>
      </div></Modal>}

      {/* Modal cuenta corriente */}
      {detId&&detProv&&<Modal close={()=>{setDetId(null);setSelectedFacts([]);setDescuentoPct("");}} w={960}><div style={{padding:22}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <div>
            <h2 style={{margin:0,fontSize:16,fontWeight:800}}>{detProv.nombre}</h2>
            <div style={{fontSize:10,color:"#ffffff",marginTop:3}}>{detProv.telefono&&`📞 ${detProv.telefono}`}{detProv.vendedor&&` · Vendedor: ${detProv.vendedor}`}{detProv.dias_plazo?` · Plazo: ${detProv.dias_plazo}d`:""}</div>
          </div>
          <Btn v="gh" sx={{padding:"3px 8px"}} onClick={()=>setDetId(null)}><Ic n="x" s={13}/></Btn>
        </div>
        {detProv.condiciones&&<div style={{background:"#021520",border:"1px solid #00d4ff33",borderRadius:7,padding:"7px 12px",marginBottom:8,fontSize:11,color:"#00d4ff"}}>📋 {detProv.condiciones}</div>}
        {detProv.descuentos&&<div style={{background:"#021408",border:"1px solid #00882233",borderRadius:7,padding:"7px 12px",marginBottom:8,fontSize:11,color:"#00cc55"}}>🎯 {detProv.descuentos}</div>}
        {detProv.notas&&<div style={{background:"#0a0808",border:"1px solid #ff990033",borderRadius:7,padding:"7px 12px",marginBottom:8,fontSize:11,color:"#ff9900"}}>💬 {detProv.notas}</div>}

        {/* Resumen cuenta corriente */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:12}}>
          <div style={{background:"#030810",border:"1px solid #192a38",borderRadius:8,padding:"10px 12px",textAlign:"center"}}><div style={{fontSize:9,color:"#ffffff",letterSpacing:1,marginBottom:3}}>TOTAL FACTURADO</div><div style={{fontSize:15,fontWeight:800,color:"#ff9900"}}>{fmtM(totalFacturado)}</div></div>
          <div style={{background:"#030810",border:"1px solid #192a38",borderRadius:8,padding:"10px 12px",textAlign:"center"}}><div style={{fontSize:9,color:"#ffffff",letterSpacing:1,marginBottom:3}}>TOTAL PAGADO</div><div style={{fontSize:15,fontWeight:800,color:"#00cc55"}}>{fmtM(totalPagos)}</div></div>
          {saldoFavor>0
            ?<div style={{background:"#021520",border:"1px solid #00d4ff44",borderRadius:8,padding:"10px 12px",textAlign:"center"}}><div style={{fontSize:9,color:"#00d4ff",letterSpacing:1,marginBottom:3}}>SALDO A FAVOR</div><div style={{fontSize:15,fontWeight:800,color:"#00d4ff"}}>{fmtM(saldoFavor)}</div></div>
            :<div style={{background:totalPendiente>0?"#110305":"#030810",border:`1px solid ${totalPendiente>0?"#ff333333":"#192a38"}`,borderRadius:8,padding:"10px 12px",textAlign:"center"}}><div style={{fontSize:9,color:"#ffffff",letterSpacing:1,marginBottom:3}}>SALDO PENDIENTE</div><div style={{fontSize:15,fontWeight:800,color:totalPendiente>0?"#ff4444":"#00cc55"}}>{fmtM(totalPendiente)}</div></div>}
          <div style={{background:saldoReal>0?"#110305":"#021408",border:`1px solid ${saldoReal>0?"#ff333333":"#00882233"}`,borderRadius:8,padding:"10px 12px",textAlign:"center"}}><div style={{fontSize:9,color:"#ffffff",letterSpacing:1,marginBottom:3}}>DEUDA REAL</div><div style={{fontSize:15,fontWeight:800,color:saldoReal>0?"#ff4444":"#00cc55"}}>{fmtM(saldoReal)}</div></div>
        </div>

        {/* Tabs */}
        <div style={{display:"flex",gap:8,marginBottom:12}}>
          <button onClick={()=>setTab("facturas")} style={{flex:1,padding:"7px 0",borderRadius:6,border:`1px solid ${tab==="facturas"?"#ff9900":"#192a38"}`,background:tab==="facturas"?"#140800":"transparent",color:tab==="facturas"?"#ff9900":"#ffffff",cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:700}}>🧾 Facturas ({facturas.length})</button>
          <button onClick={()=>setTab("pagos")} style={{flex:1,padding:"7px 0",borderRadius:6,border:`1px solid ${tab==="pagos"?"#00cc55":"#192a38"}`,background:tab==="pagos"?"#021408":"transparent",color:tab==="pagos"?"#00cc55":"#ffffff",cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:700}}>💰 Pagos ({pagos.length})</button>
        </div>

        {tab==="facturas"&&<>
          <div style={{display:"flex",justifyContent:"flex-end",marginBottom:8}}>
            <Btn v="or" sx={{padding:"5px 12px",fontSize:10}} onClick={()=>{setFactForm({fecha:todayStr(),fecha_vencimiento:"",numero:"",monto:"",es_blanco:true,concepto:"",notas:"",razon_social:"Torres"});setFactModal(true);}}><Ic n="plus" s={12}/>Cargar Factura</Btn>
          </div>

          {/* Panel de pago integrado cuando hay seleccionadas */}
          {selectedFacts.length>0&&<div style={{background:"#021408",border:"2px solid #00882266",borderRadius:10,padding:"14px 16px",marginBottom:12}}>
            <div style={{fontSize:11,fontWeight:700,color:"#00cc55",marginBottom:10}}>💰 Pagar {selectedFacts.length} factura{selectedFacts.length>1?"s":""} seleccionada{selectedFacts.length>1?"s":""}</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:8,alignItems:"end",marginBottom:8}}>
              <div><div style={{fontSize:9,color:"#ffffff",letterSpacing:1,marginBottom:3}}>TOTAL SELECCIONADO</div><div style={{fontSize:16,fontWeight:900,color:"#ff9900"}}>{fmtM(selectedFacts.reduce((a,b)=>a+Number(b.monto),0))}</div></div>
              <div><Lbl t="Descuento %"/><Inp type="number" step="0.1" min="0" max="100" placeholder="0" value={descuentoPct} onChange={(e)=>setDescuentoPct(e.target.value)} sx={{fontSize:13}}/></div>
              <div><div style={{fontSize:9,color:"#ffffff",letterSpacing:1,marginBottom:3}}>MONTO FINAL</div><div style={{fontSize:16,fontWeight:900,color:"#00cc55"}}>{fmtM(selectedFacts.reduce((a,b)=>a+Number(b.monto),0)*(1-(parseFloat(descuentoPct)||0)/100))}</div>{(parseFloat(descuentoPct)||0)>0&&<div style={{fontSize:9,color:"#00cc55"}}>Ahorro: {fmtM(selectedFacts.reduce((a,b)=>a+Number(b.monto),0)*(parseFloat(descuentoPct)||0)/100)}</div>}</div>
              <div style={{display:"flex",flexDirection:"column",gap:6}}>
                <Btn v="g" sx={{justifyContent:"center",fontSize:10}} onClick={()=>{setPagoForm({fecha:todayStr(),tipo:tipoPagoPanel,es_blanco:true,notas:""});setPagoModal(true);}}>✓ Confirmar Pago</Btn>
                <Btn v="gh" sx={{justifyContent:"center",fontSize:10}} onClick={()=>{setSelectedFacts([]);setDescuentoPct("");}}>✕ Cancelar</Btn>
              </div>
            </div>
            {/* Forma de pago + mixed */}
            <div style={{display:"flex",gap:12,alignItems:"center",flexWrap:"wrap",marginBottom:6}}>
              <span style={{fontSize:9,color:"#ffffff",letterSpacing:1,textTransform:"uppercase"}}>Forma de pago:</span>
              {["efectivo","transferencia"].map(t=>(
                <label key={t} style={{display:"flex",alignItems:"center",gap:5,cursor:"pointer"}}>
                  <input type="radio" checked={!mixedPago&&tipoPagoPanel===t} onChange={()=>{setTipoPagoPanel(t);setMixedPago(false);}} style={{accentColor:"#00cc55"}}/>
                  <span style={{fontSize:11,color:!mixedPago&&tipoPagoPanel===t?"#00cc55":"#ffffff",fontWeight:!mixedPago&&tipoPagoPanel===t?700:400}}>{t==="efectivo"?"💵 Efectivo":"🏦 Transferencia"}</span>
                </label>
              ))}
              <label style={{display:"flex",alignItems:"center",gap:5,cursor:"pointer"}}>
                <input type="radio" checked={mixedPago} onChange={()=>setMixedPago(true)} style={{accentColor:"#ff9900"}}/>
                <span style={{fontSize:11,color:mixedPago?"#ff9900":"#ffffff",fontWeight:mixedPago?700:400}}>💱 Mixto</span>
              </label>
            </div>
            {mixedPago&&<div style={{display:"flex",gap:10,alignItems:"center",background:"#060f1a",borderRadius:7,padding:"8px 10px"}}>
              <div style={{flex:1}}>
                <div style={{fontSize:9,color:"#ffffff",marginBottom:3}}>💵 Efectivo ($)</div>
                <Inp type="number" step=".01" placeholder="0.00" value={montoEfectivo} onChange={(e)=>setMontoEfectivo(e.target.value)} sx={{fontSize:12}}/>
              </div>
              <div style={{fontSize:12,color:"#ffffff",marginTop:16}}>+</div>
              <div style={{flex:1}}>
                <div style={{fontSize:9,color:"#ffffff",marginBottom:3}}>🏦 Transferencia ($)</div>
                <div style={{background:"#030810",border:"1px solid #192a38",borderRadius:6,padding:"9px 12px",fontSize:12,color:"#3388ff",fontWeight:700}}>{fmtM(Math.max(0,selectedFacts.reduce((a,b)=>a+Number(b.monto),0)*(1-(parseFloat(descuentoPct)||0)/100)-(parseFloat(montoEfectivo)||0)))}</div>
              </div>
            </div>}
            <div style={{fontSize:10,color:"#ffffff",marginTop:6}}>Facturas: {selectedFacts.map(f=>f.numero||`#${f.id}`).join(" · ")}</div>
          </div>}
          {/* Botón pago a cuenta independiente */}
          {selectedFacts.length===0&&<div style={{background:"#03080f",border:"1px solid #3388ff33",borderRadius:8,padding:"10px 14px",marginBottom:10,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{fontSize:11,color:"#3388ff"}}>💸 Registrar pago a cuenta (sin asignar a facturas)</div>
            <Btn v="b" sx={{padding:"5px 12px",fontSize:10}} onClick={()=>{setPagoForm({fecha:todayStr(),monto:"",tipo:"efectivo",es_blanco:true,notas:""});setPagoModal(true);}}>+ Pago a cuenta</Btn>
          </div>}

          <Card sx={{overflow:"hidden",maxHeight:300,overflowY:"auto"}}>
            <table><thead><tr><th style={{width:32}}></th><th>Fecha</th><th>Vencim.</th><th>Nº Factura</th><th>Concepto</th><th>Monto</th><th>Tipo</th><th>Razón Social</th><th>Estado</th><th>Acciones</th></tr></thead>
              <tbody>{facturas.map(f=>{
                const vencida=f.fecha_vencimiento&&f.fecha_vencimiento<hoy&&!f.pagada;
                const seleccionada=selectedFacts.some(s=>s.id===f.id);
                return(<tr key={f.id} style={{background:seleccionada?"#021408":vencida?"#110305":"transparent",cursor:f.pagada?"default":"pointer"}} onClick={()=>{
                  if(f.pagada) return;
                  setSelectedFacts(prev=>seleccionada?prev.filter(s=>s.id!==f.id):[...prev,f]);
                }}>
                  <td onClick={(e)=>e.stopPropagation()}>
                    {!f.pagada&&<input type="checkbox" checked={seleccionada} onChange={(e)=>{e.stopPropagation();setSelectedFacts(prev=>e.target.checked?[...prev,f]:prev.filter(s=>s.id!==f.id));}} style={{accentColor:"#00cc55",cursor:"pointer"}}/>}
                  </td>
                  <td style={{fontSize:11}}>{f.fecha}</td>
                  <td style={{fontSize:11,color:vencida?"#ff4444":"#ffffff",fontWeight:vencida?700:400}}>{f.fecha_vencimiento||"—"}{vencida&&" ⚠"}</td>
                  <td style={{fontSize:11,fontFamily:"monospace",color:"#ffffff"}}>{f.numero||"—"}</td>
                  <td style={{fontSize:11,color:"#ffffff"}}>{f.concepto||"—"}</td>
                  <td style={{color:"#ff9900",fontWeight:700}}>{fmtM(f.monto)}</td>
                  <td><span style={{fontSize:9,fontWeight:700,padding:"2px 6px",borderRadius:8,background:f.es_blanco?"#021520":"#0a0800",color:f.es_blanco?"#00d4ff":"#ff9900"}}>{f.es_blanco?"⬜ B":"⬛ N"}</span></td>
                  <td><button onClick={(e)=>{e.stopPropagation();togglePagada(f);}} style={{fontSize:9,fontWeight:700,padding:"2px 8px",borderRadius:8,border:"none",cursor:"pointer",background:f.pagada?"#021408":"#110305",color:f.pagada?"#00cc55":"#ff4444"}}>{f.pagada?"✓ PAGADA":"PENDIENTE"}</button></td>
                  <td onClick={(e)=>e.stopPropagation()}>
                    <span style={{fontSize:9,fontWeight:700,padding:"2px 6px",borderRadius:6,background:f.razon_social==="Peña Loza"?"#030d1a":"#0a0515",color:f.razon_social==="Peña Loza"?"#3388ff":"#cc44ff",border:`1px solid ${f.razon_social==="Peña Loza"?"#3388ff33":"#cc44ff33"}`}}>{f.razon_social||"Torres"}</span>
                  </td>
                  <td onClick={(e)=>e.stopPropagation()}><div style={{display:"flex",gap:4}}>
                    <Btn v="gh" sx={{padding:"3px 7px",fontSize:9}} onClick={()=>{setFactForm({...f,monto:String(f.monto),fecha_vencimiento:f.fecha_vencimiento||"",razon_social:f.razon_social||"Torres"});setFactModal(true);}}><Ic n="edit" s={11}/></Btn>
                    <Btn v="r" sx={{padding:"4px 10px",fontSize:10,fontWeight:700}} onClick={async()=>{if(window.confirm(`¿Eliminar factura ${f.numero||"#"+f.id} por ${fmtM(f.monto)}? Esta acción no se puede deshacer.`)){await sb.from("gp_prov_facturas").delete().eq("id",f.id);loadDet(detId);}}}><Ic n="del" s={12}/>Elim.</Btn>
                  </div></td>
                </tr>);
              })}
              {facturas.length===0&&<tr><td colSpan={9} style={{textAlign:"center",padding:16,color:"#ffffff"}}>Sin facturas registradas</td></tr>}
              </tbody>
            </table>
          </Card>
        </>}

        {tab==="pagos"&&<>
          <div style={{display:"flex",justifyContent:"flex-end",marginBottom:8}}>
            <Btn v="g" sx={{padding:"5px 12px",fontSize:10}} onClick={()=>{setPagoForm({fecha:todayStr(),monto:"",descuento_pct:"",tipo:"efectivo",factura:"",es_blanco:true,notas:""});setPagoModal(true);}}><Ic n="plus" s={12}/>Registrar Pago</Btn>
          </div>
          <Card sx={{overflow:"hidden",maxHeight:300,overflowY:"auto"}}>
            <table><thead><tr><th>Fecha</th><th>Monto</th><th>Tipo</th><th>Ref. Factura</th><th>Modalidad</th><th>Notas</th><th></th></tr></thead>
              <tbody>{pagos.map(pg=>(<tr key={pg.id}>
                <td style={{fontSize:11}}>{pg.fecha}</td>
                <td style={{color:"#00cc55",fontWeight:700}}>{fmtM(pg.monto)}</td>
                <td><Chip t={pg.tipo}/></td>
                <td style={{fontSize:11,color:"#ffffff"}}>{pg.factura||"—"}</td>
                <td><span style={{fontSize:9,fontWeight:700,padding:"2px 6px",borderRadius:8,background:pg.es_blanco?"#021520":"#0a0800",color:pg.es_blanco?"#00d4ff":"#ff9900"}}>{pg.es_blanco?"⬜ BLANCO":"⬛ NEGRO"}</span></td>
                <td style={{fontSize:10,color:"#ffffff"}}>{pg.notas||"—"}</td>
                <td><Btn v="r" sx={{padding:"2px 5px",fontSize:8}} onClick={async()=>{await sb.from("gp_prov_pagos").delete().eq("id",pg.id);loadDet(detId);notify("Pago eliminado");}}><Ic n="del" s={10}/></Btn></td>
              </tr>))}
              {pagos.length===0&&<tr><td colSpan={7} style={{textAlign:"center",padding:16,color:"#ffffff"}}>Sin pagos registrados</td></tr>}
              </tbody>
            </table>
          </Card>
        </>}
      </div></Modal>}

      {/* Modal nueva factura */}
      {factModal&&factForm&&<Modal close={()=>setFactModal(false)} w={500}><div style={{padding:22}}>
        <h2 style={{margin:"0 0 14px",fontSize:15,fontWeight:800}}>{factForm.id?"Editar":"Cargar"} Factura — {detProv?.nombre}</h2>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11}}>
          <div><Lbl t="Fecha factura"/><Inp type="date" value={factForm.fecha} onChange={(e)=>setFactForm(f=>({...f,fecha:e.target.value}))}/></div>
          <div><Lbl t="Fecha vencimiento"/><Inp type="date" value={factForm.fecha_vencimiento||""} onChange={(e)=>setFactForm(f=>({...f,fecha_vencimiento:e.target.value}))}/></div>
          <div><Lbl t="Nº Factura"/><Inp value={factForm.numero||""} onChange={(e)=>setFactForm(f=>({...f,numero:e.target.value}))} placeholder="ej: A-0001-00012345"/></div>
          <div><Lbl t="Monto ($)"/><Inp type="number" step=".01" placeholder="0.00" value={factForm.monto} onChange={(e)=>setFactForm(f=>({...f,monto:e.target.value}))}/></div>
          <div style={{gridColumn:"1/-1"}}><Lbl t="Concepto / Descripción"/><Inp value={factForm.concepto||""} onChange={(e)=>setFactForm(f=>({...f,concepto:e.target.value}))} placeholder="ej: Compra alimentos perro - Agosto"/></div>
          {/* Razón Social */}
          <div style={{gridColumn:"1/-1"}}>
            <Lbl t="Razón Social"/>
            <div style={{display:"flex",gap:12,marginTop:6}}>
              {["Torres","Peña Loza"].map(rs=>(
                <label key={rs} style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",flex:1,background:factForm.razon_social===rs?(rs==="Torres"?"#0d0518":"#030d1a"):"transparent",border:`2px solid ${factForm.razon_social===rs?(rs==="Torres"?"#cc44ff":"#3388ff"):"#192a38"}`,borderRadius:8,padding:"8px 12px"}}>
                  <input type="radio" checked={factForm.razon_social===rs} onChange={()=>setFactForm(f=>({...f,razon_social:rs}))} style={{accentColor:rs==="Torres"?"#cc44ff":"#3388ff"}}/>
                  <span style={{fontSize:13,fontWeight:700,color:factForm.razon_social===rs?(rs==="Torres"?"#cc44ff":"#3388ff"):"#ffffff"}}>{rs==="Torres"?"🏢 Torres":"🏢 Peña Loza"}</span>
                </label>
              ))}
            </div>
          </div>
          <div style={{gridColumn:"1/-1",display:"flex",gap:16}}>
            <label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer"}}><input type="radio" checked={factForm.es_blanco===true} onChange={()=>setFactForm(f=>({...f,es_blanco:true}))} style={{accentColor:"#00d4ff"}}/><span style={{color:"#00d4ff",fontSize:12,fontWeight:700}}>⬜ Factura en BLANCO</span></label>
            <label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer"}}><input type="radio" checked={factForm.es_blanco===false} onChange={()=>setFactForm(f=>({...f,es_blanco:false}))} style={{accentColor:"#ff9900"}}/><span style={{color:"#ff9900",fontSize:12,fontWeight:700}}>⬛ En NEGRO</span></label>
          </div>
          <div style={{gridColumn:"1/-1"}}><Lbl t="Notas"/><Inp value={factForm.notas||""} onChange={(e)=>setFactForm(f=>({...f,notas:e.target.value}))}/></div>
        </div>
        <div style={{display:"flex",gap:9,marginTop:16,justifyContent:"flex-end"}}><Btn v="gh" onClick={()=>setFactModal(false)}>Cancelar</Btn><Btn v="or" onClick={saveFact} disabled={saving}>{saving?"Guardando...":(factForm.id?"Guardar Cambios":"Cargar Factura")}</Btn></div>
      </div></Modal>}

      {/* Modal nuevo pago */}
      {pagoModal&&pagoForm&&<Modal close={()=>setPagoModal(false)} w={480}><div style={{padding:22}}>
        <h2 style={{margin:"0 0 14px",fontSize:15,fontWeight:800}}>{selectedFacts.length===0?"💸 Pago a Cuenta":"Confirmar Pago"} — {detProv?.nombre}</h2>
        {selectedFacts.length>0&&<div style={{background:"#040c16",borderRadius:8,padding:"12px 14px",marginBottom:14}}>
          {selectedFacts.map(f=><div key={f.id} style={{display:"flex",justifyContent:"space-between",fontSize:11,padding:"3px 0",borderBottom:"1px solid #192a3820"}}><span style={{color:"#ffffff"}}>{f.numero||`Fact. #${f.id}`}</span><span style={{color:"#ff9900",fontWeight:700}}>{fmtM(f.monto)}</span></div>)}
          <div style={{display:"flex",justifyContent:"space-between",paddingTop:8,fontWeight:900,borderTop:"1px solid #192a38",marginTop:4}}><span style={{color:"#ffffff"}}>A pagar</span><span style={{color:"#00cc55"}}>{fmtM(selectedFacts.reduce((a,b)=>a+Number(b.monto),0)*(1-(parseFloat(descuentoPct)||0)/100))}</span></div>
          {mixedPago&&<div style={{marginTop:6,fontSize:10}}><span style={{color:"#00cc55"}}>💵 Ef: {fmtM(parseFloat(montoEfectivo)||0)}</span><span style={{color:"#3388ff",marginLeft:12}}>🏦 Transf: {fmtM(Math.max(0,selectedFacts.reduce((a,b)=>a+Number(b.monto),0)*(1-(parseFloat(descuentoPct)||0)/100)-(parseFloat(montoEfectivo)||0)))}</span></div>}
        </div>}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11}}>
          <div><Lbl t="Fecha"/><Inp type="date" value={pagoForm.fecha} onChange={(e)=>setPagoForm(f=>({...f,fecha:e.target.value}))}/></div>
          {selectedFacts.length===0&&<div><Lbl t="Monto ($)"/><Inp type="number" step=".01" placeholder="0.00" value={pagoForm.monto||""} onChange={(e)=>setPagoForm(f=>({...f,monto:e.target.value}))}/></div>}
          {selectedFacts.length===0&&<div style={{gridColumn:"1/-1"}}><Lbl t="Forma de pago"/><div style={{display:"flex",gap:12,marginTop:6}}>{["efectivo","transferencia"].map(t=>(<label key={t} style={{display:"flex",alignItems:"center",gap:6,cursor:"pointer"}}><input type="radio" checked={pagoForm.tipo===t} onChange={()=>setPagoForm(f=>({...f,tipo:t}))} style={{accentColor:"#00cc55"}}/><span style={{fontSize:12,color:pagoForm.tipo===t?"#00cc55":"#ffffff"}}>{t==="efectivo"?"💵 Efectivo":"🏦 Transferencia"}</span></label>))}</div></div>}
          <div style={{gridColumn:"1/-1"}}><Lbl t="Notas"/><Inp value={pagoForm.notas||""} onChange={(e)=>setPagoForm(f=>({...f,notas:e.target.value}))}/></div>
        </div>
        <div style={{display:"flex",gap:9,marginTop:16,justifyContent:"flex-end"}}><Btn v="gh" onClick={()=>setPagoModal(false)}>Cancelar</Btn><Btn v="g" onClick={savePago} disabled={saving}>{saving?"Guardando...":"✓ Registrar"}</Btn></div>
      </div></Modal>}

      {confirmDel&&<Modal close={()=>setConfirmDel(null)} w={360}><div style={{padding:24,textAlign:"center"}}><div style={{fontSize:36,marginBottom:12}}>⚠️</div><h2 style={{margin:"0 0 8px",fontSize:16,fontWeight:800}}>¿Eliminar proveedor?</h2><p style={{color:"#ffffff",fontSize:13,marginBottom:20}}>{confirmDel.nombre}</p><div style={{display:"flex",gap:10,justifyContent:"center"}}><Btn v="gh" onClick={()=>setConfirmDel(null)}>Cancelar</Btn><Btn v="r" onClick={()=>del(confirmDel.id)}><Ic n="del" s={13}/>Eliminar</Btn></div></div></Modal>}
    </div>
  );
}

// ─── EMPLEADOS ─────────────────────────────────────────────────────────────

function Empleados({notify}) {
  const[emps,setEmps]=useState([]);
  const[loading,setLoading]=useState(true);
  const[modal,setModal]=useState(false);
  const[form,setForm]=useState(null);
  const[saving,setSaving]=useState(false);
  const[detId,setDetId]=useState(null);
  const[detEmp,setDetEmp]=useState(null);
  const[pagos,setPagos]=useState([]);
  const[vacs,setVacs]=useState([]);
  const[pagoModal,setPagoModal]=useState(false);
  const[vacModal,setVacModal]=useState(false);
  const[inasModal,setInasModal]=useState(false);
  const[pagoForm,setPagoForm]=useState(null);
  const[vacForm,setVacForm]=useState(null);
  const[inasForm,setInasForm]=useState(null);
  const[inasistencias,setInasistencias]=useState([]);
  const[tab,setTab]=useState("pagos");
  const[confirmDel,setConfirmDel]=useState(null);
  const[anioVac,setAnioVac]=useState(String(new Date().getFullYear()));
  const[sueldoEdit,setSueldoEdit]=useState("");
  const[modalEdit,setModalEdit]=useState("");
  const[savingSueldo,setSavingSueldo]=useState(false);

  const[inasCount,setInasCount]=useState({});

  const load=async()=>{
    setLoading(true);
    const{data}=await sb.from("gp_empleados").select("*").order("nombre");
    setEmps(data||[]);
    // Load inasistencias count for all employees for current year
    const anio=new Date().getFullYear();
    const{data:inas}=await sb.from("gp_emp_inasistencias").select("empleado_id,dias").gte("fecha",`${anio}-01-01`).lte("fecha",`${anio}-12-31`);
    const counts={};
    (inas||[]).forEach(i=>{counts[i.empleado_id]=(counts[i.empleado_id]||0)+(Number(i.dias)||1);});
    setInasCount(counts);
    setLoading(false);
  };

  const loadDet=async(id)=>{
    const[pg,vc,in2]=await Promise.all([
      sb.from("gp_emp_pagos").select("*").eq("empleado_id",id).order("fecha",{ascending:false}),
      sb.from("gp_emp_vacaciones").select("*").eq("empleado_id",id).order("fecha_desde",{ascending:false}),
      sb.from("gp_emp_inasistencias").select("*").eq("empleado_id",id).order("fecha",{ascending:false}),
    ]);
    setPagos(pg.data||[]);
    setVacs(vc.data||[]);
    setInasistencias(in2.data||[]);
  };

  useEffect(()=>{load();},[]);

  const openNew=()=>{setForm({nombre:"",dni:"",direccion:"",celular:"",fecha_ingreso:todayStr(),cargo:"",sueldo_base:0,modalidad_sueldo:"",activo:true,notas:""});setModal(true);};
  const openEdit=(e)=>{setForm({...e});setModal(true);};

  const save=async()=>{
    if(!form.nombre.trim()){notify("Nombre requerido","err");return;}
    setSaving(true);
    try{
      let err;
      if(form.id){const r=await sb.from("gp_empleados").update({nombre:form.nombre,dni:form.dni,direccion:form.direccion,celular:form.celular,fecha_ingreso:form.fecha_ingreso,cargo:form.cargo,sueldo_base:Number(form.sueldo_base)||0,modalidad_sueldo:form.modalidad_sueldo||"",activo:form.activo,notas:form.notas}).eq("id",form.id);err=r.error;}
      else{const r=await sb.from("gp_empleados").insert([{nombre:form.nombre,dni:form.dni,direccion:form.direccion,celular:form.celular,fecha_ingreso:form.fecha_ingreso,cargo:form.cargo,sueldo_base:Number(form.sueldo_base)||0,modalidad_sueldo:form.modalidad_sueldo||"",activo:form.activo,notas:form.notas}]);err=r.error;}
      if(err){notify("Error al guardar: "+err.message,"err");setSaving(false);return;}
      notify("Guardado");load();setModal(false);
    }catch(e){notify("Error","err");}
    setSaving(false);
  };

  // Calcular vacaciones por año calendario
  const calcVac=(emp,anio,vacsEmp)=>{
    if(!emp?.fecha_ingreso) return{corresponden:0,tomados:0,pendientes:0};
    const ingreso=new Date(emp.fecha_ingreso);
    const anioN=parseInt(anio);
    const anioIngreso=ingreso.getFullYear();
    // Antigüedad al 31/12 del año consultado
    const diasAnt=Math.round((new Date(`${anioN}-12-31`)-ingreso)/(1000*60*60*24));
    const aniosAnt=diasAnt/365;
    const diasCorr=aniosAnt>=5?21:14;
    // Si ingresó en el mismo año, proporcional
    let corresponden=diasCorr;
    if(anioIngreso===anioN){
      const mesIngreso=ingreso.getMonth(); // 0-based
      const mesesTrabajados=12-mesIngreso;
      corresponden=Math.round(diasCorr*mesesTrabajados/12);
    } else if(anioIngreso>anioN){
      corresponden=0; // no había ingresado
    }
    // Días tomados en ese año calendario
    const tomados=(vacsEmp||[]).filter(v=>{
      const desde=v.fecha_desde?.slice(0,4);
      const hasta=v.fecha_hasta?.slice(0,4);
      return desde===anio||hasta===anio;
    }).reduce((a,b)=>a+(Number(b.dias)||0),0);
    return{corresponden,tomados,pendientes:Math.max(0,corresponden-tomados)};
  };

  const getAntig=(fechaIngreso)=>{
    if(!fechaIngreso) return "";
    const d=Math.round((new Date()-new Date(fechaIngreso))/(1000*60*60*24));
    const a=Math.floor(d/365);const m=Math.floor((d%365)/30);
    return`${a>0?`${a}a `:""}${m>0?`${m}m`:""}`.trim()||"< 1m";
  };

  // Panel de detalle de empleado
  if(detId&&detEmp){
    const vDet=calcVac(detEmp,anioVac,vacs);
    const diasDesdeIngreso=detEmp.fecha_ingreso?Math.round((new Date()-new Date(detEmp.fecha_ingreso))/(1000*60*60*24)):0;
    const totalPagado=pagos.reduce((a,b)=>a+Number(b.monto),0);
    return(
      <div className="fade">
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
          <Btn v="gh" onClick={()=>{setDetId(null);setDetEmp(null);}} sx={{padding:"5px 10px"}}><Ic n="x" s={13}/>← Volver</Btn>
          <div>
            <h1 style={{fontSize:18,fontWeight:800,margin:0}}>{detEmp.nombre}</h1>
            <p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>{detEmp.cargo||"Sin cargo"}{detEmp.local?` · ${detEmp.local}`:""}</p>
          </div>
          <div style={{marginLeft:"auto",display:"flex",gap:6}}>
            <Btn v="gh" sx={{padding:"4px 10px",fontSize:9}} onClick={()=>{setTab("info");}}><Ic n="edit" s={11}/>Editar datos</Btn>
          </div>
        </div>

        {/* Resumen top */}
        {(()=>{
          const aniosAntig=detEmp.fecha_ingreso?Math.floor((new Date()-new Date(detEmp.fecha_ingreso))/(1000*60*60*24*365)):0;
          const pctAntig=aniosAntig>=3?3+(aniosAntig-3):0;
          const sueldoBase=Number(detEmp.sueldo_base)||0;
          const montoAntig=sueldoBase>0&&pctAntig>0?Math.round(sueldoBase*pctAntig/100):0;
          const saveSueldo=async()=>{
            setSavingSueldo(true);
            const r=await sb.from("gp_empleados").update({sueldo_base:Number(sueldoEdit)||0,modalidad_sueldo:modalEdit.trim()}).eq("id",detEmp.id);
            if(r.error){notify("Error al guardar: "+r.error.message,"err");}
            else{setDetEmp(e=>({...e,sueldo_base:Number(sueldoEdit)||0,modalidad_sueldo:modalEdit.trim()}));load();notify("Sueldo actualizado ✓");}
            setSavingSueldo(false);
          };
          return(
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:14}}>
            {/* Col 1: Ingreso + Total pagado apilados */}
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              <Card sx={{padding:14,background:"#040c18",flex:1}}>
                <div style={{fontSize:9,color:"#ffffff",letterSpacing:1,marginBottom:4}}>📅 INGRESO</div>
                <div style={{fontSize:13,fontWeight:800,color:"#00d4ff"}}>{detEmp.fecha_ingreso||"—"}</div>
                <div style={{fontSize:10,color:"#ffffff",marginTop:2}}>{getAntig(detEmp.fecha_ingreso)} de antigüedad</div>
              </Card>
              <Card sx={{padding:14,background:"#040c18",flex:1}}>
                <div style={{fontSize:9,color:"#ffffff",letterSpacing:1,marginBottom:4}}>💰 TOTAL PAGADO</div>
                <div style={{fontSize:13,fontWeight:800,color:"#00cc55"}}>{fmtM(totalPagado)}</div>
                <div style={{fontSize:10,color:"#ffffff",marginTop:2}}>{pagos.length} pagos</div>
              </Card>
            </div>
            {/* Col 2: Vacaciones sin cambios */}
            <Card sx={{padding:16,background:"#040c18",border:"1px solid #ff990044"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <div style={{fontSize:10,fontWeight:800,color:"#ff9900",letterSpacing:1}}>🏖️ VACACIONES</div>
                <div style={{display:"flex",gap:5}}>
                  {["2024","2025","2026","2027"].map(a=>(
                    <button key={a} onClick={()=>setAnioVac(a)} style={{fontSize:8,padding:"2px 7px",borderRadius:4,border:`1px solid ${anioVac===a?"#ff9900":"#192a38"}`,background:anioVac===a?"#140800":"transparent",color:anioVac===a?"#ff9900":"#ffffff",cursor:"pointer",fontFamily:"inherit",fontWeight:anioVac===a?800:400}}>{a}</button>
                  ))}
                </div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
                <div style={{textAlign:"center",background:"#0d0507",borderRadius:8,padding:"10px 6px",border:"1px solid #ff990033"}}>
                  <div style={{fontSize:22,fontWeight:900,color:"#ff9900"}}>{vDet.corresponden}</div>
                  <div style={{fontSize:9,color:"#ffffff",marginTop:2,letterSpacing:1}}>ASIGNADOS</div>
                </div>
                <div style={{textAlign:"center",background:"#0d0507",borderRadius:8,padding:"10px 6px",border:"1px solid #ff440033"}}>
                  <div style={{fontSize:22,fontWeight:900,color:"#ff6666"}}>{vDet.tomados}</div>
                  <div style={{fontSize:9,color:"#ffffff",marginTop:2,letterSpacing:1}}>TOMADOS</div>
                </div>
                <div style={{textAlign:"center",background:vDet.pendientes>0?"#03120a":"#0d0507",borderRadius:8,padding:"10px 6px",border:`1px solid ${vDet.pendientes>0?"#00882244":"#192a38"}`}}>
                  <div style={{fontSize:22,fontWeight:900,color:vDet.pendientes>0?"#00cc55":"#ffffff"}}>{vDet.pendientes}</div>
                  <div style={{fontSize:9,color:"#ffffff",marginTop:2,letterSpacing:1}}>PENDIENTES</div>
                </div>
              </div>
              <div style={{fontSize:9,color:"#ffffff",marginTop:8,textAlign:"center"}}>
                {vDet.corresponden>=5?`Corresponden ${vDet.corresponden} días (≥5 años antigüedad)`:vDet.corresponden>0?`Corresponden ${vDet.corresponden} días (<5 años antigüedad)`:"Sin vacaciones asignadas para este año"}
              </div>
            </Card>
            {/* Col 3: Sueldo editable + antigüedad */}
            <Card sx={{padding:14,background:"#040c18",border:"1px solid #00d4ff22"}}>
              <div style={{fontSize:9,color:"#ffffff",letterSpacing:1,marginBottom:10}}>💵 SUELDO</div>
              <div style={{marginBottom:8}}>
                <div style={{fontSize:9,color:"#ffffff",marginBottom:3}}>Importe</div>
                <div style={{display:"flex",gap:6}}>
                  <input type="number" value={sueldoEdit} onChange={e=>setSueldoEdit(e.target.value)} style={{flex:1,background:"#060f1a",border:"1px solid #192a38",color:"#ffffff",padding:"5px 8px",borderRadius:5,fontFamily:"inherit",fontSize:12,outline:"none",minWidth:0}} placeholder="$0"/>
                  <Btn v="g" sx={{padding:"4px 10px",fontSize:9,flexShrink:0}} onClick={saveSueldo} disabled={savingSueldo}>{savingSueldo?"...":"💾"}</Btn>
                </div>
              </div>
              <div style={{marginBottom:10}}>
                <div style={{fontSize:9,color:"#ffffff",marginBottom:3}}>Modalidad / Carga horaria</div>
                <input value={modalEdit} onChange={e=>setModalEdit(e.target.value)} style={{width:"100%",background:"#060f1a",border:"1px solid #192a38",color:"#ffffff",padding:"5px 8px",borderRadius:5,fontFamily:"inherit",fontSize:11,outline:"none",boxSizing:"border-box"}} placeholder="ej: semana completa, 17hs fin de semana..."/>
              </div>
              <div style={{borderTop:"1px solid #192a38",paddingTop:8}}>
                <div style={{fontSize:9,color:"#ffffff",letterSpacing:1,marginBottom:5}}>📊 ANTIGÜEDAD</div>
                {pctAntig===0?(
                  <div style={{fontSize:10,color:"#ffffff"}}>Sin adicional aún<br/><span style={{fontSize:9,color:"#3d5060"}}>Se suma +3% al cumplir 3 años</span></div>
                ):(
                  <div>
                    <div style={{fontSize:10,color:"#ffffff",marginBottom:2}}>+{pctAntig}% adicional <span style={{color:"#3d5060",fontSize:9}}>({aniosAntig}a → 3% base{aniosAntig>3?` + ${aniosAntig-3}% extra`:""} )</span></div>
                    {sueldoBase>0&&<div style={{fontSize:14,fontWeight:800,color:"#00cc55",marginTop:2}}>{fmtM(montoAntig)}</div>}
                    {sueldoBase===0&&<div style={{fontSize:9,color:"#3d5060"}}>Cargá el importe para ver el monto</div>}
                  </div>
                )}
              </div>
            </Card>
          </div>
          );
        })()}

        {/* Tabs */}
        <div style={{display:"flex",gap:8,marginBottom:12}}>
          {[["pagos","💰 Pagos"],["vacaciones","🏖️ Vacaciones"],["inasistencias","❌ Inasistencias"],["info","📋 Info"]].map(([k,l])=>(
            <button key={k} onClick={()=>setTab(k)} style={{padding:"7px 16px",borderRadius:7,border:`1px solid ${tab===k?"#00d4ff":"#192a38"}`,background:tab===k?"#021520":"transparent",color:tab===k?"#00d4ff":"#ffffff",cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:tab===k?700:400}}>{l}</button>
          ))}
        </div>

        {/* Tab Pagos */}
        {tab==="pagos"&&<Card sx={{overflow:"hidden"}}>
          <div style={{padding:"10px 14px",borderBottom:"1px solid #192a38",display:"flex",justifyContent:"space-between"}}>
            <span style={{fontSize:9,fontWeight:700,color:"#ffffff",letterSpacing:2}}>HISTORIAL DE PAGOS</span>
            <Btn v="g" sx={{padding:"3px 10px",fontSize:9}} onClick={()=>{setPagoForm({fecha:todayStr(),monto:"",tipo:"sueldo",forma_pago:"efectivo",notas:""});setPagoModal(true);}}><Ic n="plus" s={11}/>Registrar Pago</Btn>
          </div>
          <table>
            <thead><tr><th>Fecha</th><th>Tipo</th><th>Forma</th><th>Monto</th><th>Notas</th><th></th></tr></thead>
            <tbody>
              {pagos.map((p,i)=>(
                <tr key={i}>
                  <td style={{fontSize:11}}>{p.fecha}</td>
                  <td><span style={{fontSize:9,fontWeight:700,padding:"2px 7px",borderRadius:8,background:"#021408",color:"#00cc55"}}>{p.tipo}</span></td>
                  <td style={{fontSize:11,color:p.forma_pago==="efectivo"?"#00cc55":"#3388ff"}}>{p.forma_pago==="efectivo"?"💵":"🏦"} {p.forma_pago||"efectivo"}</td>
                  <td style={{color:"#00cc55",fontWeight:700}}>{fmtM(p.monto)}</td>
                  <td style={{fontSize:10,color:"#ffffff"}}>{p.notas||"—"}</td>
                  <td><Btn v="r" sx={{padding:"2px 5px",fontSize:8}} onClick={async()=>{await sb.from("gp_emp_pagos").delete().eq("id",p.id);loadDet(detId);}}><Ic n="del" s={10}/></Btn></td>
                </tr>
              ))}
              {pagos.length===0&&<tr><td colSpan={6} style={{textAlign:"center",padding:16,color:"#ffffff"}}>Sin pagos registrados</td></tr>}
            </tbody>
          </table>
        </Card>}

        {/* Tab Vacaciones */}
        {tab==="vacaciones"&&<Card sx={{overflow:"hidden"}}>
          <div style={{padding:"10px 14px",borderBottom:"1px solid #192a38",display:"flex",justifyContent:"space-between"}}>
            <span style={{fontSize:9,fontWeight:700,color:"#ffffff",letterSpacing:2}}>VACACIONES REGISTRADAS</span>
            <Btn v="g" sx={{padding:"3px 10px",fontSize:9}} onClick={()=>{setVacForm({fecha_desde:"",fecha_hasta:"",notas:""});setVacModal(true);}}><Ic n="plus" s={11}/>Agregar</Btn>
          </div>
          <table>
            <thead><tr><th>Desde</th><th>Hasta</th><th>Días</th><th>Notas</th><th></th></tr></thead>
            <tbody>
              {vacs.map((v,i)=>(
                <tr key={i}>
                  <td style={{fontSize:11}}>{v.fecha_desde}</td>
                  <td style={{fontSize:11}}>{v.fecha_hasta}</td>
                  <td style={{fontWeight:700,color:"#ff9900"}}>{v.dias}d</td>
                  <td style={{fontSize:10,color:"#ffffff"}}>{v.notas||"—"}</td>
                  <td><Btn v="r" sx={{padding:"2px 5px",fontSize:8}} onClick={async()=>{await sb.from("gp_emp_vacaciones").delete().eq("id",v.id);loadDet(detId);}}><Ic n="del" s={10}/></Btn></td>
                </tr>
              ))}
              {vacs.length===0&&<tr><td colSpan={5} style={{textAlign:"center",padding:16,color:"#ffffff"}}>Sin vacaciones registradas</td></tr>}
            </tbody>
          </table>
        </Card>}

        {/* Tab Inasistencias */}
        {tab==="inasistencias"&&<Card sx={{overflow:"hidden"}}>
          <div style={{padding:"10px 14px",borderBottom:"1px solid #192a38",display:"flex",justifyContent:"space-between"}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <span style={{fontSize:9,fontWeight:700,color:"#ffffff",letterSpacing:2}}>INASISTENCIAS / FALTAS</span>
              {inasistencias.length>0&&<span style={{fontSize:11,fontWeight:800,color:"#ff4444",background:"#110305",padding:"2px 8px",borderRadius:10,border:"1px solid #ff444433"}}>{inasistencias.length} registradas</span>}
            </div>
            <Btn v="g" sx={{padding:"3px 10px",fontSize:9}} onClick={()=>{setInasForm({fecha:todayStr(),fecha_hasta:"",tipo:"inasistencia",notas:""});setInasModal(true);}}><Ic n="plus" s={11}/>Registrar</Btn>
          </div>
          <table>
            <thead><tr><th>Desde</th><th>Hasta</th><th>Días</th><th>Tipo</th><th>Notas</th><th></th></tr></thead>
            <tbody>
              {inasistencias.map((i,idx)=>(
                <tr key={idx}>
                  <td style={{fontSize:11}}>{i.fecha}</td>
                  <td style={{fontSize:11,color:"#ffffff"}}>{i.fecha_hasta||i.fecha}</td>
                  <td style={{fontWeight:700,color:"#ff4444"}}>{i.dias||1}</td>
                  <td><span style={{fontSize:9,fontWeight:700,padding:"2px 7px",borderRadius:8,background:"#110305",color:"#ff4444",border:"1px solid #ff444433"}}>{i.tipo}</span></td>
                  <td style={{fontSize:10,color:"#ffffff"}}>{i.notas||"—"}</td>
                  <td><Btn v="r" sx={{padding:"2px 5px",fontSize:8}} onClick={async()=>{await sb.from("gp_emp_inasistencias").delete().eq("id",i.id);loadDet(detId);}}><Ic n="del" s={10}/></Btn></td>
                </tr>
              ))}
              {inasistencias.length===0&&<tr><td colSpan={6} style={{textAlign:"center",padding:16,color:"#ffffff"}}>Sin inasistencias registradas</td></tr>}
            </tbody>
          </table>
        </Card>}

        {/* Tab Info — edición inline */}
        {tab==="info"&&<Card sx={{padding:18}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <div style={{gridColumn:"1/-1"}}><Lbl t="Nombre completo"/><Inp value={form?.nombre||detEmp.nombre} onChange={(e)=>setForm(f=>({...(f||detEmp),nombre:e.target.value}))}/></div>
            <div><Lbl t="DNI"/><Inp value={form?.dni??detEmp.dni??""} onChange={(e)=>setForm(f=>({...(f||detEmp),dni:e.target.value}))}/></div>
            <div><Lbl t="Celular"/><Inp value={form?.celular??detEmp.celular??""} onChange={(e)=>setForm(f=>({...(f||detEmp),celular:e.target.value}))}/></div>
            <div style={{gridColumn:"1/-1"}}><Lbl t="Dirección"/><Inp value={form?.direccion??detEmp.direccion??""} onChange={(e)=>setForm(f=>({...(f||detEmp),direccion:e.target.value}))}/></div>
            <div><Lbl t="Cargo"/><Inp value={form?.cargo??detEmp.cargo??""} onChange={(e)=>setForm(f=>({...(f||detEmp),cargo:e.target.value}))}/></div>
            <div><Lbl t="Local"/><Inp value={form?.local??detEmp.local??""} onChange={(e)=>setForm(f=>({...(f||detEmp),local:e.target.value}))}/></div>
            <div><Lbl t="Fecha de ingreso"/><Inp type="date" value={form?.fecha_ingreso??detEmp.fecha_ingreso??""} onChange={(e)=>setForm(f=>({...(f||detEmp),fecha_ingreso:e.target.value}))}/></div>
            <div><Lbl t="Sueldo base ($)"/><Inp type="number" value={form?.sueldo_base??detEmp.sueldo_base??""} onChange={(e)=>setForm(f=>({...(f||detEmp),sueldo_base:e.target.value}))}/></div>
            <div style={{gridColumn:"1/-1"}}><Lbl t="Notas"/><Inp value={form?.notas??detEmp.notas??""} onChange={(e)=>setForm(f=>({...(f||detEmp),notas:e.target.value}))}/></div>
            <div style={{gridColumn:"1/-1",display:"flex",alignItems:"center",gap:8}}>
              <input type="checkbox" checked={form?.activo??detEmp.activo} onChange={(e)=>setForm(f=>({...(f||detEmp),activo:e.target.checked}))} style={{accentColor:"#00cc55"}}/>
              <span style={{fontSize:12,color:"#ffffff"}}>Activo</span>
            </div>
          </div>
          <div style={{display:"flex",gap:9,marginTop:16,justifyContent:"flex-end"}}>
            <Btn v="gh" onClick={()=>setForm(null)}>Descartar</Btn>
            <Btn v="g" onClick={async()=>{
              const f=form||detEmp;
              if(!f.nombre?.trim()){notify("Nombre requerido","err");return;}
              setSaving(true);
              try{
                await sb.from("gp_empleados").update({nombre:f.nombre,dni:f.dni,direccion:f.direccion,celular:f.celular,fecha_ingreso:f.fecha_ingreso,cargo:f.cargo,sueldo_base:Number(f.sueldo_base)||0,modalidad_sueldo:f.modalidad_sueldo||"",activo:f.activo,notas:f.notas}).eq("id",detEmp.id);
                const{data}=await sb.from("gp_empleados").select("*").eq("id",detEmp.id).single();
                if(data){setDetEmp(data);setForm(null);}
                notify("Guardado");load();
              }catch(e){notify("Error","err");}
              setSaving(false);
            }} disabled={saving}>{saving?"Guardando...":"Guardar cambios"}</Btn>
          </div>
        </Card>}

        {/* Modal inasistencias */}
        {inasModal&&inasForm&&<Modal close={()=>setInasModal(false)} w={420}><div style={{padding:22}}>
          <h2 style={{margin:"0 0 14px",fontSize:15,fontWeight:800}}>Registrar Inasistencia · {detEmp.nombre}</h2>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <div><Lbl t="Desde (fecha inicio)"/><Inp type="date" value={inasForm.fecha} onChange={(e)=>setInasForm(f=>({...f,fecha:e.target.value}))}/></div>
            <div><Lbl t="Hasta (dejar vacío si es 1 día)"/><Inp type="date" value={inasForm.fecha_hasta||""} onChange={(e)=>setInasForm(f=>({...f,fecha_hasta:e.target.value}))}/></div>
            {inasForm.fecha&&<div style={{gridColumn:"1/-1",background:"#021520",border:"1px solid #00d4ff33",borderRadius:6,padding:"6px 12px",fontSize:11,color:"#00d4ff"}}>
              {inasForm.fecha_hasta&&inasForm.fecha_hasta>=inasForm.fecha
                ?`${Math.round((new Date(inasForm.fecha_hasta)-new Date(inasForm.fecha))/(1000*60*60*24))+1} días de inasistencia`
                :"1 día de inasistencia"}
            </div>}
            <div><Lbl t="Tipo"/><Sel value={inasForm.tipo} onChange={(e)=>setInasForm(f=>({...f,tipo:e.target.value}))}>
              {["inasistencia","llegada tarde","licencia","suspensión","otro"].map(t=><option key={t}>{t}</option>)}
            </Sel></div>
            <div style={{gridColumn:"2"}}></div>
            <div style={{gridColumn:"1/-1"}}><Lbl t="Notas"/><Inp value={inasForm.notas||""} onChange={(e)=>setInasForm(f=>({...f,notas:e.target.value}))}/></div>
          </div>
          <div style={{display:"flex",gap:9,marginTop:16,justifyContent:"flex-end"}}>
            <Btn v="gh" onClick={()=>setInasModal(false)}>Cancelar</Btn>
            <Btn v="r" onClick={async()=>{
              if(!inasForm.fecha){notify("Completá la fecha","err");return;}
              const hasta=inasForm.fecha_hasta&&inasForm.fecha_hasta>=inasForm.fecha?inasForm.fecha_hasta:inasForm.fecha;
              const dias=Math.round((new Date(hasta)-new Date(inasForm.fecha))/(1000*60*60*24))+1;
              const{error}=await sb.from("gp_emp_inasistencias").insert([{empleado_id:detId,fecha:inasForm.fecha,fecha_hasta:hasta,dias,tipo:inasForm.tipo,notas:inasForm.notas}]);
              if(error){notify("Error: "+error.message,"err");}else{notify("Inasistencia registrada");setInasModal(false);loadDet(detId);}
            }}>Registrar</Btn>
          </div>
        </div></Modal>}

        {/* Modal pago */}
        {pagoModal&&pagoForm&&<Modal close={()=>setPagoModal(false)} w={420}><div style={{padding:22}}>
          <h2 style={{margin:"0 0 14px",fontSize:15,fontWeight:800}}>Registrar Pago · {detEmp.nombre}</h2>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <div><Lbl t="Fecha"/><Inp type="date" value={pagoForm.fecha} onChange={(e)=>setPagoForm(f=>({...f,fecha:e.target.value}))}/></div>
            <div><Lbl t="Monto ($)"/><Inp type="number" value={pagoForm.monto} onChange={(e)=>setPagoForm(f=>({...f,monto:e.target.value}))}/></div>
            <div><Lbl t="Tipo"/><Sel value={pagoForm.tipo} onChange={(e)=>setPagoForm(f=>({...f,tipo:e.target.value}))}>
              {["sueldo","aguinaldo","adelanto","bonus","vacaciones","otro"].map(t=><option key={t}>{t}</option>)}
            </Sel></div>
            <div><Lbl t="Forma de pago"/><Sel value={pagoForm.forma_pago||"efectivo"} onChange={(e)=>setPagoForm(f=>({...f,forma_pago:e.target.value}))}>
              {["efectivo","transferencia","cheque"].map(t=><option key={t}>{t}</option>)}
            </Sel></div>
            <div style={{gridColumn:"1/-1"}}><Lbl t="Notas"/><Inp value={pagoForm.notas||""} onChange={(e)=>setPagoForm(f=>({...f,notas:e.target.value}))}/></div>
          </div>
          <div style={{display:"flex",gap:9,marginTop:16,justifyContent:"flex-end"}}>
            <Btn v="gh" onClick={()=>setPagoModal(false)}>Cancelar</Btn>
            <Btn v="g" onClick={async()=>{
              if(!pagoForm.monto||!pagoForm.fecha){notify("Completá fecha y monto","err");return;}
              setSaving(true);
              try{
                const{error}=await sb.from("gp_emp_pagos").insert([{empleado_id:detId,fecha:pagoForm.fecha,monto:Number(pagoForm.monto),tipo:pagoForm.tipo,forma_pago:pagoForm.forma_pago||"efectivo",notas:pagoForm.notas}]);
                if(error){notify("Error: "+error.message,"err");}else{notify("Pago registrado");setPagoModal(false);loadDet(detId);}
              }catch(e){notify("Error","err");}
              setSaving(false);
            }} disabled={saving}>Registrar</Btn>
          </div>
        </div></Modal>}

        {/* Modal vacaciones */}
        {vacModal&&vacForm&&<Modal close={()=>setVacModal(false)} w={420}><div style={{padding:22}}>
          <h2 style={{margin:"0 0 14px",fontSize:15,fontWeight:800}}>Agregar Vacaciones · {detEmp.nombre}</h2>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <div><Lbl t="Desde"/><Inp type="date" value={vacForm.fecha_desde} onChange={(e)=>setVacForm(f=>({...f,fecha_desde:e.target.value}))}/></div>
            <div><Lbl t="Hasta"/><Inp type="date" value={vacForm.fecha_hasta} onChange={(e)=>setVacForm(f=>({...f,fecha_hasta:e.target.value}))}/></div>
            {vacForm.fecha_desde&&vacForm.fecha_hasta&&<div style={{gridColumn:"1/-1",background:"#021520",border:"1px solid #00d4ff33",borderRadius:6,padding:"8px 12px",fontSize:11,color:"#00d4ff"}}>{Math.round((new Date(vacForm.fecha_hasta)-new Date(vacForm.fecha_desde))/(1000*60*60*24))+1} días de vacaciones</div>}
            <div style={{gridColumn:"1/-1"}}><Lbl t="Notas"/><Inp value={vacForm.notas||""} onChange={(e)=>setVacForm(f=>({...f,notas:e.target.value}))}/></div>
          </div>
          <div style={{display:"flex",gap:9,marginTop:16,justifyContent:"flex-end"}}>
            <Btn v="gh" onClick={()=>setVacModal(false)}>Cancelar</Btn>
            <Btn v="g" onClick={async()=>{
              if(!vacForm.fecha_desde||!vacForm.fecha_hasta){notify("Completá fechas","err");return;}
              const dias=Math.round((new Date(vacForm.fecha_hasta)-new Date(vacForm.fecha_desde))/(1000*60*60*24))+1;
              await sb.from("gp_emp_vacaciones").insert([{empleado_id:detId,fecha_desde:vacForm.fecha_desde,fecha_hasta:vacForm.fecha_hasta,dias,notas:vacForm.notas}]);
              notify("Vacaciones registradas");setVacModal(false);loadDet(detId);
            }}>Registrar</Btn>
          </div>
        </div></Modal>}
      </div>
    );
  }

  // Lista de empleados
  return(
    <div className="fade">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div><h1 style={{fontSize:18,fontWeight:800,margin:0}}>Empleados</h1><p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>{emps.filter(e=>e.activo).length} ACTIVOS · {emps.length} TOTAL</p></div>
        <Btn v="g" onClick={openNew}><Ic n="plus" s={13}/>Nuevo</Btn>
      </div>

      {loading&&<div style={{padding:20,textAlign:"center",color:"#ffffff"}}>Cargando...</div>}
      {!loading&&<Card sx={{overflow:"hidden"}}>
        <table>
          <thead><tr>
            <th>Nombre</th><th>Cargo</th><th>Local</th><th>Ingreso</th><th>Antigüedad</th>
            <th style={{color:"#ff9900"}}>Vac. {new Date().getFullYear()}</th>
            <th style={{color:"#ff4444"}}>Faltas</th>
            <th>Estado</th><th></th>
          </tr></thead>
          <tbody>
            {emps.map(e=>{
              // Para la lista mostramos vacaciones del año actual sin cargar vacs individuales
              // Solo mostramos los días que corresponden según antigüedad
              const diasAnt=e.fecha_ingreso?Math.round((new Date()-new Date(e.fecha_ingreso))/(1000*60*60*24)):0;
              const aniosAnt=diasAnt/365;
              const diasCorr=aniosAnt>=5?21:14;
              return(<tr key={e.id} style={{cursor:"pointer"}} onClick={()=>{setDetId(e.id);setDetEmp(e);setSueldoEdit(String(e.sueldo_base||""));setModalEdit(e.modalidad_sueldo||"");setTab("pagos");loadDet(e.id);}}>
                <td style={{fontWeight:700,color:"#ffffff"}}>{e.nombre}</td>
                <td style={{fontSize:11,color:"#ffffff"}}>{e.cargo||"—"}</td>
                <td style={{fontSize:11,color:"#00d4ff"}}>{e.local||"—"}</td>
                <td style={{fontSize:11,color:"#ffffff"}}>{e.fecha_ingreso||"—"}</td>
                <td style={{fontSize:11,color:"#00d4ff"}}>{getAntig(e.fecha_ingreso)}</td>
                <td style={{fontSize:11,color:"#ff9900",fontWeight:700}}>{e.fecha_ingreso?`${diasCorr}d`:"—"}</td>
                <td style={{fontWeight:700,color:inasCount[e.id]>0?"#ff4444":"#ffffff",fontSize:inasCount[e.id]>0?13:11}}>{inasCount[e.id]>0?`⚠ ${inasCount[e.id]}d`:"0"}</td>
                <td><span style={{fontSize:9,fontWeight:700,padding:"2px 8px",borderRadius:10,background:e.activo?"#021408":"#130900",color:e.activo?"#00cc55":"#ff9900",border:`1px solid ${e.activo?"#00882233":"#ff990033"}`}}>{e.activo?"ACTIVO":"INACTIVO"}</span></td>
                <td onClick={(ev)=>ev.stopPropagation()}>
                  <div style={{display:"flex",gap:4}}>
                    <Btn v="gh" sx={{padding:"2px 6px",fontSize:9}} onClick={()=>openEdit(e)}><Ic n="edit" s={10}/></Btn>
                    <Btn v="r" sx={{padding:"2px 6px",fontSize:9}} onClick={()=>setConfirmDel(e)}><Ic n="del" s={10}/></Btn>
                  </div>
                </td>
              </tr>);
            })}
            {emps.length===0&&<tr><td colSpan={8} style={{textAlign:"center",padding:20,color:"#ffffff"}}>Sin empleados. Creá el primero.</td></tr>}
          </tbody>
        </table>
      </Card>}

      {/* Modal nuevo/editar */}
      {modal&&form&&<Modal close={()=>setModal(false)} w={580}><div style={{padding:22}}>
        <h2 style={{margin:"0 0 16px",fontSize:15,fontWeight:800}}>{form.id?"Editar":"Nuevo"} Empleado</h2>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11}}>
          <div style={{gridColumn:"1/-1"}}><Lbl t="Nombre completo"/><Inp value={form.nombre} onChange={(e)=>setForm(f=>({...f,nombre:e.target.value}))}/></div>
          <div><Lbl t="DNI"/><Inp value={form.dni||""} onChange={(e)=>setForm(f=>({...f,dni:e.target.value}))}/></div>
          <div><Lbl t="Celular"/><Inp value={form.celular||""} onChange={(e)=>setForm(f=>({...f,celular:e.target.value}))}/></div>
          <div style={{gridColumn:"1/-1"}}><Lbl t="Dirección"/><Inp value={form.direccion||""} onChange={(e)=>setForm(f=>({...f,direccion:e.target.value}))}/></div>
          <div><Lbl t="Cargo"/><Inp value={form.cargo||""} onChange={(e)=>setForm(f=>({...f,cargo:e.target.value}))}/></div>
          <div><Lbl t="Local"/><Inp value={form.local||""} onChange={(e)=>setForm(f=>({...f,local:e.target.value}))}/></div>
          <div><Lbl t="Fecha de ingreso"/><Inp type="date" value={form.fecha_ingreso||""} onChange={(e)=>setForm(f=>({...f,fecha_ingreso:e.target.value}))}/></div>
          <div><Lbl t="Sueldo base ($)"/><Inp type="number" value={form.sueldo_base||""} onChange={(e)=>setForm(f=>({...f,sueldo_base:e.target.value}))}/></div>
          <div style={{gridColumn:"1/-1"}}><Lbl t="Notas"/><Inp value={form.notas||""} onChange={(e)=>setForm(f=>({...f,notas:e.target.value}))}/></div>
          <div style={{gridColumn:"1/-1",display:"flex",alignItems:"center",gap:8}}>
            <input type="checkbox" checked={form.activo} onChange={(e)=>setForm(f=>({...f,activo:e.target.checked}))} style={{accentColor:"#00cc55"}}/>
            <span style={{fontSize:12,color:"#ffffff"}}>Activo</span>
          </div>
        </div>
        <div style={{display:"flex",gap:9,marginTop:16,justifyContent:"flex-end"}}>
          <Btn v="gh" onClick={()=>setModal(false)}>Cancelar</Btn>
          <Btn v="g" onClick={save} disabled={saving}>{saving?"Guardando...":"Guardar"}</Btn>
        </div>
      </div></Modal>}

      {confirmDel&&<Modal close={()=>setConfirmDel(null)} w={360}><div style={{padding:24,textAlign:"center"}}>
        <div style={{fontSize:36,marginBottom:12}}>⚠️</div>
        <h2 style={{margin:"0 0 8px",fontSize:16,fontWeight:800}}>¿Eliminar empleado?</h2>
        <p style={{color:"#ffffff",fontSize:13,marginBottom:20}}><strong>{confirmDel.nombre}</strong></p>
        <div style={{display:"flex",gap:10,justifyContent:"center"}}>
          <Btn v="gh" onClick={()=>setConfirmDel(null)}>Cancelar</Btn>
          <Btn v="r" onClick={async()=>{await sb.from("gp_empleados").delete().eq("id",confirmDel.id);notify("Empleado eliminado");setConfirmDel(null);load();}}><Ic n="del" s={13}/>Eliminar</Btn>
        </div>
      </div></Modal>}
    </div>
  );
}

const CATEGORIAS_GASTO=["Alquiler","Servicios","Impuestos","Sueldos","Publicidad","Mantenimiento","Transporte","Otros"];
const CAT_COLORS_G={"Alquiler":"#ff6666","Servicios":"#ff9900","Impuestos":"#ff4444","Sueldos":"#cc44ff","Publicidad":"#3388ff","Mantenimiento":"#ffaa00","Transporte":"#00d4ff","Otros":"#8ab4c8"};

function Gastos({notify}) {
  const[gastos,setGastos]=useState([]);
  const[loading,setLoading]=useState(true);
  const[modal,setModal]=useState(false);
  const[form,setForm]=useState(null);
  const[saving,setSaving]=useState(false);
  const[mesF,setMesF]=useState(currentYmAR());
  const[confirmDel,setConfirmDel]=useState(null);
  const fmtMonth=(ym)=>{const[y,m]=ym.split("-");const n=["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];return`${n[parseInt(m)-1]} ${y}`;};
  const load=async()=>{
    setLoading(true);
    const hastaG=new Date(parseInt(mesF.split("-")[0]),parseInt(mesF.split("-")[1]),0).toISOString().split("T")[0];
    const{data}=await sb.from("gp_gastos").select("*").gte("fecha",`${mesF}-01`).lte("fecha",hastaG).order("fecha",{ascending:false});
    setGastos(data||[]);setLoading(false);
  };
  useEffect(()=>{load();},[mesF]);
  const openNew=()=>{setForm({fecha:todayStr(),categoria:"Alquiler",descripcion:"",monto:"",tipo_pago:"efectivo",notas:""});setModal(true);};
  const save=async()=>{
    if(!form.monto||parseFloat(form.monto)<=0){notify("Monto inválido","err");return;}
    if(!form.descripcion.trim()){notify("Descripción requerida","err");return;}
    setSaving(true);
    try{
      if(form.id) await sb.from("gp_gastos").update({fecha:form.fecha,categoria:form.categoria,descripcion:form.descripcion,monto:parseFloat(form.monto),tipo_pago:form.tipo_pago,notas:form.notas}).eq("id",form.id);
      else await sb.from("gp_gastos").insert([{fecha:form.fecha,categoria:form.categoria,descripcion:form.descripcion,monto:parseFloat(form.monto),tipo_pago:form.tipo_pago,notas:form.notas}]);
      notify(form.id?"Gasto actualizado":"Gasto registrado");setModal(false);load();
    }catch(e){notify("Error","err");}
    setSaving(false);
  };
  const del=async(id)=>{await sb.from("gp_gastos").delete().eq("id",id);notify("Eliminado");setConfirmDel(null);load();};
  const totalMes=gastos.reduce((a,b)=>a+Number(b.monto),0);
  const porCat=CATEGORIAS_GASTO.map(c=>({cat:c,total:gastos.filter(g=>g.categoria===c).reduce((a,b)=>a+Number(b.monto),0)})).filter(c=>c.total>0).sort((a,b)=>b.total-a.total);
  return(
    <div className="fade">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div><h1 style={{fontSize:18,fontWeight:800,margin:0}}>Gastos Generales</h1><p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>EGRESOS · ALQUILERES · SERVICIOS · IMPUESTOS</p></div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <Inp type="month" value={mesF} onChange={(e)=>setMesF(e.target.value)} sx={{width:160}}/>
          <Btn v="g" onClick={openNew}><Ic n="plus" s={13}/>Nuevo Gasto</Btn>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
        <Card sx={{padding:18}}>
          <div style={{fontSize:9,color:"#ffffff",letterSpacing:2,marginBottom:6}}>TOTAL EGRESOS · {fmtMonth(mesF)}</div>
          <div style={{fontSize:28,fontWeight:900,color:"#ff4444"}}>{fmtM(totalMes)}</div>
          <div style={{fontSize:10,color:"#ffffff",marginTop:4}}>{gastos.length} gastos registrados</div>
        </Card>
        <Card sx={{padding:18}}>
          <div style={{fontSize:9,color:"#ffffff",letterSpacing:2,marginBottom:8}}>POR CATEGORÍA</div>
          {porCat.slice(0,6).map(c=>(
            <div key={c.cat} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
              <span style={{fontSize:11,color:CAT_COLORS_G[c.cat]||"#ffffff"}}>{c.cat}</span>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <div style={{width:60,height:4,background:"#192a38",borderRadius:2,overflow:"hidden"}}><div style={{height:"100%",background:CAT_COLORS_G[c.cat]||"#ffffff",width:`${totalMes>0?c.total/totalMes*100:0}%`,borderRadius:2}}/></div>
                <span style={{fontSize:11,fontWeight:700,color:CAT_COLORS_G[c.cat]||"#ffffff",minWidth:90,textAlign:"right"}}>{fmtM(c.total)}</span>
              </div>
            </div>
          ))}
          {porCat.length===0&&<div style={{fontSize:11,color:"#ffffff"}}>Sin gastos este mes</div>}
        </Card>
      </div>
      {loading&&<div style={{padding:20,textAlign:"center",color:"#ffffff"}}>Cargando...</div>}
      {!loading&&<Card sx={{overflow:"hidden"}}>
        <table><thead><tr><th>Fecha</th><th>Categoría</th><th>Descripción</th><th>Monto</th><th>Pago</th><th>Notas</th><th></th></tr></thead>
          <tbody>{gastos.map(g=>(
            <tr key={g.id}>
              <td style={{fontSize:11}}>{g.fecha}</td>
              <td><span style={{fontSize:10,fontWeight:700,padding:"2px 8px",borderRadius:10,background:"#0b1825",color:CAT_COLORS_G[g.categoria]||"#ffffff",border:`1px solid ${CAT_COLORS_G[g.categoria]||"#ffffff"}33`}}>{g.categoria}</span></td>
              <td style={{fontWeight:600,color:"#ffffff"}}>{g.descripcion}</td>
              <td style={{color:"#ff6666",fontWeight:700,fontSize:13}}>{fmtM(g.monto)}</td>
              <td style={{fontSize:11,color:g.tipo_pago==="efectivo"?"#00cc55":"#3388ff"}}>{g.tipo_pago==="efectivo"?"💵":"🏦"} {g.tipo_pago}</td>
              <td style={{fontSize:10,color:"#ffffff"}}>{g.notas||"—"}</td>
              <td><div style={{display:"flex",gap:4}}>
                <Btn v="gh" sx={{padding:"3px 6px",fontSize:9}} onClick={()=>{setForm({...g,monto:String(g.monto)});setModal(true);}}><Ic n="edit" s={11}/></Btn>
                <Btn v="r" sx={{padding:"3px 6px",fontSize:9}} onClick={()=>setConfirmDel(g)}><Ic n="del" s={11}/></Btn>
              </div></td>
            </tr>
          ))}
          {gastos.length===0&&<tr><td colSpan={7} style={{textAlign:"center",padding:20,color:"#ffffff"}}>Sin gastos registrados en {fmtMonth(mesF)}</td></tr>}
          </tbody>
        </table>
      </Card>}
      {modal&&form&&<Modal close={()=>setModal(false)} w={480}><div style={{padding:22}}>
        <h2 style={{margin:"0 0 16px",fontSize:15,fontWeight:800}}>{form.id?"Editar":"Nuevo"} Gasto</h2>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11}}>
          <div><Lbl t="Fecha"/><Inp type="date" value={form.fecha} onChange={(e)=>setForm(f=>({...f,fecha:e.target.value}))}/></div>
          <div><Lbl t="Categoría"/><Sel value={form.categoria} onChange={(e)=>setForm(f=>({...f,categoria:e.target.value}))}>{CATEGORIAS_GASTO.map(c=><option key={c}>{c}</option>)}</Sel></div>
          <div style={{gridColumn:"1/-1"}}><Lbl t="Descripción"/><Inp value={form.descripcion} onChange={(e)=>setForm(f=>({...f,descripcion:e.target.value}))} placeholder="ej: Alquiler Cataluña Julio"/></div>
          <div><Lbl t="Monto ($)"/><Inp type="number" step=".01" placeholder="0.00" value={form.monto} onChange={(e)=>setForm(f=>({...f,monto:e.target.value}))}/></div>
          <div><Lbl t="Forma de pago"/>
            <div style={{display:"flex",gap:16,marginTop:8}}>
              {["efectivo","transferencia"].map(t=>(
                <label key={t} style={{display:"flex",alignItems:"center",gap:6,cursor:"pointer"}}>
                  <input type="radio" checked={form.tipo_pago===t} onChange={()=>setForm(f=>({...f,tipo_pago:t}))} style={{accentColor:"#00cc55"}}/>
                  <span style={{fontSize:12,color:form.tipo_pago===t?"#00cc55":"#ffffff",fontWeight:form.tipo_pago===t?700:400}}>{t==="efectivo"?"💵 Efectivo":"🏦 Transferencia"}</span>
                </label>
              ))}
            </div>
          </div>
          <div style={{gridColumn:"1/-1"}}><Lbl t="Notas"/><Inp value={form.notas||""} onChange={(e)=>setForm(f=>({...f,notas:e.target.value}))}/></div>
        </div>
        <div style={{display:"flex",gap:9,marginTop:16,justifyContent:"flex-end"}}><Btn v="gh" onClick={()=>setModal(false)}>Cancelar</Btn><Btn v="r" onClick={save} disabled={saving}>{saving?"Guardando...":"Guardar Gasto"}</Btn></div>
      </div></Modal>}
      {confirmDel&&<Modal close={()=>setConfirmDel(null)} w={380}><div style={{padding:24,textAlign:"center"}}>
        <div style={{fontSize:36,marginBottom:12}}>⚠️</div>
        <h2 style={{margin:"0 0 8px",fontSize:16,fontWeight:800}}>¿Eliminar gasto?</h2>
        <p style={{color:"#ffffff",fontSize:13,marginBottom:4}}>{confirmDel.descripcion}</p>
        <p style={{color:"#ff6666",fontSize:14,fontWeight:700,marginBottom:20}}>{fmtM(confirmDel.monto)}</p>
        <div style={{display:"flex",gap:10,justifyContent:"center"}}><Btn v="gh" onClick={()=>setConfirmDel(null)}>Cancelar</Btn><Btn v="r" onClick={()=>del(confirmDel.id)}><Ic n="del" s={13}/>Eliminar</Btn></div>
      </div></Modal>}
    </div>
  );
}

// ─── REPORTE PROVEEDORES ───────────────────────────────────────────────────

function ReporteProveedores({sales}) {
  const[mes,setMes]=useState(currentYmAR());
  const[pagos,setPagos]=useState([]);
  const[gastos,setGastos]=useState([]);
  const[pagoEmp,setPagoEmp]=useState([]);
  const[facturas,setFacturas]=useState([]);
  const[proveedores,setProveedores]=useState([]);
  const[loading,setLoading]=useState(false);
  const getNombreProv=(id)=>proveedores.find(p=>p.id===id)?.nombre||"—";
  const fmtMonth=(ym)=>{const[y,m]=ym.split("-");const names=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];return`${names[parseInt(m)-1]} ${y}`;};
  useEffect(()=>{
    const load=async()=>{
      setLoading(true);
      const desde=`${mes}-01`;
      const hastaDate=new Date(parseInt(mes.split("-")[0]),parseInt(mes.split("-")[1]),0);
      const hasta=hastaDate.toISOString().split("T")[0];
      const[pg,gs,pe,fc,pv]=await Promise.all([
        // Pagos del mes (por fecha de pago)
        sb.from("gp_prov_pagos").select("*").gte("fecha",desde).lte("fecha",hasta).order("fecha",{ascending:false}),
        sb.from("gp_gastos").select("*").gte("fecha",desde).lte("fecha",hasta),
        sb.from("gp_emp_pagos").select("*,gp_empleados(nombre)").gte("fecha",desde).lte("fecha",hasta),
        // Facturas del mes (por fecha de emisión — pueden pagarse en otro mes)
        sb.from("gp_prov_facturas").select("*").gte("fecha",desde).lte("fecha",hasta),
        sb.from("gp_proveedores").select("id,nombre"),
      ]);
      setPagos(pg.data||[]);setGastos(gs.data||[]);setPagoEmp(pe.data||[]);setFacturas(fc.data||[]);setProveedores(pv.data||[]);setLoading(false);
    };
    load();
  },[mes]);

  const ventasMes=sales.filter(s=>s.date&&s.date.slice(0,7)===mes);
  const totalVentas=ventasMes.reduce((a,b)=>a+b.total,0);
  const ventasEf=ventasMes.filter(s=>s.pay==="efectivo").reduce((a,b)=>a+b.total,0);
  const ventasDig=ventasMes.filter(s=>s.pay!=="efectivo").reduce((a,b)=>a+b.total,0);
  const totalProv=pagos.reduce((a,b)=>a+Number(b.monto),0);
  const totalEmp=pagoEmp.reduce((a,b)=>a+Number(b.monto),0);
  const totalGastos=gastos.reduce((a,b)=>a+Number(b.monto),0);
  const totalSalidas=totalProv+totalEmp+totalGastos;
  const neto=totalVentas-totalSalidas;
  const provEf=pagos.filter(p=>p.tipo==="efectivo").reduce((a,b)=>a+Number(b.monto),0);
  const provTr=pagos.filter(p=>p.tipo==="transferencia"||p.tipo?.includes("transferencia")).reduce((a,b)=>a+Number(b.monto),0);
  const gastosPorCat={};
  gastos.forEach(g=>{gastosPorCat[g.categoria]=(gastosPorCat[g.categoria]||0)+Number(g.monto);});

  // IVA fiscal
  const factBlanco=facturas.filter(f=>f.es_blanco);
  const factBlancoTorres=factBlanco.filter(f=>!f.razon_social||f.razon_social==="Torres");
  const factBlancoPena=factBlanco.filter(f=>f.razon_social==="Peña Loza");
  const totalFactBlanco=factBlanco.reduce((a,b)=>a+Number(b.monto),0);
  const totalFactTorres=factBlancoTorres.reduce((a,b)=>a+Number(b.monto),0);
  const totalFactPena=factBlancoPena.reduce((a,b)=>a+Number(b.monto),0);
  const ivaCreditoTotal=Math.round(totalFactBlanco/1.21*0.21);
  const ivaCreditoTorres=Math.round(totalFactTorres/1.21*0.21);
  const ivaCreditoPena=Math.round(totalFactPena/1.21*0.21);
  const ivaDebito=Math.round(ventasDig/1.21*0.21);
  const posicionFiscal=ivaCreditoTotal-ivaDebito;

  return(
    <div className="fade">
      <div style={{marginBottom:16}}>
        <h1 style={{fontSize:18,fontWeight:800,margin:0}}>Reporte Mensual · Entradas vs Salidas</h1>
        <p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>RESULTADO REAL DEL MES · VENTAS − TODOS LOS GASTOS</p>
      </div>
      <div style={{display:"flex",gap:12,alignItems:"center",marginBottom:16}}>
        <Inp type="month" value={mes} onChange={(e)=>setMes(e.target.value)} sx={{width:180}}/>
        <span style={{fontSize:13,fontWeight:700,color:"#00d4ff"}}>{fmtMonth(mes)}</span>
        {loading&&<span style={{fontSize:11,color:"#ffffff"}}>Cargando...</span>}
      </div>

      {/* Resultado grande */}
      <Card sx={{padding:20,marginBottom:14,background:neto>=0?"#021408":"#110305",border:`2px solid ${neto>=0?"#00882244":"#ff333344"}`}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16,alignItems:"center"}}>
          <div style={{textAlign:"center"}}><div style={{fontSize:9,color:"#ffffff",letterSpacing:2,marginBottom:6}}>TOTAL ENTRADAS</div><div style={{fontSize:24,fontWeight:900,color:"#00cc55"}}>{fmtM(totalVentas)}</div><div style={{fontSize:10,color:"#ffffff",marginTop:2}}>{ventasMes.length} ventas</div></div>
          <div style={{textAlign:"center"}}><div style={{fontSize:9,color:"#ffffff",letterSpacing:2,marginBottom:6}}>TOTAL SALIDAS</div><div style={{fontSize:24,fontWeight:900,color:"#ff4444"}}>{fmtM(totalSalidas)}</div><div style={{fontSize:10,color:"#ffffff",marginTop:2}}>prov + emp + gastos</div></div>
          <div style={{textAlign:"center"}}><div style={{fontSize:9,color:"#ffffff",letterSpacing:2,marginBottom:6}}>RESULTADO NETO</div><div style={{fontSize:28,fontWeight:900,color:neto>=0?"#00cc55":"#ff4444"}}>{fmtM(neto)}</div><div style={{fontSize:11,color:neto>=0?"#00cc55":"#ff4444",marginTop:2,fontWeight:700}}>{neto>=0?"✓ POSITIVO":"⚠ NEGATIVO"}</div></div>
        </div>
      </Card>

      {/* POSICIÓN FISCAL IVA */}
      <Card sx={{padding:20,marginBottom:14,background:"#08041a",border:`2px solid ${posicionFiscal>=0?"#6622cc44":"#cc226644"}`}}>
        <div style={{fontSize:12,fontWeight:800,color:"#cc44ff",marginBottom:14}}>🧾 Posición Fiscal IVA 21% · {fmtMonth(mes)}</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:14}}>
          <div style={{background:"#0d0518",border:"1px solid #6622cc44",borderRadius:8,padding:"12px 14px",textAlign:"center"}}>
            <div style={{fontSize:9,color:"#cc44ff",letterSpacing:1,marginBottom:4}}>CRÉDITO FISCAL (CF)</div>
            <div style={{fontSize:20,fontWeight:900,color:"#cc44ff"}}>{fmtM(ivaCreditoTotal)}</div>
            <div style={{fontSize:9,color:"#ffffff",marginTop:4}}>IVA en facturas prov. en blanco</div>
            <div style={{display:"flex",gap:8,justifyContent:"center",marginTop:6}}>
              <div style={{background:"#100a20",border:"1px solid #cc44ff33",borderRadius:5,padding:"3px 8px",textAlign:"center"}}>
                <div style={{fontSize:8,color:"#cc44ff"}}>Torres</div>
                <div style={{fontSize:11,fontWeight:700,color:"#cc44ff"}}>{fmtM(ivaCreditoTorres)}</div>
              </div>
              <div style={{background:"#030d1a",border:"1px solid #3388ff33",borderRadius:5,padding:"3px 8px",textAlign:"center"}}>
                <div style={{fontSize:8,color:"#3388ff"}}>Peña Loza</div>
                <div style={{fontSize:11,fontWeight:700,color:"#3388ff"}}>{fmtM(ivaCreditoPena)}</div>
              </div>
            </div>
          </div>
          <div style={{background:"#1a0408",border:"1px solid #cc226644",borderRadius:8,padding:"12px 14px",textAlign:"center"}}>
            <div style={{fontSize:9,color:"#ff6666",letterSpacing:1,marginBottom:4}}>DÉBITO FISCAL (DF)</div>
            <div style={{fontSize:20,fontWeight:900,color:"#ff6666"}}>{fmtM(ivaDebito)}</div>
            <div style={{fontSize:9,color:"#ffffff",marginTop:4}}>IVA en ventas digitales</div>
            <div style={{fontSize:9,color:"#ffffff",marginTop:2}}>Base: {fmtM(ventasDig)} · débito+crédito+QR</div>
          </div>
          <div style={{background:posicionFiscal>=0?"#0d0518":"#1a0408",border:`1px solid ${posicionFiscal>=0?"#6622cc66":"#cc226666"}`,borderRadius:8,padding:"12px 14px",textAlign:"center"}}>
            <div style={{fontSize:9,color:"#ffffff",letterSpacing:1,marginBottom:4}}>POSICIÓN NETA</div>
            <div style={{fontSize:22,fontWeight:900,color:posicionFiscal>=0?"#cc44ff":"#ff4444"}}>{fmtM(Math.abs(posicionFiscal))}</div>
            <div style={{fontSize:11,fontWeight:700,color:posicionFiscal>=0?"#cc44ff":"#ff4444",marginTop:4}}>{posicionFiscal>=0?"✓ SALDO A FAVOR":"⚠ A PAGAR"}</div>
            <div style={{fontSize:9,color:"#ffffff",marginTop:2}}>CF − DF</div>
          </div>
        </div>
        <div style={{background:"#060310",border:"1px solid #cc44ff22",borderRadius:7,padding:"10px 14px",fontSize:10}}>
          <div style={{color:"#cc44ff",fontWeight:700,marginBottom:6}}>📊 Detalle del cálculo:</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            <div>
              <div style={{color:"#ffffff",marginBottom:3}}>➕ Facturas prov. en blanco del mes:</div>
              {factBlanco.length===0&&<div style={{color:"#ffffff",fontSize:9}}>Sin facturas en blanco este mes</div>}
              {factBlanco.slice(0,5).map((f,i)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:9,color:"#ffffff",padding:"1px 0"}}>
                  <span>{getNombreProv(f.proveedor_id)} {f.numero?`#${f.numero}`:""}</span>
                  <span style={{color:"#cc44ff"}}>{fmtM(Math.round(Number(f.monto)/1.21*0.21))}</span>
                </div>
              ))}
              {factBlanco.length>5&&<div style={{fontSize:9,color:"#ffffff"}}>...y {factBlanco.length-5} más</div>}
            </div>
            <div>
              <div style={{color:"#ffffff",marginBottom:3}}>➖ Ventas digitales del mes:</div>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:9,padding:"1px 0"}}>
                <span style={{color:"#ffffff"}}>Total digital (IVA incluido)</span>
                <span style={{color:"#ff6666"}}>{fmtM(ventasDig)}</span>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:9,padding:"1px 0"}}>
                <span style={{color:"#ffffff"}}>IVA 21% (÷1.21×0.21)</span>
                <span style={{color:"#ff6666"}}>{fmtM(ivaDebito)}</span>
              </div>
              <div style={{marginTop:8,fontSize:9,color:"#ff9900"}}>
                ⚠ Solo ventas digitales generan débito fiscal visible para AFIP
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
        <Card sx={{padding:18}}>
          <div style={{fontSize:11,fontWeight:800,color:"#00cc55",marginBottom:12}}>📈 ENTRADAS — {fmtMonth(mes)}</div>
          <div style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #192a38"}}><span style={{color:"#ffffff"}}>💵 Efectivo</span><span style={{color:"#00cc55",fontWeight:700}}>{fmtM(ventasEf)}</span></div>
          <div style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #192a38"}}><span style={{color:"#ffffff"}}>🏦 Digital (QR / Tarjeta)</span><span style={{color:"#3388ff",fontWeight:700}}>{fmtM(ventasDig)}</span></div>
          <div style={{display:"flex",justifyContent:"space-between",paddingTop:10,fontWeight:800,fontSize:14,borderTop:"1px solid #192a38",marginTop:4}}><span style={{color:"#ffffff"}}>TOTAL</span><span style={{color:"#00cc55"}}>{fmtM(totalVentas)}</span></div>
        </Card>
        <Card sx={{padding:18}}>
          <div style={{fontSize:11,fontWeight:800,color:"#ff4444",marginBottom:12}}>📉 SALIDAS — {fmtMonth(mes)}</div>
          <div style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid #192a38"}}><span style={{color:"#ffffff"}}>🏢 Proveedores ({pagos.length})</span><span style={{color:"#ff6666",fontWeight:700}}>{fmtM(totalProv)}</span></div>
          {provEf>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:10,padding:"3px 0 3px 12px"}}><span style={{color:"#ffffff"}}>└ 💵 Efectivo</span><span style={{color:"#ff9900"}}>{fmtM(provEf)}</span></div>}
          {provTr>0&&<div style={{display:"flex",justifyContent:"space-between",fontSize:10,padding:"3px 0 3px 12px",borderBottom:"1px solid #192a3820"}}><span style={{color:"#ffffff"}}>└ 🏦 Transferencia</span><span style={{color:"#ff9900"}}>{fmtM(provTr)}</span></div>}
          <div style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid #192a38"}}><span style={{color:"#ffffff"}}>👥 Empleados ({pagoEmp.length})</span><span style={{color:"#ff6666",fontWeight:700}}>{fmtM(totalEmp)}</span></div>
          <div style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid #192a38"}}><span style={{color:"#ffffff"}}>📋 Gastos generales ({gastos.length})</span><span style={{color:"#ff6666",fontWeight:700}}>{fmtM(totalGastos)}</span></div>
          {Object.entries(gastosPorCat).sort((a,b)=>b[1]-a[1]).map(([cat,monto])=>(
            <div key={cat} style={{display:"flex",justifyContent:"space-between",fontSize:10,padding:"2px 0 2px 12px"}}><span style={{color:"#ffffff"}}>└ {cat}</span><span style={{color:"#ff9900"}}>{fmtM(monto)}</span></div>
          ))}
          <div style={{display:"flex",justifyContent:"space-between",paddingTop:10,fontWeight:800,fontSize:14,borderTop:"1px solid #192a38",marginTop:4}}><span style={{color:"#ffffff"}}>TOTAL</span><span style={{color:"#ff4444"}}>{fmtM(totalSalidas)}</span></div>
        </Card>
      </div>
      {pagos.length>0&&<Card sx={{overflow:"hidden",marginBottom:14}}>
        <div style={{padding:"11px 16px",borderBottom:"1px solid #192a38",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{fontSize:8,fontWeight:700,letterSpacing:2.5,color:"#ffffff",textTransform:"uppercase"}}>Pagos a Proveedores · {fmtMonth(mes)}</span>
          <span style={{fontSize:9,color:"#ffffff"}}>Pagos registrados con fecha en {fmtMonth(mes)} (pueden corresponder a facturas de otros meses)</span>
        </div>
        <table><thead><tr><th>Fecha</th><th>Proveedor</th><th>Monto</th><th>Tipo</th><th>Factura</th></tr></thead>
          <tbody>{pagos.map((p,i)=>(<tr key={i}><td style={{fontSize:11}}>{p.fecha}</td><td style={{fontWeight:700,color:"#ffffff"}}>{getNombreProv(p.proveedor_id)}</td><td style={{color:"#ff6666",fontWeight:700}}>{fmtM(p.monto)}</td><td style={{fontSize:11,color:p.tipo==="efectivo"?"#00cc55":"#3388ff"}}>{p.tipo==="efectivo"?"💵":"🏦"} {p.tipo}</td><td style={{fontSize:10,color:"#ffffff"}}>{p.factura||"—"}</td></tr>))}</tbody>
        </table>
      </Card>}
      {gastos.length>0&&<Card sx={{overflow:"hidden"}}>
        <div style={{padding:"11px 16px",borderBottom:"1px solid #192a38"}}><span style={{fontSize:8,fontWeight:700,letterSpacing:2.5,color:"#ffffff",textTransform:"uppercase"}}>Gastos Generales · {fmtMonth(mes)}</span></div>
        <table><thead><tr><th>Fecha</th><th>Categoría</th><th>Descripción</th><th>Monto</th><th>Pago</th></tr></thead>
          <tbody>{gastos.map((g,i)=>(<tr key={i}><td style={{fontSize:11}}>{g.fecha}</td><td style={{fontSize:10,color:"#ff9900",fontWeight:700}}>{g.categoria}</td><td style={{color:"#ffffff"}}>{g.descripcion}</td><td style={{color:"#ff6666",fontWeight:700}}>{fmtM(g.monto)}</td><td style={{fontSize:11,color:g.tipo_pago==="efectivo"?"#00cc55":"#3388ff"}}>{g.tipo_pago==="efectivo"?"💵":"🏦"} {g.tipo_pago}</td></tr>))}</tbody>
        </table>
      </Card>}
    </div>
  );
}

// ─── TRASLADOS ─────────────────────────────────────────────────────────────


// ─── TRASLADOS ─────────────────────────────────────────────────────────────

function Traslados({prods,localeNames,notify,session,loadAll,stockMgt}) {
  const[origen,setOrigen]=useState("DEPOSITO");
  const[destino,setDestino]=useState("");
  const[items,setItems]=useState([]);
  const[prodId,setProdId]=useState("");
  const[cantidad,setCantidad]=useState("");
  const[q,setQ]=useState("");
  const[saving,setSaving]=useState(false);
  const[remitos,setRemitos]=useState([]);
  const[loadingHist,setLoadingHist]=useState(true);
  const[detRemito,setDetRemito]=useState(null);
  const[pedidoAuto,setPedidoAuto]=useState(false);
  const[localAuto,setLocalAuto]=useState("");
  const[itemsAuto,setItemsAuto]=useState([]);
  const[fechaTraslado,setFechaTraslado]=useState(()=>new Date().toISOString().slice(0,10));

  const CAT_EM={"Perro":"🐶","Gato":"🐱","Accesorios":"🛍️","Granja":"🌾","Golosinas":"🍬"};

  const loadHist=async()=>{
    setLoadingHist(true);
    const{data}=await sb.from("gp_stock_mov").select("*").eq("tipo","traslado").order("fecha",{ascending:false}).limit(500);
    const grupos={};
    (data||[]).forEach(m=>{
      const rMatch=m.usuario?.match(/remito:(\d+)/);
      const rId=rMatch?rMatch[1]:m.fecha;
      if(!grupos[rId]) grupos[rId]={id:rId,fecha:m.fecha,usuario:m.usuario,items:[],origen:"",destino:""};
      const arrow=m.usuario?.match(/·\s*(.+?)\s*→\s*(.+)$/);
      if(arrow){grupos[rId].origen=arrow[1].trim();grupos[rId].destino=arrow[2].trim();}
      if(m.cantidad>0) grupos[rId].items.push(m);
    });
    setRemitos(Object.values(grupos).sort((a,b)=>new Date(b.fecha).getTime()-new Date(a.fecha).getTime()));
    setLoadingHist(false);
  };

  useEffect(()=>{loadHist();},[]);

  const getStk=(pid,loc)=>{const s=stockMgt.find(s=>s.productId===pid&&s.localName===loc);return s?s.stk:0;};
  const getMin=(pid,loc)=>{const s=stockMgt.find(s=>s.productId===pid&&s.localName===loc);return s?s.min:0;};
  const getMax=(pid,loc)=>{const s=stockMgt.find(s=>s.productId===pid&&s.localName===loc);return s?s.max:0;};

  const generarPedidoAuto=async()=>{
    if(!localAuto){notify("Seleccioná un local","err");return;}
    notify("Consultando stock de "+localAuto+"...");
    // Query Supabase directly for fresh stock data of this local
    const{data:stockLocal,error}=await sb.from("gp_stock")
      .select("product_id,stk,min_stk,max_stk")
      .eq("local_name",localAuto);
    if(error){notify("Error consultando stock: "+error.message,"err");return;}
    const stockMap={};
    (stockLocal||[]).forEach(r=>{
      stockMap[r.product_id]={stk:Number(r.stk)||0,min:Number(r.min_stk)||0,max:Number(r.max_stk)||0};
    });
    const sugeridos=prods
      .filter(p=>{
        const s=stockMap[p.id];
        if(!s) return false;
        return s.min>0&&s.max>0&&s.stk<=s.min;
      })
      .map(p=>{
        const s=stockMap[p.id];
        return{
          prodId:p.id,nombre:p.name,code:p.code,unit:p.unit,cat:p.cat,
          cantidad:Math.max(0,s.max-s.stk),
          stkActual:s.stk,min:s.min,max:s.max,
          incluir:true
        };
      })
      .filter(p=>p.cantidad>0);
    if(sugeridos.length===0){notify(`${localAuto} no tiene productos bajo mínimo con mín. y máx. configurados`,"err");return;}
    setItemsAuto(sugeridos);
    setPedidoAuto(true);
  };

  const confirmarPedidoAuto=()=>{
    const seleccionados=itemsAuto.filter(i=>i.incluir&&i.cantidad>0);
    if(seleccionados.length===0){notify("Seleccioná al menos un producto","err");return;}
    setDestino(localAuto);
    setItems(seleccionados.map(i=>({prodId:i.prodId,nombre:i.nombre,code:i.code,unit:i.unit,cat:i.cat,cantidad:i.cantidad})));
    setPedidoAuto(false);
    setLocalAuto("");
    setItemsAuto([]);
    notify(`${seleccionados.length} productos cargados — revisá y confirmá el traslado`);
  };

  const filtProds=prods.filter(p=>
    p.name.toLowerCase().includes(q.toLowerCase())||(p.code&&p.code.toLowerCase().includes(q.toLowerCase()))
  );

  const agregarItem=()=>{
    if(!prodId){notify("Seleccioná un producto","err");return;}
    const qty=parseFloat(cantidad);
    if(!qty||qty<=0){notify("Ingresá una cantidad válida","err");return;}
    const prod=prods.find(p=>p.id===parseInt(prodId));
    if(!prod) return;
    if(items.find(i=>i.prodId===prod.id)){notify("Ese producto ya está en la lista","err");return;}
    setItems(prev=>[...prev,{prodId:prod.id,nombre:prod.name,code:prod.code,unit:prod.unit,cat:prod.cat,cantidad:qty}]);
    setProdId("");setCantidad("");setQ("");
  };

  const quitarItem=(pid)=>setItems(prev=>prev.filter(i=>i.prodId!==pid));

  const imprimirRemito=(remitoId,org,dest,fecha,itemsList)=>{
    const fechaStr=new Date(fecha).toLocaleString("es-AR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit",hour12:false});
    const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Remito #${remitoId}</title>
    <style>
      body{font-family:Arial,sans-serif;padding:30px;color:#000;max-width:700px;margin:0 auto}
      h1{font-size:20px;margin-bottom:4px;text-align:center}
      .sub{text-align:center;font-size:11px;color:#555;margin-bottom:16px}
      .remito-num{text-align:center;font-size:15px;font-weight:700;background:#f0f0f0;padding:8px;border-radius:4px;margin-bottom:16px}
      .grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:16px}
      .field{border:1px solid #ccc;border-radius:4px;padding:8px 12px}
      .field label{font-size:9px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#888;display:block;margin-bottom:2px}
      .field span{font-size:13px;font-weight:700}
      table{width:100%;border-collapse:collapse;margin-bottom:20px}
      th{background:#1a1a2e;color:#fff;padding:6px 10px;text-align:left;font-size:10px;text-transform:uppercase}
      td{padding:8px 10px;border-bottom:1px solid #eee;font-size:12px}
      tr:nth-child(even) td{background:#fafafa}
      .cant{font-weight:900;color:#006600;font-size:14px}
      .check{width:18px;height:18px;border:2px solid #000;display:inline-block;border-radius:2px}
      .firma{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:40px}
      .firma-box{border-top:2px solid #000;padding-top:8px;text-align:center;font-size:10px;color:#555}
      .no-print{text-align:center;margin-bottom:16px}
      @media print{.no-print{display:none}}
    </style></head><body>
    <div class="no-print">
      <button onclick="window.print()" style="background:#1a1a2e;color:#fff;border:none;padding:8px 20px;border-radius:5px;font-size:13px;cursor:pointer;margin-right:8px">🖨️ Imprimir Remito</button>
      <button onclick="window.close()" style="background:#666;color:#fff;border:none;padding:8px 14px;border-radius:5px;font-size:13px;cursor:pointer">✕ Cerrar</button>
    </div>
    <h1>🐾 Masc🐾tas Pet Shop</h1>
    <div class="sub">Remito de Traslado Interno</div>
    <div class="remito-num">Remito Nº ${remitoId} · ${fechaStr}</div>
    <div class="grid">
      <div class="field"><label>Origen</label><span>📦 ${org}</span></div>
      <div class="field"><label>Destino</label><span>📍 ${dest}</span></div>
      <div class="field"><label>Responsable</label><span>${session?.name||"Admin"}</span></div>
    </div>
    <table><thead><tr><th>✓</th><th>Código</th><th>Producto</th><th>Categoría</th><th>Cantidad</th></tr></thead><tbody>
    ${itemsList.map(it=>{
      const prod=prods.find(p=>p.id===(it.prodId||it.product_id));
      const nom=it.nombre||prod?.name||`#${it.prodId||it.product_id}`;
      const cat=it.cat||prod?.cat||"";
      const em=CAT_EM[cat]||"";
      const unit=it.unit||prod?.unit||"kg";
      const qty=Math.abs(it.cantidad)||0;
      const qStr=unit==="kg"?fmtW(qty):`${qty} u`;
      return`<tr><td><div class="check"></div></td><td style="font-family:monospace;font-size:10px">${it.code||prod?.code||"—"}</td><td><strong>${em} ${nom}</strong></td><td>${em} ${cat}</td><td class="cant">${qStr}</td></tr>`;
    }).join("")}
    </tbody></table>
    <div style="font-size:11px;color:#555;border:1px solid #eee;border-radius:4px;padding:10px;margin-bottom:20px">
      ⚠ El local destino debe verificar la mercadería recibida y firmar conformidad.
    </div>
    <div class="firma">
      <div class="firma-box">Entregó: ${org}<br><br><br><br>Firma y aclaración</div>
      <div class="firma-box">Recibió: ${dest}<br><br><br><br>Firma y aclaración</div>
    </div>
    </body></html>`;
    const win=window.open("","_blank");
    if(win){win.document.write(html);win.document.close();}
  };

  const confirmarTraslado=async()=>{
    if(!destino){notify("Seleccioná local destino","err");return;}
    if(origen===destino){notify("Origen y destino no pueden ser iguales","err");return;}
    if(items.length===0){notify("Agregá al menos un producto","err");return;}
    setSaving(true);
    const remitoId=Date.now().toString().slice(-8);
    const now=fechaTraslado?`${fechaTraslado}T12:00:00.000Z`:new Date().toISOString();
    const usuario=`${session?.name||"admin"} · remito:${remitoId} · ${origen} → ${destino}`;
    try{
      for(const it of items){
        const{data:sO}=await sb.from("gp_stock").select("*").eq("product_id",it.prodId).eq("local_name",origen).single();
        const stkO=sO?Number(sO.stk)||0:0;
        const nuevoO=stkO-it.cantidad;
        if(sO) await sb.from("gp_stock").update({stk:nuevoO}).eq("id",sO.id);
        else await sb.from("gp_stock").insert([{product_id:it.prodId,local_name:origen,stk:-it.cantidad}]);
        const{data:sD}=await sb.from("gp_stock").select("*").eq("product_id",it.prodId).eq("local_name",destino).single();
        const stkD=sD?Number(sD.stk)||0:0;
        const nuevoD=stkD+it.cantidad;
        if(sD) await sb.from("gp_stock").update({stk:nuevoD}).eq("id",sD.id);
        else await sb.from("gp_stock").insert([{product_id:it.prodId,local_name:destino,stk:it.cantidad}]);
        await sb.from("gp_stock_mov").insert([
          {id:Date.now()+it.prodId,product_id:it.prodId,local_name:origen,tipo:"traslado",cantidad:-it.cantidad,stock_antes:stkO,stock_despues:nuevoO,usuario,fecha:now},
          {id:Date.now()+it.prodId+1,product_id:it.prodId,local_name:destino,tipo:"traslado",cantidad:it.cantidad,stock_antes:stkD,stock_despues:nuevoD,usuario,fecha:now},
        ]);
      }
      notify(`✓ Remito #${remitoId} — ${items.length} producto${items.length>1?"s":""} trasladados`);
      imprimirRemito(remitoId,origen,destino,now,items);
      setItems([]);setProdId("");setCantidad("");
      loadHist();loadAll();
    }catch(e){notify("Error: "+e.message,"err");}
    setSaving(false);
  };

  return(
    <div className="fade">
      <div style={{marginBottom:16}}>
        <h1 style={{fontSize:18,fontWeight:800,margin:0}}>Traslados de Stock</h1>
        <p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>MOVIMIENTO INTERNO ENTRE LOCALES · NO AFECTA VENTAS</p>
      </div>

      {/* Pedido automático */}
      <Card sx={{padding:16,marginBottom:14,background:"#021520",border:"1px solid #00d4ff33"}}>
        <div style={{display:"flex",gap:12,alignItems:"center",flexWrap:"wrap"}}>
          <div style={{fontSize:12,fontWeight:800,color:"#00d4ff",flexShrink:0}}>⚡ Pedido Automático por Local</div>
          <Sel value={localAuto} onChange={(e)=>setLocalAuto(e.target.value)} sx={{flex:1,minWidth:160}}>
            <option value="">— Seleccioná local —</option>
            {localeNames.filter(l=>!l.toUpperCase().includes("DEPOSIT")).map(l=><option key={l}>{l}</option>)}
          </Sel>
          <Btn v="cy" sx={{padding:"8px 16px",fontSize:11,flexShrink:0}} onClick={generarPedidoAuto} disabled={!localAuto}>
            <Ic n="trend" s={13}/>Generar pedido
          </Btn>
          <div style={{fontSize:10,color:"#ffffff",flexShrink:0}}>Solo productos con mín. y máx. configurados bajo mínimo actual</div>
        </div>
      </Card>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
        {/* Panel izquierdo — armar orden manual */}
        <Card sx={{padding:18}}>
          <div style={{fontSize:12,fontWeight:800,color:"#ffffff",marginBottom:14}}>📦 Nueva Orden de Traslado</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:8}}>
            <div><Lbl t="Origen"/><Sel value={origen} onChange={(e)=>setOrigen(e.target.value)}>{localeNames.map(l=><option key={l}>{l}</option>)}</Sel></div>
            <div><Lbl t="Destino"/><Sel value={destino} onChange={(e)=>setDestino(e.target.value)}><option value="">— Seleccioná —</option>{localeNames.filter(l=>l!==origen).map(l=><option key={l}>{l}</option>)}</Sel></div>
          </div>
          <div style={{marginBottom:12}}>
            <Lbl t="Fecha del traslado"/>
            <Inp type="date" value={fechaTraslado} onChange={(e)=>setFechaTraslado(e.target.value)}/>
          </div>
          <div style={{background:"#060f1a",border:"1px solid #192a38",borderRadius:8,padding:12,marginBottom:12}}>
            <div style={{fontSize:11,fontWeight:700,color:"#00d4ff",marginBottom:8}}>Agregar producto:</div>
            <div style={{position:"relative",marginBottom:8}}><Inp placeholder="Buscar producto..." value={q} onChange={(e)=>setQ(e.target.value)} sx={{paddingLeft:28}}/><span style={{position:"absolute",left:8,top:"50%",transform:"translateY(-50%)",opacity:.5}}><Ic n="srch" s={12}/></span></div>
            <Sel value={prodId} onChange={(e)=>setProdId(e.target.value)} sx={{marginBottom:8}}>
              <option value="">— Seleccioná producto —</option>
              {filtProds.map(p=><option key={p.id} value={p.id}>{CAT_EM[p.cat]||""} {p.name}{p.code?` #${p.code}`:""}</option>)}
            </Sel>
            <div style={{display:"flex",gap:8,alignItems:"center"}}>
              <Inp type="number" min="0.5" step="0.5" placeholder="Cantidad..." value={cantidad} onChange={(e)=>setCantidad(e.target.value)} sx={{flex:1}} onKeyDown={(e)=>e.key==="Enter"&&agregarItem()}/>
              <span style={{fontSize:11,color:"#ffffff",flexShrink:0}}>{prods.find(p=>p.id===parseInt(prodId))?.unit==="kg"?"kg":"u"}</span>
              <Btn v="cy" sx={{padding:"6px 14px",fontSize:10,flexShrink:0}} onClick={agregarItem}>+ Agregar</Btn>
            </div>
          </div>
          {items.length>0&&<>
            <div style={{fontSize:10,fontWeight:700,color:"#ffffff",marginBottom:6,letterSpacing:1}}>PRODUCTOS EN ESTA ORDEN ({items.length}):</div>
            <div style={{maxHeight:200,overflowY:"auto",marginBottom:12}}>
              {items.map((it,i)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"7px 10px",background:"#060f1a",border:"1px solid #192a38",borderRadius:6,marginBottom:5}}>
                  <div>
                    <div style={{fontSize:12,fontWeight:700,color:"#ffffff"}}>{CAT_EM[it.cat]||""} {it.nombre}{it.code&&<span style={{fontSize:9,color:"#00d4ff",marginLeft:6}}>#{it.code}</span>}</div>
                    <div style={{fontSize:9,color:"#ffffff"}}>{it.cat}</div>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <span style={{fontWeight:900,color:"#00cc55",fontSize:14}}>{it.unit==="kg"?fmtW(it.cantidad):`${it.cantidad} u`}</span>
                    <button onClick={()=>quitarItem(it.prodId)} style={{background:"none",border:"none",color:"#ff4444",cursor:"pointer",fontSize:18,padding:0,lineHeight:1}}>×</button>
                  </div>
                </div>
              ))}
            </div>
            {destino&&<div style={{background:"#021408",border:"1px solid #00882233",borderRadius:7,padding:"10px 12px",marginBottom:12,fontSize:11}}>
              <div style={{color:"#00cc55",fontWeight:700,marginBottom:2}}>📋 {origen} → {destino} · {items.length} producto{items.length>1?"s":""}</div>
            </div>}
            <Btn v="g" sx={{width:"100%",justifyContent:"center",fontSize:12}} onClick={confirmarTraslado} disabled={saving||!destino}>
              {saving?<><Ic n="spin" s={14}/>Procesando...</>:<><Ic n="prt" s={14}/>Confirmar y Generar Remito</>}
            </Btn>
          </>}
          {items.length===0&&<div style={{textAlign:"center",padding:"16px 0",color:"#ffffff",fontSize:11}}>Agregá productos manualmente o usá el pedido automático ↑</div>}
        </Card>

        {/* Panel instrucciones */}
        <Card sx={{padding:18}}>
          <div style={{fontSize:12,fontWeight:700,color:"#ffffff",marginBottom:12}}>ℹ️ ¿Cómo funciona?</div>
          <div style={{fontSize:12,color:"#ffffff",lineHeight:1.8}}>
            <div style={{marginBottom:6}}>⚡ <strong>Pedido automático:</strong> elegís el local y el sistema detecta qué necesita reposición según los mínimos y máximos</div>
            <div style={{marginBottom:6}}>📦 <strong>Manual:</strong> agregás productos uno por uno con su cantidad</div>
            <div style={{marginBottom:6}}>✅ Confirmás → stock actualizado automáticamente</div>
            <div style={{marginBottom:6}}>🖨️ Remito generado con número único → podés reimprimir cuando quieras</div>
          </div>
          <div style={{padding:"10px 14px",background:"#130900",border:"1px solid #ff990033",borderRadius:8,color:"#ff9900",fontSize:11,marginTop:8}}>
            ⚠ Los traslados no afectan ventas ni rentabilidad. El depósito puede quedar negativo — eso es normal.
          </div>
        </Card>
      </div>

      {/* Historial remitos */}
      <Card sx={{overflow:"hidden"}}>
        <div style={{padding:"11px 16px",borderBottom:"1px solid #192a38"}}>
          <span style={{fontSize:8,fontWeight:700,letterSpacing:2.5,color:"#ffffff",textTransform:"uppercase"}}>Historial de Remitos</span>
        </div>
        {loadingHist&&<div style={{padding:20,textAlign:"center",color:"#ffffff"}}>Cargando...</div>}
        {!loadingHist&&remitos.length===0&&<div style={{padding:20,textAlign:"center",color:"#ffffff",fontSize:12}}>Sin traslados registrados</div>}
        {!loadingHist&&remitos.length>0&&<table>
          <thead><tr><th>Nº Remito</th><th>Fecha</th><th>Origen</th><th>Destino</th><th>Productos</th><th>Responsable</th><th></th></tr></thead>
          <tbody>{remitos.map((r)=>{
            const nombreResp=r.usuario?.split("·")[0]?.trim()||"—";
            return(<tr key={r.id} style={{cursor:"pointer"}} onClick={()=>setDetRemito(r)}>
              <td style={{fontWeight:800,color:"#00d4ff",fontFamily:"monospace"}}>#{r.id}</td>
              <td style={{fontSize:11}}>{new Date(r.fecha).toLocaleString("es-AR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit",hour12:false})}</td>
              <td style={{color:"#ff9900",fontWeight:700}}>{r.origen||"—"}</td>
              <td style={{color:"#00cc55",fontWeight:700}}>{r.destino||"—"}</td>
              <td style={{color:"#ffffff"}}>{r.items.length} producto{r.items.length!==1?"s":""}</td>
              <td style={{color:"#ffffff",fontSize:11}}>{nombreResp}</td>
              <td><div style={{display:"flex",gap:4}}>
                <Btn v="gh" sx={{padding:"3px 8px",fontSize:9}} onClick={(e)=>{e.stopPropagation();setDetRemito(r);}}><Ic n="eye" s={11}/>Ver</Btn>
                <Btn v="cy" sx={{padding:"3px 8px",fontSize:9}} onClick={(e)=>{e.stopPropagation();imprimirRemito(r.id,r.origen,r.destino,r.fecha,r.items.map(m=>({prodId:m.product_id,cantidad:Math.abs(m.cantidad)})));}}><Ic n="prt" s={11}/>PDF</Btn>
              </div></td>
            </tr>);
          })}</tbody>
        </table>}
      </Card>

      {/* Modal detalle remito */}
      {detRemito&&<Modal close={()=>setDetRemito(null)} w={640}><div style={{padding:22}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <div>
            <h2 style={{margin:0,fontSize:16,fontWeight:800}}>Remito #{detRemito.id}</h2>
            <div style={{fontSize:10,color:"#ffffff",marginTop:3}}>{new Date(detRemito.fecha).toLocaleString("es-AR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit",hour12:false})} · {detRemito.origen} → {detRemito.destino}</div>
          </div>
          <div style={{display:"flex",gap:8}}>
            <Btn v="cy" sx={{padding:"5px 12px",fontSize:10}} onClick={()=>imprimirRemito(detRemito.id,detRemito.origen,detRemito.destino,detRemito.fecha,detRemito.items.map(m=>({prodId:m.product_id,cantidad:Math.abs(m.cantidad)})))}><Ic n="prt" s={12}/>Reimprimir</Btn>
            <Btn v="gh" sx={{padding:"3px 8px"}} onClick={()=>setDetRemito(null)}><Ic n="x" s={13}/></Btn>
          </div>
        </div>
        <div style={{display:"flex",gap:12,marginBottom:14}}>
          <div style={{background:"#140800",border:"1px solid #ff990033",borderRadius:8,padding:"10px 14px",flex:1,textAlign:"center"}}><div style={{fontSize:9,color:"#ffffff",marginBottom:3}}>ORIGEN</div><div style={{fontSize:15,fontWeight:800,color:"#ff9900"}}>📦 {detRemito.origen}</div></div>
          <div style={{background:"#021408",border:"1px solid #00882233",borderRadius:8,padding:"10px 14px",flex:1,textAlign:"center"}}><div style={{fontSize:9,color:"#ffffff",marginBottom:3}}>DESTINO</div><div style={{fontSize:15,fontWeight:800,color:"#00cc55"}}>📍 {detRemito.destino}</div></div>
        </div>
        <Card sx={{overflow:"hidden"}}>
          <table><thead><tr><th>Producto</th><th>Cantidad</th><th>Stock antes</th><th>Stock después</th></tr></thead>
            <tbody>{detRemito.items.map((m,i)=>{
              const prod=prods.find(p=>p.id===m.product_id);
              const em=CAT_EM[prod?.cat||""]||"";
              return(<tr key={i}>
                <td style={{fontWeight:700,color:"#ffffff"}}>{em} {prod?.name||`#${m.product_id}`}{prod?.code&&<span style={{fontSize:9,color:"#00d4ff",marginLeft:6}}>#{prod.code}</span>}</td>
                <td style={{color:"#00cc55",fontWeight:800,fontSize:13}}>{prod?.unit==="kg"?fmtW(Math.abs(m.cantidad)):`${Math.abs(m.cantidad)} u`}</td>
                <td style={{color:"#ffffff",fontSize:11}}>{prod?.unit==="kg"?fmtW(m.stock_antes):`${m.stock_antes} u`}</td>
                <td style={{color:"#00cc55",fontSize:11}}>{prod?.unit==="kg"?fmtW(m.stock_despues):`${m.stock_despues} u`}</td>
              </tr>);
            })}</tbody>
          </table>
        </Card>
      </div></Modal>}

      {/* Modal pedido automático */}
      {pedidoAuto&&<Modal close={()=>setPedidoAuto(false)} w={700}><div style={{padding:22}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <div>
            <h2 style={{margin:0,fontSize:16,fontWeight:800}}>⚡ Pedido Automático — {localAuto}</h2>
            <div style={{fontSize:10,color:"#ffffff",marginTop:3}}>Depósito → {localAuto} · {itemsAuto.filter(i=>i.incluir).length} productos seleccionados</div>
          </div>
          <Btn v="gh" sx={{padding:"3px 8px"}} onClick={()=>setPedidoAuto(false)}><Ic n="x" s={13}/></Btn>
        </div>
        <div style={{marginBottom:12,fontSize:11,color:"#ff9900",background:"#140800",border:"1px solid #ff990033",borderRadius:7,padding:"8px 12px"}}>
          Revisá las cantidades y tildá los productos que vas a trasladar. Podés modificar cantidades antes de confirmar.
        </div>
        <Card sx={{overflow:"hidden",maxHeight:400,overflowY:"auto",marginBottom:14}}>
          <table><thead><tr>
            <th style={{width:32}}><input type="checkbox" checked={itemsAuto.every(i=>i.incluir)} onChange={(e)=>setItemsAuto(prev=>prev.map(i=>({...i,incluir:e.target.checked})))} style={{accentColor:"#00cc55"}}/></th>
            <th>Producto</th><th>Stock actual</th><th>Mínimo</th><th>Máximo</th><th>Cantidad a trasladar</th>
          </tr></thead>
            <tbody>{itemsAuto.map((it,i)=>(
              <tr key={i} style={{background:it.incluir?"transparent":"#0a0808",opacity:it.incluir?1:0.5}}>
                <td><input type="checkbox" checked={it.incluir} onChange={(e)=>setItemsAuto(prev=>prev.map((x,xi)=>xi===i?{...x,incluir:e.target.checked}:x))} style={{accentColor:"#00cc55"}}/></td>
                <td style={{fontWeight:700,color:"#ffffff"}}>{CAT_EM[it.cat]||""} {it.nombre}{it.code&&<span style={{fontSize:9,color:"#00d4ff",marginLeft:6}}>#{it.code}</span>}</td>
                <td style={{color:"#ff4444",fontWeight:700}}>{it.unit==="kg"?fmtW(it.stkActual):`${it.stkActual} u`}</td>
                <td style={{color:"#ffffff",fontSize:11}}>{it.unit==="kg"?fmtW(it.min):`${it.min} u`}</td>
                <td style={{color:"#ffffff",fontSize:11}}>{it.unit==="kg"?fmtW(it.max):`${it.max} u`}</td>
                <td>
                  <div style={{display:"flex",gap:6,alignItems:"center"}}>
                    <input type="number" step={it.unit==="kg"?".5":"1"} min="0" value={it.cantidad}
                      onChange={(e)=>setItemsAuto(prev=>prev.map((x,xi)=>xi===i?{...x,cantidad:parseFloat(e.target.value)||0}:x))}
                      style={{width:80,fontSize:12,background:"#060f1a",border:"1px solid #00882255",color:"#00cc55",padding:"4px 8px",borderRadius:5,fontFamily:"inherit",outline:"none",fontWeight:700,textAlign:"center"}}/>
                    <span style={{fontSize:10,color:"#ffffff"}}>{it.unit==="kg"?"kg":"u"}</span>
                  </div>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </Card>
        <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
          <Btn v="gh" onClick={()=>setPedidoAuto(false)}>Cancelar</Btn>
          <Btn v="g" sx={{padding:"8px 20px",fontSize:12}} onClick={confirmarPedidoAuto}>
            <Ic n="ok" s={14}/>Cargar en orden de traslado ({itemsAuto.filter(i=>i.incluir).length} productos)
          </Btn>
        </div>
      </div></Modal>}
    </div>
  );
}

// ─── ESTADÍSTICAS DE VENTA ─────────────────────────────────────────────────

function Estadisticas({prods,sales,localeNames,stock}) {
  const[prodSel,setProdSel]=useState("");
  const[q,setQ]=useState("");
  const[localSel,setLocalSel]=useState("todos");
  const[tab,setTab]=useState("estadistica");
  const[rotLocal,setRotLocal]=useState("");
  const[rotMeses,setRotMeses]=useState(3);
  const[rankLocal,setRankLocal]=useState("");
  const[rankPeriodo,setRankPeriodo]=useState(3);
  const[rankTop,setRankTop]=useState(20);

  const fmtMonth=(ym)=>{const[y,m]=ym.split("-");const n=["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];return`${n[parseInt(m)-1]} ${y}`;};

  // Locales sin depósito
  const localesSinDepo=localeNames.filter(l=>!l.toUpperCase().includes("DEPOSIT"));

  // Ventas filtradas sin depósito
  const salesSinDepo=sales.filter(s=>!s.localName?.toUpperCase().includes("DEPOSIT"));

  const prod=prods.find(p=>p.id===parseInt(prodSel));

  // Ventas de este producto
  const ventasProd=prodSel?salesSinDepo.filter(s=>
    s.items&&s.items.some(it=>it.pid===parseInt(prodSel))
  ):[];

  // Por mes — cantidad y monto
  const byMes={};
  ventasProd.forEach(s=>{
    const ym=s.date?.slice(0,7)||"";
    if(!ym) return;
    const item=s.items.find(it=>it.pid===parseInt(prodSel));
    if(!item) return;
    const loc=s.localName||"";
    if(localSel!=="todos"&&loc!==localSel) return;
    if(!byMes[ym]) byMes[ym]={count:0,qty:0,monto:0,porLocal:{}};
    byMes[ym].count++;
    byMes[ym].qty+=(item.qty||1);
    byMes[ym].monto+=item.sub||0;
    if(!byMes[ym].porLocal[loc]) byMes[ym].porLocal[loc]={count:0,qty:0};
    byMes[ym].porLocal[loc].count++;
    byMes[ym].porLocal[loc].qty+=(item.qty||1);
  });

  const meses=Object.keys(byMes).sort((a,b)=>b.localeCompare(a));
  const promQty=meses.length>0?meses.reduce((a,m)=>a+byMes[m].qty,0)/meses.length:0;
  const promMonto=meses.length>0?meses.reduce((a,m)=>a+byMes[m].monto,0)/meses.length:0;
  const maxQty=meses.length>0?Math.max(...meses.map(m=>byMes[m].qty)):1;

  const filtProds=prods.filter(p=>p.name.toLowerCase().includes(q.toLowerCase())||(p.code&&p.code.toLowerCase().includes(q.toLowerCase())));

  const CAT_EM={"Perro":"🐶","Gato":"🐱","Accesorios":"🛍️","Granja":"🌾","Golosinas":"🍬"};

  // ── Sin Rotación ──────────────────────────────────────────────────────────
  const localesSinDepoRot=localeNames.filter(l=>!l.toUpperCase().includes("DEPOSIT"));
  const sinRotacion=(()=>{
    if(!rotLocal) return[];
    const hoy=new Date();
    const corte=new Date(hoy);
    corte.setMonth(corte.getMonth()-rotMeses);
    const corteStr=corte.toISOString().slice(0,10);
    // Productos con stock > 0 en ese local
    const conStock=(stock||[]).filter(s=>s.local_name===rotLocal&&(s.stk||0)>0);
    // Ids que sí tuvieron ventas en el período
    const vendidos=new Set();
    (sales||[]).forEach(s=>{
      if(s.localName!==rotLocal) return;
      if(!s.date||s.date<corteStr) return;
      (s.items||[]).forEach(it=>{vendidos.add(it.pid);});
    });
    return conStock
      .map(s=>{
        const p=prods.find(pr=>pr.id===s.product_id);
        if(!p) return null;
        if(vendidos.has(s.product_id)) return null;
        return{id:s.product_id,name:p.name,cat:p.cat,unit:p.unit,stk:s.stk,code:p.code||""};
      })
      .filter(Boolean)
      .sort((a,b)=>a.name.localeCompare(b.name));
  })();
  const CAT_EM2={"Perro":"🐶","Gato":"🐱","Accesorios":"🛍️","Granja":"🌾","Golosinas":"🍬"};

  return(
    <div className="fade">
      <div style={{marginBottom:16}}>
        <h1 style={{fontSize:18,fontWeight:800,margin:0}}>Estadísticas de Venta</h1>
        <p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>CONSUMO MENSUAL POR PRODUCTO · SIN DEPÓSITO</p>
      </div>

      {/* Tab switcher */}
      <div style={{display:"flex",gap:8,marginBottom:16}}>
        {[["estadistica","📊 Por Producto"],["sinrotacion","⚠️ Sin Rotación"],["ranking","🏆 Ranking por Local"]].map(([k,lbl])=>(
          <button key={k} onClick={()=>setTab(k)} style={{padding:"7px 18px",borderRadius:8,border:"none",cursor:"pointer",fontSize:12,fontWeight:700,background:tab===k?"#00cc55":"#192a38",color:tab===k?"#000":"#ffffff"}}>
            {lbl}
          </button>
        ))}
      </div>

      {tab==="estadistica"&&<>
      <Card sx={{padding:18,marginBottom:14}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr auto",gap:12,alignItems:"end"}}>
          <div>
            <Lbl t="Buscar producto"/>
            <Inp placeholder="Nombre o código..." value={q} onChange={(e)=>setQ(e.target.value)}/>
          </div>
          <div>
            <Lbl t="Producto"/>
            <Sel value={prodSel} onChange={(e)=>setProdSel(e.target.value)}>
              <option value="">— Seleccioná un producto —</option>
              {filtProds.map(p=><option key={p.id} value={p.id}>{CAT_EM[p.cat]||""} {p.name}{p.code?` #${p.code}`:""}</option>)}
            </Sel>
          </div>
          <div>
            <Lbl t="Local"/>
            <Sel value={localSel} onChange={(e)=>setLocalSel(e.target.value)}>
              <option value="todos">Todos los locales</option>
              {localesSinDepo.map(l=><option key={l}>{l}</option>)}
            </Sel>
          </div>
        </div>
      </Card>

      {!prodSel&&<div style={{textAlign:"center",padding:40,color:"#ffffff",fontSize:13}}>Seleccioná un producto para ver sus estadísticas</div>}

      {prod&&prodSel&&<>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:14}}>
          <Stat label="Meses con ventas" value={meses.length} sub="registros" color="#00d4ff" icon="hist"/>
          <Stat label="Promedio mensual" value={prod.unit==="kg"?`${promQty.toFixed(1)} kg`:`${Math.round(promQty)} u`} sub="cantidad" color="#00cc55" icon="trend"/>
          <Stat label="Ingreso promedio" value={fmtM(promMonto)} sub="por mes" color="#ff9900" icon="cash"/>
          <Stat label="Total vendido" value={prod.unit==="kg"?`${meses.reduce((a,m)=>a+byMes[m].qty,0).toFixed(1)} kg`:`${meses.reduce((a,m)=>a+byMes[m].qty,0)} u`} sub="histórico" color="#cc44ff" icon="star"/>
        </div>

        <Card sx={{overflow:"hidden"}}>
          <div style={{padding:"11px 16px",borderBottom:"1px solid #192a38"}}>
            <span style={{fontSize:8,fontWeight:700,letterSpacing:2.5,color:"#ffffff",textTransform:"uppercase"}}>{CAT_EM[prod.cat]||""} {prod.name} · {localSel==="todos"?"Todos los locales":localSel}</span>
          </div>
          {meses.length===0&&<div style={{padding:24,textAlign:"center",color:"#ffffff",fontSize:12}}>Sin ventas registradas para este producto{localSel!=="todos"?` en ${localSel}`:""}</div>}
          {meses.map(ym=>{
            const d=byMes[ym];
            const barW=maxQty>0?(d.qty/maxQty*100):0;
            return(
              <div key={ym} style={{padding:"12px 16px",borderBottom:"1px solid #192a3814"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                  <span style={{fontSize:13,fontWeight:800,color:"#ffffff",minWidth:80}}>{fmtMonth(ym)}</span>
                  <div style={{display:"flex",gap:20,alignItems:"center"}}>
                    <div style={{textAlign:"center"}}><div style={{fontSize:9,color:"#ffffff"}}>CANTIDAD</div><div style={{fontSize:14,fontWeight:800,color:"#00cc55"}}>{prod.unit==="kg"?`${d.qty.toFixed(1)} kg`:`${d.qty} u`}</div></div>
                    <div style={{textAlign:"center"}}><div style={{fontSize:9,color:"#ffffff"}}>VENTAS</div><div style={{fontSize:14,fontWeight:800,color:"#00d4ff"}}>{d.count}</div></div>
                    <div style={{textAlign:"center"}}><div style={{fontSize:9,color:"#ffffff"}}>INGRESO</div><div style={{fontSize:14,fontWeight:800,color:"#ff9900"}}>{fmtM(d.monto)}</div></div>
                  </div>
                </div>
                <div style={{height:6,background:"#192a38",borderRadius:3,overflow:"hidden",marginBottom:localSel==="todos"?5:0}}>
                  <div style={{height:"100%",background:"#00cc55",width:`${barW}%`,borderRadius:3,transition:"width .4s"}}/>
                </div>
                {localSel==="todos"&&<div style={{paddingLeft:4}}>
                  {localesSinDepo.map((l,li)=>{
                    const ld=d.porLocal?.[l];
                    if(!ld||ld.qty===0) return null;
                    const lColors=["#00cc55","#3388ff","#cc44ff","#ff9900","#00d4ff","#ff4444"];
                    const lBarW=maxQty>0?(ld.qty/maxQty*100):0;
                    return(
                      <div key={l} style={{display:"flex",alignItems:"center",gap:8,marginTop:3}}>
                        <span style={{fontSize:9,color:lColors[li%6],minWidth:80}}>📍 {l}</span>
                        <div style={{flex:1,height:3,background:"#192a38",borderRadius:2,overflow:"hidden"}}>
                          <div style={{height:"100%",background:lColors[li%6],width:`${lBarW}%`,borderRadius:2,opacity:.7}}/>
                        </div>
                        <span style={{fontSize:10,color:lColors[li%6],fontWeight:700,minWidth:60,textAlign:"right"}}>{prod.unit==="kg"?`${ld.qty.toFixed(1)} kg`:`${ld.qty} u`}</span>
                        <span style={{fontSize:9,color:"#ffffff",minWidth:30}}>{ld.count}v</span>
                      </div>
                    );
                  })}
                </div>}
              </div>
            );
          })}
        </Card>
      </>}
      </>}

      {tab==="sinrotacion"&&<>
        <Card sx={{padding:18,marginBottom:14}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr auto",gap:12,alignItems:"end"}}>
            <div>
              <Lbl t="Local a analizar"/>
              <Sel value={rotLocal} onChange={(e)=>setRotLocal(e.target.value)}>
                <option value="">— Seleccioná un local —</option>
                {localesSinDepoRot.map(l=><option key={l}>{l}</option>)}
              </Sel>
            </div>
            <div>
              <Lbl t="Período sin ventas"/>
              <Sel value={rotMeses} onChange={(e)=>setRotMeses(Number(e.target.value))}>
                <option value={3}>Últimos 3 meses</option>
                <option value={6}>Últimos 6 meses</option>
                <option value={12}>Últimos 12 meses</option>
              </Sel>
            </div>
          </div>
        </Card>

        {!rotLocal&&<div style={{textAlign:"center",padding:40,color:"#ffffff",fontSize:13}}>Seleccioná un local para ver los productos sin rotación</div>}

        {rotLocal&&<>
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
            <div style={{background:"#1a0505",border:"1px solid #ff444433",borderRadius:8,padding:"8px 16px",display:"flex",gap:12,alignItems:"center"}}>
              <span style={{fontSize:22,fontWeight:900,color:"#ff4444"}}>{sinRotacion.length}</span>
              <span style={{fontSize:11,color:"#ffffff"}}>productos con stock sin venta en los últimos <strong style={{color:"#ffffff"}}>{rotMeses} meses</strong> en <strong style={{color:"#ffffff"}}>{rotLocal}</strong></span>
            </div>
          </div>

          {sinRotacion.length===0&&<div style={{textAlign:"center",padding:32,color:"#00cc55",fontSize:13,fontWeight:700}}>✅ Todos los productos con stock tuvieron ventas en el período</div>}

          {sinRotacion.length>0&&<Card sx={{overflow:"hidden"}}>
            <div style={{padding:"10px 16px",borderBottom:"1px solid #192a38",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{fontSize:8,fontWeight:700,letterSpacing:2.5,color:"#ff4444",textTransform:"uppercase"}}>⚠️ Sin Rotación · {rotLocal} · Últimos {rotMeses} meses</span>
              <span style={{fontSize:9,color:"#ffffff"}}>{sinRotacion.length} productos</span>
            </div>
            {sinRotacion.map((p,i)=>(
              <div key={p.id} style={{display:"grid",gridTemplateColumns:"32px 1fr auto auto",gap:10,alignItems:"center",padding:"10px 16px",borderBottom:"1px solid #192a3814",background:i%2===0?"transparent":"#192a3808"}}>
                <span style={{fontSize:18,textAlign:"center"}}>{CAT_EM2[p.cat]||"📦"}</span>
                <div>
                  <div style={{fontSize:12,fontWeight:700,color:"#ffffff"}}>{p.name}</div>
                  {p.code&&<div style={{fontSize:9,color:"#ffffff"}}>#{p.code}</div>}
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontSize:9,color:"#ffffff",marginBottom:2}}>STOCK</div>
                  <div style={{fontSize:14,fontWeight:900,color:"#ff9900"}}>{p.unit==="kg"?`${(p.stk||0).toFixed(1)} kg`:`${p.stk||0} u`}</div>
                </div>
                <div style={{textAlign:"center",background:"#1a0505",border:"1px solid #ff444433",borderRadius:6,padding:"4px 8px"}}>
                  <div style={{fontSize:8,color:"#ff4444",fontWeight:700}}>SIN VENTAS</div>
                  <div style={{fontSize:8,color:"#ffffff"}}>{rotMeses}m</div>
                </div>
              </div>
            ))}
          </Card>}
        </>}
      </>}

      {tab==="ranking"&&(()=>{
        // Calcular ranking
        const hoy=new Date();
        const corteR=new Date(hoy);
        corteR.setMonth(corteR.getMonth()-rankPeriodo);
        const corteRStr=corteR.toISOString().slice(0,10);
        const acum={};
        (sales||[]).forEach(s=>{
          if(rankLocal&&s.localName!==rankLocal) return;
          if(!s.date||s.date<corteRStr) return;
          (s.items||[]).forEach(it=>{
            if(!acum[it.pid]) acum[it.pid]={pid:it.pid,qty:0,monto:0,txn:0};
            acum[it.pid].qty+=(it.qty||1);
            acum[it.pid].monto+=(it.sub||0);
            acum[it.pid].txn++;
          });
        });
        const ranking=Object.values(acum)
          .map(r=>{const p=prods.find(pr=>pr.id===r.pid);return p?{...r,name:p.name,cat:p.cat,unit:p.unit,code:p.code||""}:null;})
          .filter(Boolean)
          .sort((a,b)=>b.qty-a.qty)
          .slice(0,rankTop);
        const maxQtyR=ranking.length>0?ranking[0].qty:1;
        const totalQtyR=ranking.reduce((a,r)=>a+r.qty,0);
        const totalMontoR=ranking.reduce((a,r)=>a+r.monto,0);
        const CAT_EM3={"Perro":"🐶","Gato":"🐱","Accesorios":"🛍️","Granja":"🌾","Golosinas":"🍬"};
        const RANK_COLORS=["#ffd700","#c0c0c0","#cd7f32","#00cc55","#00d4ff","#cc44ff","#ff9900","#3388ff","#ff4444","#ffffff"];
        return(<>
          <Card sx={{padding:18,marginBottom:14}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr auto auto",gap:12,alignItems:"end"}}>
              <div>
                <Lbl t="Local"/>
                <Sel value={rankLocal} onChange={(e)=>setRankLocal(e.target.value)}>
                  <option value="">Todos los locales</option>
                  {localesSinDepo.map(l=><option key={l}>{l}</option>)}
                </Sel>
              </div>
              <div>
                <Lbl t="Período"/>
                <Sel value={rankPeriodo} onChange={(e)=>setRankPeriodo(Number(e.target.value))}>
                  <option value={1}>Último mes</option>
                  <option value={3}>Últimos 3 meses</option>
                  <option value={6}>Últimos 6 meses</option>
                  <option value={12}>Último año</option>
                </Sel>
              </div>
              <div>
                <Lbl t="Top"/>
                <Sel value={rankTop} onChange={(e)=>setRankTop(Number(e.target.value))}>
                  <option value={10}>Top 10</option>
                  <option value={20}>Top 20</option>
                  <option value={50}>Top 50</option>
                </Sel>
              </div>
            </div>
          </Card>

          {ranking.length===0&&<div style={{textAlign:"center",padding:40,color:"#ffffff",fontSize:13}}>Sin datos de ventas para el período seleccionado</div>}

          {ranking.length>0&&<>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:14}}>
              <Stat label="Productos rankeados" value={ranking.length} sub="referencias" color="#ffd700" icon="star"/>
              <Stat label="Unidades totales" value={ranking[0]?.unit==="kg"?`${totalQtyR.toFixed(1)} kg`:`${totalQtyR} u`} sub="período" color="#00cc55" icon="trend"/>
              <Stat label="Facturación total" value={fmtM(totalMontoR)} sub="período" color="#ff9900" icon="cash"/>
            </div>

            <Card sx={{overflow:"hidden"}}>
              <div style={{padding:"10px 16px",borderBottom:"1px solid #192a38",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontSize:8,fontWeight:700,letterSpacing:2.5,color:"#ffd700",textTransform:"uppercase"}}>🏆 Ranking · {rankLocal||"Todos los locales"} · Últimos {rankPeriodo} {rankPeriodo===1?"mes":"meses"}</span>
                <span style={{fontSize:9,color:"#ffffff"}}>{ranking.length} productos</span>
              </div>
              {ranking.map((r,i)=>{
                const barW=maxQtyR>0?(r.qty/maxQtyR*100):0;
                const pctQty=totalQtyR>0?((r.qty/totalQtyR)*100).toFixed(1):0;
                const color=RANK_COLORS[Math.min(i,9)];
                const medal=i===0?"🥇":i===1?"🥈":i===2?"🥉":`${i+1}`;
                return(
                  <div key={r.pid} style={{padding:"10px 16px",borderBottom:"1px solid #192a3814"}}>
                    <div style={{display:"grid",gridTemplateColumns:"36px 1fr auto auto auto",gap:10,alignItems:"center",marginBottom:5}}>
                      <div style={{fontSize:i<3?20:13,fontWeight:900,color,textAlign:"center",minWidth:36}}>{medal}</div>
                      <div>
                        <div style={{fontSize:12,fontWeight:800,color:"#ffffff"}}>{CAT_EM3[r.cat]||"📦"} {r.name}</div>
                        {r.code&&<div style={{fontSize:9,color:"#ffffff"}}>#{r.code}</div>}
                      </div>
                      <div style={{textAlign:"right"}}>
                        <div style={{fontSize:9,color:"#ffffff"}}>CANTIDAD</div>
                        <div style={{fontSize:13,fontWeight:900,color:"#00cc55"}}>{r.unit==="kg"?`${r.qty.toFixed(1)} kg`:`${r.qty} u`}</div>
                        <div style={{fontSize:9,color:"#ffffff"}}>{pctQty}% del total</div>
                      </div>
                      <div style={{textAlign:"right"}}>
                        <div style={{fontSize:9,color:"#ffffff"}}>FACTURADO</div>
                        <div style={{fontSize:13,fontWeight:900,color:"#ff9900"}}>{fmtM(r.monto)}</div>
                      </div>
                      <div style={{textAlign:"right"}}>
                        <div style={{fontSize:9,color:"#ffffff"}}>TRANSACC.</div>
                        <div style={{fontSize:13,fontWeight:700,color:"#00d4ff"}}>{r.txn}</div>
                      </div>
                    </div>
                    <div style={{height:4,background:"#192a38",borderRadius:2,overflow:"hidden"}}>
                      <div style={{height:"100%",background:color,width:`${barW}%`,borderRadius:2,opacity:0.8,transition:"width .4s"}}/>
                    </div>
                  </div>
                );
              })}
            </Card>
          </>}
        </>);
      })()}
    </div>
  );
}

// ─── RENTABILIDAD ──────────────────────────────────────────────────────────

function IvaManualTab() {
  const HOY_ANIO=new Date().getFullYear();
  const mesesN=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
  const[anioSel,setAnioSel]=useState(String(HOY_ANIO));
  const[aniosDisp,setAniosDisp]=useState([String(HOY_ANIO)]);
  const[rows,setRows]=useState(()=>mesesN.map((m,i)=>({mes:m,idx:i+1,cfT:"",dfT:"",cfP:"",dfP:""})));
  const[loading,setLoading]=useState(false);
  const[saving,setSaving]=useState(false);
  const[confirmDel,setConfirmDel]=useState(false);

  // Carga años disponibles + datos del año seleccionado
  const loadAnio=async(a)=>{
    setLoading(true);
    const{data}=await sb.from("gp_iva_manual").select("mes_num,empresa,cf,df").eq("anio",a);
    const base=mesesN.map((m,i)=>({mes:m,idx:i+1,cfT:"",dfT:"",cfP:"",dfP:""}));
    (data||[]).forEach(row=>{
      const r=base[row.mes_num-1];if(!r) return;
      if(row.empresa==="torres"){r.cfT=row.cf!=null?String(row.cf):"";r.dfT=row.df!=null?String(row.df):"";}
      else{r.cfP=row.cf!=null?String(row.cf):"";r.dfP=row.df!=null?String(row.df):"";}
    });
    setRows(base);setLoading(false);
  };

  const loadAniosDisp=async()=>{
    const{data}=await sb.from("gp_iva_manual").select("anio");
    const set=new Set((data||[]).map(r=>r.anio));
    set.add(String(HOY_ANIO));
    setAniosDisp([...set].sort());
  };

  useEffect(()=>{loadAniosDisp();},[]);
  useEffect(()=>{loadAnio(anioSel);},[anioSel]);

  const parseN=(v)=>{const n=parseFloat(String(v).replace(/\./g,"").replace(",",".")); return isNaN(n)?0:n;};
  const[dirty,setDirty]=useState(false);
  const[saveOk,setSaveOk]=useState(false);
  const[saveErr,setSaveErr]=useState("");

  const setField=(i,field,val)=>{setRows(prev=>prev.map((r,ri)=>ri===i?{...r,[field]:val}:r));setDirty(true);setSaveOk(false);setSaveErr("");};

  // Guarda todos los meses del año de una vez
  const guardarTodo=async(currentRows)=>{
    setSaving(true);setSaveOk(false);setSaveErr("");
    const payload=[];
    currentRows.forEach(r=>{
      ["torres","pena"].forEach(emp=>{
        const cf=emp==="torres"?parseN(r.cfT):parseN(r.cfP);
        const df=emp==="torres"?parseN(r.dfT):parseN(r.dfP);
        payload.push({
          id:`${anioSel}-${String(r.idx).padStart(2,"0")}-${emp}`,
          anio:anioSel,mes_num:r.idx,empresa:emp,cf,df,
          updated_at:new Date().toISOString()
        });
      });
    });
    const{error}=await sb.from("gp_iva_manual").upsert(payload,{onConflict:"id"});
    setSaving(false);
    if(error){
      setSaveErr(`Error: ${error.message||error.code||"desconocido"} — ¿Existe la tabla gp_iva_manual?`);
    } else {
      setDirty(false);setSaveOk(true);
      setTimeout(()=>setSaveOk(false),4000);
      await loadAniosDisp();
    }
  };

  const eliminarAnio=async()=>{
    setSaving(true);
    await sb.from("gp_iva_manual").delete().eq("anio",anioSel);
    setConfirmDel(false);setSaving(false);
    const nuevo=aniosDisp.filter(a=>a!==anioSel);
    const siguiente=nuevo.length>0?nuevo[nuevo.length-1]:String(HOY_ANIO);
    setAniosDisp(nuevo.length>0?nuevo:[String(HOY_ANIO)]);
    setAnioSel(siguiente);
  };

  let acNetoT=0,acNetoP=0;
  const rowsCalc=rows.map(r=>{
    const cfT=parseN(r.cfT),dfT=parseN(r.dfT),cfP=parseN(r.cfP),dfP=parseN(r.dfP);
    const netoT=cfT-dfT,netoP=cfP-dfP;
    acNetoT+=netoT;acNetoP+=netoP;
    const hasT=r.cfT!==""||r.dfT!=="";
    const hasP=r.cfP!==""||r.dfP!=="";
    return{...r,cfT,dfT,cfP,dfP,netoT,netoP,acNetoT,acNetoP,hasT,hasP};
  });
  const totCfT=rowsCalc.reduce((a,r)=>a+r.cfT,0);
  const totDfT=rowsCalc.reduce((a,r)=>a+r.dfT,0);
  const totCfP=rowsCalc.reduce((a,r)=>a+r.cfP,0);
  const totDfP=rowsCalc.reduce((a,r)=>a+r.dfP,0);
  const totNetoT=totCfT-totDfT,totNetoP=totCfP-totDfP;
  const colT="#cc44ff",colP="#3388ff";
  const inp=(val,onChg,col)=>(
    <input type="text" value={val} onChange={onChg} placeholder="0"
      style={{width:"100%",background:"#0a1a2e",border:"1px solid #192a38",borderRadius:5,color:col,padding:"4px 6px",fontSize:11,fontFamily:"inherit",textAlign:"right"}}/>
  );
  return(<div>
    <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",marginBottom:14}}>
      <span style={{fontSize:13,fontWeight:800,color:"#00d4ff"}}>📋 IVA Manual</span>
      {aniosDisp.map(a=>(
        <button key={a} onClick={()=>setAnioSel(a)} style={{padding:"4px 13px",borderRadius:6,border:`1px solid ${anioSel===a?"#00d4ff":"#192a38"}`,background:anioSel===a?"#021520":"transparent",color:anioSel===a?"#00d4ff":"#ffffff",cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:anioSel===a?800:400}}>{a}</button>
      ))}
      <button onClick={()=>guardarTodo(rows)} disabled={saving||loading} style={{padding:"6px 18px",borderRadius:7,border:`2px solid ${dirty?"#00cc55":"#192a38"}`,background:dirty?"#00cc5522":"transparent",color:dirty?"#00cc55":"#aaaaaa",cursor:"pointer",fontFamily:"inherit",fontSize:12,fontWeight:800}}>
        {saving?"💾 Guardando...":saveOk?"✅ Guardado":"💾 Guardar"}
      </button>
      {saveErr&&<span style={{fontSize:10,color:"#ff4444",maxWidth:400}}>{saveErr}</span>}
      {loading&&<span style={{fontSize:10,color:"#ffffff",opacity:0.6}}>Cargando...</span>}
      <div style={{marginLeft:"auto",display:"flex",gap:8,alignItems:"center"}}>
        {confirmDel
          ?<><span style={{fontSize:11,color:"#ff4444"}}>¿Eliminar todos los datos de {anioSel}?</span>
            <button onClick={eliminarAnio} style={{padding:"4px 12px",borderRadius:6,border:"1px solid #ff4444",background:"#ff4444",color:"#fff",cursor:"pointer",fontSize:11,fontFamily:"inherit"}}>Confirmar</button>
            <button onClick={()=>setConfirmDel(false)} style={{padding:"4px 12px",borderRadius:6,border:"1px solid #192a38",background:"transparent",color:"#ffffff",cursor:"pointer",fontSize:11,fontFamily:"inherit"}}>Cancelar</button>
          </>
          :<button onClick={()=>setConfirmDel(true)} style={{padding:"4px 12px",borderRadius:6,border:"1px solid #ff444444",background:"transparent",color:"#ff6666",cursor:"pointer",fontSize:10,fontFamily:"inherit"}}>🗑 Eliminar {anioSel}</button>
        }
      </div>
    </div>
    <Card sx={{overflow:"hidden"}}>
      <div style={{padding:"8px 14px",borderBottom:"1px solid #192a38",display:"flex",gap:24}}>
        <span style={{fontSize:9,fontWeight:800,color:colT,letterSpacing:1}}>🏢 TORRES — CAMET · STORNI · ESTRADA</span>
        <span style={{fontSize:9,fontWeight:800,color:colP,letterSpacing:1}}>🏢 PEÑA LOZA — CATALUÑA · TEJEDOR · FERIA 180 · PEDRAZA</span>
        <span style={{fontSize:9,color:"#ffffff",marginLeft:"auto",opacity:0.5}}>Presioná 💾 Guardar para persistir los datos</span>
      </div>
      <div style={{overflowX:"auto"}}>
      <table style={{minWidth:900}}>
        <thead>
          <tr>
            <th rowSpan={2} style={{width:95}}>Mes</th>
            <th colSpan={3} style={{color:colT,borderBottom:"1px solid #192a38"}}>TORRES</th>
            <th colSpan={3} style={{color:colP,borderBottom:"1px solid #192a38"}}>PEÑA LOZA</th>
          </tr>
          <tr>
            <th style={{color:"#00cc55",fontSize:10}}>CF</th>
            <th style={{color:"#ff6666",fontSize:10}}>DF</th>
            <th style={{color:colT,fontSize:10}}>Neto / Acum.</th>
            <th style={{color:"#00cc55",fontSize:10}}>CF</th>
            <th style={{color:"#ff6666",fontSize:10}}>DF</th>
            <th style={{color:colP,fontSize:10}}>Neto / Acum.</th>
          </tr>
        </thead>
        <tbody>
          {rowsCalc.map((r,i)=>(
            <tr key={i}>
              <td style={{fontWeight:700,color:"#ffffff",fontSize:11}}>{r.mes}</td>
              <td>{inp(r.cfT,e=>setField(i,"cfT",e.target.value),"#00cc55")}</td>
              <td>{inp(r.dfT,e=>setField(i,"dfT",e.target.value),"#ff6666")}</td>
              <td style={{minWidth:110}}>
                <div style={{fontWeight:700,color:r.netoT>=0?colT:"#ff4444",fontSize:11,textAlign:"right"}}>{r.hasT?(r.netoT>=0?"+":"")+fmtM(Math.abs(r.netoT)):"—"}</div>
                <div style={{color:r.acNetoT>=0?colT:"#ff4444",fontSize:9,textAlign:"right",opacity:0.8}}>{r.hasT?"▸ "+(r.acNetoT>=0?"+":"")+fmtM(Math.abs(r.acNetoT)):""}</div>
              </td>
              <td>{inp(r.cfP,e=>setField(i,"cfP",e.target.value),"#00cc55")}</td>
              <td>{inp(r.dfP,e=>setField(i,"dfP",e.target.value),"#ff6666")}</td>
              <td style={{minWidth:110}}>
                <div style={{fontWeight:700,color:r.netoP>=0?colP:"#ff4444",fontSize:11,textAlign:"right"}}>{r.hasP?(r.netoP>=0?"+":"")+fmtM(Math.abs(r.netoP)):"—"}</div>
                <div style={{color:r.acNetoP>=0?colP:"#ff4444",fontSize:9,textAlign:"right",opacity:0.8}}>{r.hasP?"▸ "+(r.acNetoP>=0?"+":"")+fmtM(Math.abs(r.acNetoP)):""}</div>
              </td>
            </tr>
          ))}
          <tr style={{background:"#040c18",borderTop:"2px solid #192a38"}}>
            <td style={{fontWeight:900,color:"#ffffff",fontSize:11}}>TOTAL {anioSel}</td>
            <td style={{fontWeight:800,color:"#00cc55",textAlign:"right",fontSize:11}}>{fmtM(totCfT)}</td>
            <td style={{fontWeight:800,color:"#ff6666",textAlign:"right",fontSize:11}}>{fmtM(totDfT)}</td>
            <td style={{fontWeight:900,color:totNetoT>=0?colT:"#ff4444",textAlign:"right",fontSize:12}}>{totNetoT>=0?"+":""}{fmtM(Math.abs(totNetoT))}</td>
            <td style={{fontWeight:800,color:"#00cc55",textAlign:"right",fontSize:11}}>{fmtM(totCfP)}</td>
            <td style={{fontWeight:800,color:"#ff6666",textAlign:"right",fontSize:11}}>{fmtM(totDfP)}</td>
            <td style={{fontWeight:900,color:totNetoP>=0?colP:"#ff4444",textAlign:"right",fontSize:12}}>{totNetoP>=0?"+":""}{fmtM(Math.abs(totNetoP))}</td>
          </tr>
        </tbody>
      </table>
      </div>
    </Card>
    <div style={{marginTop:12,padding:"10px 14px",background:"#040c18",borderRadius:8,fontSize:10,color:"#ffffff",opacity:0.6}}>
      💡 CF = compras en blanco ÷ 1.21 × 0.21 · DF = ventas digitales ÷ 1.21 × 0.21 · Neto = CF − DF · Los datos se guardan en la base y son visibles para todos los administradores.
    </div>
  </div>);
}

function IvaAnualTab({ivaAnualData,loadingAnual,anioSel,setAnioSel,empresa}) {
  // empresa: "torres" | "pena"
  const isTorres=empresa==="torres";
  const col=isTorres?"#cc44ff":"#3388ff";
  const label=isTorres?"🏢 TORRES":"🏢 PEÑA LOZA";
  const fmtM2=(ym)=>{const[y,m]=ym.split("-");const n=["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];return`${n[parseInt(m)-1]} ${y}`;};
  let acCf=0,acDf=0;
  const rows=ivaAnualData.map(d=>{
    const cf=isTorres?d.cfTorres:d.cfPena;
    const df=isTorres?d.dfTorres:d.dfPena;
    acCf+=cf;acDf+=df;
    const neto=cf-df;const acNeto=acCf-acDf;
    return{...d,cf,df,neto,acCf,acDf,acNeto};
  });
  const totalCf=acCf,totalDf=acDf,totalNeto=totalCf-totalDf;
  return(<div>
    <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:14}}>
      <span style={{fontSize:12,color:"#ffffff"}}>Año:</span>
      {["2024","2025","2026","2027"].map(a=>(
        <button key={a} onClick={()=>setAnioSel(a)} style={{padding:"5px 14px",borderRadius:6,border:`1px solid ${anioSel===a?"#00d4ff":"#192a38"}`,background:anioSel===a?"#021520":"transparent",color:anioSel===a?"#00d4ff":"#ffffff",cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:anioSel===a?800:400}}>{a}</button>
      ))}
      {loadingAnual&&<span style={{fontSize:11,color:"#ffffff"}}>Cargando...</span>}
    </div>
    <Card sx={{padding:16,background:"#040c18",border:`1px solid ${col}33`,marginBottom:14}}>
      <div style={{fontSize:11,fontWeight:800,color:col,marginBottom:10}}>{label} · Acumulado {anioSel}</div>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{fontSize:11,color:"#ffffff"}}>CF Total</span><span style={{fontWeight:700,color:col}}>{fmtM(totalCf)}</span></div>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{fontSize:11,color:"#ffffff"}}>DF Total</span><span style={{fontWeight:700,color:"#ff6666"}}>{fmtM(totalDf)}</span></div>
      <div style={{display:"flex",justifyContent:"space-between",paddingTop:8,borderTop:"1px solid #192a38"}}><span style={{fontSize:12,fontWeight:800,color:"#ffffff"}}>Posición</span><span style={{fontSize:14,fontWeight:900,color:totalNeto>=0?col:"#ff4444"}}>{totalNeto>=0?"▲ Saldo a favor":"▼ A pagar"} {fmtM(Math.abs(totalNeto))}</span></div>
    </Card>
    <Card sx={{overflow:"hidden"}}>
      <div style={{padding:"10px 14px",borderBottom:"1px solid #192a38",display:"flex",gap:20}}>
        <span style={{fontSize:9,fontWeight:700,color:col,letterSpacing:1}}>{label}</span>
        <span style={{fontSize:9,color:"#ffffff",marginLeft:"auto"}}>CF = Crédito Fiscal · DF = Débito Fiscal</span>
      </div>
      <div style={{overflowX:"auto"}}>
      <table style={{minWidth:520}}>
        <thead><tr>
          <th>Mes</th>
          <th style={{color:col}}>CF</th>
          <th style={{color:"#ff6666"}}>DF</th>
          <th style={{color:col}}>Posición</th>
          <th style={{color:col}}>Acumulado</th>
        </tr></thead>
        <tbody>
          {rows.map((r,i)=>(
            <tr key={i}>
              <td style={{fontWeight:700,color:"#ffffff"}}>{fmtM2(r.ym)}</td>
              <td style={{color:col}}>{fmtM(r.cf)}</td>
              <td style={{color:"#ff6666"}}>{fmtM(r.df)}</td>
              <td style={{fontWeight:700,color:r.neto>=0?col:"#ff4444"}}>{r.neto>=0?"+":""}{fmtM(Math.abs(r.neto))}</td>
              <td style={{fontWeight:700,color:r.acNeto>=0?col:"#ff4444"}}>{r.acNeto>=0?"+":""}{fmtM(Math.abs(r.acNeto))}</td>
            </tr>
          ))}
          {rows.length===0&&!loadingAnual&&<tr><td colSpan={5} style={{textAlign:"center",padding:20,color:"#ffffff"}}>Sin datos para {anioSel}</td></tr>}
          {rows.length>0&&<tr style={{background:"#040c18",borderTop:"2px solid #192a38"}}>
            <td style={{fontWeight:900,color:"#ffffff"}}>TOTAL {anioSel}</td>
            <td style={{fontWeight:800,color:col}}>{fmtM(totalCf)}</td>
            <td style={{fontWeight:800,color:"#ff6666"}}>{fmtM(totalDf)}</td>
            <td style={{fontWeight:900,color:totalNeto>=0?col:"#ff4444"}}>{totalNeto>=0?"+":""}{fmtM(Math.abs(totalNeto))}</td>
            <td></td>
          </tr>}
        </tbody>
      </table>
      </div>
    </Card>
  </div>);
}

function Rentabilidad({prods,sales,stock,localeNames,stockMgt}) {
  const[mes,setMes]=useState(currentYmAR());
  const[factBlanco,setFactBlanco]=useState([]);
  const[loading,setLoading]=useState(false);
  const[umbralAlerta,setUmbralAlerta]=useState(15);
  const[activeTab,setActiveTab]=useState("global");
  const[ivaAnualData,setIvaAnualData]=useState([]);
  const[loadingAnual,setLoadingAnual]=useState(false);
  const[anioSel,setAnioSel]=useState(String(new Date().getFullYear()));
  // Gastos manuales — temporales por sesión
  const[gastosGlobal,setGastosGlobal]=useState([
    {desc:"Empleados",monto:""},
    {desc:"Alquileres",monto:""},
    {desc:"Servicios",monto:""},
    {desc:"Mantenimiento",monto:""},
    {desc:"Impuestos",monto:""},
    {desc:"Publicidad",monto:""},
    {desc:"Otros",monto:""},
  ]);
  const[gastosLocal,setGastosLocal]=useState({}); // {localName: [{desc,monto}]}

  const fmtMonth=(ym)=>{const[y,m]=ym.split("-");const n=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];return`${n[parseInt(m)-1]} ${y}`;};
  const pct=(n,d=1)=>`${Number(n).toFixed(d)}%`;
  const IMP_COM=9;

  useEffect(()=>{
    const load=async()=>{
      setLoading(true);
      const desde=`${mes}-01`;
      const hastaDate=new Date(parseInt(mes.split("-")[0]),parseInt(mes.split("-")[1]),0);
      const hasta=hastaDate.toISOString().split("T")[0];
      // Solo facturas en blanco del mes para IVA crédito fiscal
      const{data}=await sb.from("gp_prov_facturas").select("monto,es_blanco,razon_social").gte("fecha",desde).lte("fecha",hasta).eq("es_blanco",true);
      setFactBlanco(data||[]);
      setLoading(false);
    };
    load();
  },[mes]);

  const TORRES_LANUAL=["CAMET","STORNI","ESTRADA"];
  const isTorresLAnual=(loc)=>TORRES_LANUAL.includes((loc||"").toUpperCase());
  useEffect(()=>{
    if(activeTab!=="ivaanual-torres"&&activeTab!=="ivaanual-pena") return;
    const load=async()=>{
      setLoadingAnual(true);
      const desde=`${anioSel}-01-01`;
      const hasta=`${anioSel}-12-31`;
      const[facts]=await Promise.all([
        sb.from("gp_prov_facturas").select("fecha,monto,razon_social").gte("fecha",desde).lte("fecha",hasta).eq("es_blanco",true),
      ]);
      // Paginate ventas to get all records
      let allVentas=[];let fromV=0;const sizeV=1000;
      while(true){
        const{data:vd}=await sb.from("gp_sales").select("date,total,pay,local_name").gte("date",desde).lte("date",hasta).neq("pay","efectivo").range(fromV,fromV+sizeV-1);
        if(!vd||vd.length===0) break;
        allVentas=[...allVentas,...vd];
        if(vd.length<sizeV) break;
        fromV+=sizeV;
      }
      const meses={};
      const addMes=(ym)=>{if(!meses[ym]) meses[ym]={ym,cfTorres:0,cfPena:0,dfTorres:0,dfPena:0};};
      (facts.data||[]).forEach(f=>{
        const ym=f.fecha?.slice(0,7);if(!ym) return;addMes(ym);
        const cf=Number(f.monto)/1.21*0.21;
        if(!f.razon_social||f.razon_social==="Torres") meses[ym].cfTorres+=cf;
        else meses[ym].cfPena+=cf;
      });
      (allVentas||[]).forEach(v=>{
        const ym=v.date?.slice(0,7);if(!ym) return;addMes(ym);
        const df=Number(v.total)/1.21*0.21;
        if(isTorresLAnual(v.local_name)) meses[ym].dfTorres+=df;
        else meses[ym].dfPena+=df;
      });
      setIvaAnualData(Object.values(meses).sort((a,b)=>a.ym.localeCompare(b.ym)));
      setLoadingAnual(false);
    };
    load();
  },[anioSel,activeTab]);
  const localesVenta=localeNames.filter(l=>!l.toUpperCase().includes("DEPOSIT"));
  const ventasMes=sales.filter(s=>s.date?.slice(0,7)===mes&&!s.localName?.toUpperCase().includes("DEPOSIT"));
  const totalVentas=ventasMes.reduce((a,b)=>a+b.total,0);
  const ventasDig=ventasMes.filter(s=>s.pay!=="efectivo").reduce((a,b)=>a+b.total,0);
  const ventasEf=ventasMes.filter(s=>s.pay==="efectivo").reduce((a,b)=>a+b.total,0);

  // CMV
  const calcCMV=(ventasLocal)=>{
    let cmv=0;
    ventasLocal.forEach(s=>{
      (s.items||[]).forEach(it=>{
        const prod=prods.find(p=>p.id===it.pid);
        if(!prod||!prod.costo) return;
        if(prod.unit==="kg"){
          if(it.type==="bulto"){
            // qty = kg totales del bulto, bulkWeight = kg por bulto
            // cantidad de bultos = qty / bulkWeight
            const nBultos=prod.bulkWeight>0?it.qty/prod.bulkWeight:1;
            cmv+=nBultos*(prod.costo||0);
          } else {
            // granel: qty = kg vendidos, costo por kg = costo/bulkWeight
            const ck=prod.bulkWeight>0?(prod.costo/prod.bulkWeight):0;
            cmv+=it.qty*ck;
          }
        } else {
          // unidad: qty = unidades vendidas
          cmv+=it.qty*(prod.costo||0);
        }
      });
    });
    return cmv;
  };
  const cmvGlobal=calcCMV(ventasMes);
  const margenBruto=totalVentas-cmvGlobal;
  const margenBrutoPct=totalVentas>0?margenBruto/totalVentas*100:0;

  // IVA — igual que Reporte Prov: facturas en blanco del mes
  const TORRES_LOCALES=["CAMET","STORNI","ESTRADA"];
  const isPenaLoza=(loc)=>!TORRES_LOCALES.includes((loc||"").toUpperCase());
  const isTorres=(loc)=>TORRES_LOCALES.includes((loc||"").toUpperCase());

  const totalFactBlanco=factBlanco.reduce((a,b)=>a+Number(b.monto),0);
  const totalFactTorres=factBlanco.filter(f=>!f.razon_social||f.razon_social==="Torres").reduce((a,b)=>a+Number(b.monto),0);
  const totalFactPena=factBlanco.filter(f=>f.razon_social==="Peña Loza").reduce((a,b)=>a+Number(b.monto),0);
  const ivaCredito=totalFactBlanco/1.21*0.21;
  const ivaCreditoTorres=totalFactTorres/1.21*0.21;
  const ivaCreditoPena=totalFactPena/1.21*0.21;

  // Débito por razón social según locales
  const ventasDigTorres=ventasMes.filter(s=>s.pay!=="efectivo"&&isTorres(s.localName)).reduce((a,b)=>a+b.total,0);
  const ventasDigPena=ventasMes.filter(s=>s.pay!=="efectivo"&&isPenaLoza(s.localName)).reduce((a,b)=>a+b.total,0);
  const ivaDebitoTorres=ventasDigTorres/1.21*0.21;
  const ivaDebitoPena=ventasDigPena/1.21*0.21;
  const ivaDebito=ivaDebitoTorres+ivaDebitoPena;
  const ivaNeto=ivaCredito-ivaDebito;
  const ivaNetoTorres=ivaCreditoTorres-ivaDebitoTorres;
  const ivaNetoPena=ivaCreditoPena-ivaDebitoPena;

  // Gastos manuales global
  const totalGastosGlobal=gastosGlobal.reduce((a,b)=>a+(parseFloat(b.monto)||0),0);
  const resultadoNeto=margenBruto-totalGastosGlobal;
  const resultadoNetoPct=totalVentas>0?resultadoNeto/totalVentas*100:0;

  // Por local
  const getGastosLocal=(loc)=>(gastosLocal[loc]||[{desc:"Empleados",monto:""},{desc:"Alquileres",monto:""},{desc:"Servicios",monto:""},{desc:"Otros",monto:""}]);
  const setGastoLocalItem=(loc,idx,field,val)=>{
    setGastosLocal(prev=>{
      const cur=getGastosLocal(loc).map((g,i)=>i===idx?{...g,[field]:val}:g);
      return{...prev,[loc]:cur};
    });
  };

  // Alertas — tomar el MÍNIMO margen neto entre bulto y granel
  const IMP_COMISIONES=IMP_COM;
  const alertaProds=prods.filter(p=>{
    if(!p.costo||p.costo<=0) return false;
    const costoKg=p.bulkWeight>0?p.costo/p.bulkWeight:0;
    const mns=[];
    // Evaluar bulto si tiene precio de bulto Y es producto kg
    if(p.unit==="kg"&&p.bulkPrice>0) mns.push((p.bulkPrice-p.costo)/p.bulkPrice*100-IMP_COMISIONES);
    // Evaluar granel si tiene precio por kg Y es producto kg
    if(p.unit==="kg"&&p.pricePerKg>0&&costoKg>0) mns.push((p.pricePerKg-costoKg)/p.pricePerKg*100-IMP_COMISIONES);
    // Evaluar unidad si tiene precio unitario (cualquier tipo)
    if(p.unitPrice>0) mns.push((p.unitPrice-p.costo)/p.unitPrice*100-IMP_COMISIONES);
    if(mns.length===0) return false;
    return Math.min(...mns)<umbralAlerta;
  }).map(p=>{
    const costoKg=p.bulkWeight>0?p.costo/p.bulkWeight:0;
    const mnBulto=p.unit==="kg"&&p.bulkPrice>0?(p.bulkPrice-p.costo)/p.bulkPrice*100-IMP_COMISIONES:null;
    const mnKg=p.unit==="kg"&&p.pricePerKg>0&&costoKg>0?(p.pricePerKg-costoKg)/p.pricePerKg*100-IMP_COMISIONES:null;
    const mnUnit=p.unitPrice>0?(p.unitPrice-p.costo)/p.unitPrice*100-IMP_COMISIONES:null;
    return{...p,mnBulto,mnKg,mnUnit,costoKg};
  }).sort((a,b)=>{
    const ma=Math.min(...[a.mnBulto,a.mnKg,a.mnUnit].filter(x=>x!==null));
    const mb2=Math.min(...[b.mnBulto,b.mnKg,b.mnUnit].filter(x=>x!==null));
    return ma-mb2;
  });

  const Row=({label,value,sub=null,color="#ffffff",indent=false,bold=false,big=false,neg=false})=>(
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:`${big?"10":"6"}px ${indent?"24":"12"}px`,borderBottom:"1px solid #192a3810"}}>
      <span style={{fontSize:bold||big?12:11,color:"#ffffff",fontWeight:bold||big?700:400}}>{label}</span>
      <div style={{textAlign:"right"}}>
        <span style={{fontSize:big?16:12,fontWeight:big?900:bold?700:400,color}}>{neg&&value!=="$0,00"?"−":""}{value}</span>
        {sub&&<span style={{fontSize:9,color:"#ffffff",marginLeft:6}}>{sub}</span>}
      </div>
    </div>
  );

  return(
    <div className="fade">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div><h1 style={{fontSize:18,fontWeight:800,margin:0}}>Rentabilidad</h1><p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>AUDITORÍA MENSUAL · {localesVenta.length} LOCALES</p></div>
        <div style={{display:"flex",gap:10,alignItems:"center"}}>
          <Inp type="month" value={mes} onChange={(e)=>setMes(e.target.value)} sx={{width:170}}/>
          <span style={{fontSize:13,fontWeight:700,color:"#00d4ff"}}>{fmtMonth(mes)}</span>
          {loading&&<span style={{fontSize:11,color:"#ffffff"}}>Cargando...</span>}
        </div>
      </div>

      <div style={{display:"flex",gap:8,marginBottom:14}}>
        {[["global","🌐 Global"],["local","📍 Por Local"],["alertas","⚠ Alertas"],["ivaanual-torres","📅 IVA Torres"],["ivaanual-pena","📅 IVA Peña Loza"],["ivamanual","📋 IVA Manual"]].map(([k,label])=>(
          <button key={k} onClick={()=>setActiveTab(k)} style={{padding:"8px 16px",borderRadius:7,border:`1px solid ${activeTab===k?"#00d4ff":"#192a38"}`,background:activeTab===k?"#021520":"transparent",color:activeTab===k?"#00d4ff":"#ffffff",cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:activeTab===k?700:400}}>{label}</button>
        ))}
      </div>

      {/* ── GLOBAL ── */}
      {activeTab==="global"&&<div style={{display:"grid",gridTemplateColumns:"1.2fr 1fr",gap:14}}>
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          {/* Ventas del mes */}
          <Card sx={{overflow:"hidden"}}>
            <div style={{padding:"10px 14px",borderBottom:"1px solid #192a38",background:"#040c18"}}><span style={{fontSize:10,fontWeight:800,color:"#00d4ff"}}>📊 Auditoría · {fmtMonth(mes)}</span></div>
            <Row label="Ventas totales" value={fmtM(totalVentas)} sub={`${ventasMes.length} ops`} color="#00cc55" bold big/>
            <div style={{padding:"4px 12px 6px",background:"#060f1a",fontSize:9,color:"#ffffff"}}>
              💵 Efectivo: {fmtM(ventasEf)} ({totalVentas>0?(ventasEf/totalVentas*100).toFixed(0):0}%) · 🏦 Digital: {fmtM(ventasDig)} ({totalVentas>0?(ventasDig/totalVentas*100).toFixed(0):0}%)
            </div>
            <Row label="− Costo mercadería (CMV)" value={fmtM(cmvGlobal)} color="#ff6666" indent neg/>
            <Row label="= Margen Bruto" value={fmtM(margenBruto)} sub={pct(margenBrutoPct)} color={margenBruto>=0?"#00cc55":"#ff4444"} bold/>
            {/* Gastos manuales */}
            <div style={{padding:"8px 12px 4px",background:"#06101a",borderTop:"1px solid #192a38"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                <span style={{fontSize:9,fontWeight:700,color:"#ff9900",letterSpacing:1}}>GASTOS A DEDUCIR</span>
                <Btn v="gh" sx={{padding:"2px 8px",fontSize:9}} onClick={()=>setGastosGlobal(prev=>[...prev,{desc:"",monto:""}])}>+ Agregar</Btn>
              </div>
              {gastosGlobal.map((g,i)=>(
                <div key={i} style={{display:"flex",gap:6,marginBottom:5,alignItems:"center"}}>
                  <Inp value={g.desc} onChange={(e)=>setGastosGlobal(prev=>prev.map((x,xi)=>xi===i?{...x,desc:e.target.value}:x))} sx={{flex:2,fontSize:11,padding:"5px 8px"}} placeholder="Concepto..."/>
                  <Inp type="number" step=".01" value={g.monto} onChange={(e)=>setGastosGlobal(prev=>prev.map((x,xi)=>xi===i?{...x,monto:e.target.value}:x))} sx={{flex:1,fontSize:11,padding:"5px 8px"}} placeholder="$0"/>
                  <button onClick={()=>setGastosGlobal(prev=>prev.filter((_,xi)=>xi!==i))} style={{background:"none",border:"none",color:"#ff4444",cursor:"pointer",fontSize:16,lineHeight:1}}>×</button>
                </div>
              ))}
              {totalGastosGlobal>0&&<div style={{display:"flex",justifyContent:"space-between",padding:"4px 0 2px",borderTop:"1px solid #192a3830",marginTop:2}}>
                <span style={{fontSize:10,color:"#ff6666",fontWeight:700}}>Total gastos</span>
                <span style={{fontSize:12,color:"#ff6666",fontWeight:800}}>−{fmtM(totalGastosGlobal)}</span>
              </div>}
            </div>
            <Row label="= RESULTADO NETO" value={fmtM(Math.abs(resultadoNeto))} sub={`${resultadoNeto>=0?"✓":"⚠"} ${pct(resultadoNetoPct)}`} color={resultadoNeto>=0?"#00cc55":"#ff4444"} bold big neg={resultadoNeto<0}/>
          </Card>
        </div>

        {/* IVA + resumen */}
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          {/* Torres card */}
          <Card sx={{overflow:"hidden"}}>
            <div style={{padding:"10px 14px",borderBottom:"1px solid #192a38",background:"#0d0518"}}><span style={{fontSize:10,fontWeight:800,color:"#cc44ff"}}>🏢 TORRES · Camet · Storni · Estrada · IVA {fmtMonth(mes)}</span></div>
            <Row label="CF — Facturas en blanco" value={fmtM(ivaCreditoTorres)} color="#cc44ff" bold/>
            <Row label="DF — Ventas digitales" value={fmtM(ivaDebitoTorres)} color="#ff9966" indent neg/>
            <div style={{display:"flex",justifyContent:"space-between",padding:"4px 24px 6px",borderBottom:"1px solid #192a38",background:"#060f1a"}}>
              <span style={{fontSize:9,color:"#ffffff"}}>Volumen ventas digitales Torres</span>
              <span style={{fontSize:11,fontWeight:700,color:"#ffffff"}}>{fmtM(ventasDigTorres)}</span>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",padding:"8px 14px",background:ivaNetoTorres>=0?"#030d14":"#110305"}}>
              <span style={{fontSize:12,fontWeight:800,color:ivaNetoTorres>=0?"#cc44ff":"#ff4444"}}>{ivaNetoTorres>=0?"✓ Saldo a favor":"⚠ A pagar"}</span>
              <span style={{fontSize:15,fontWeight:900,color:ivaNetoTorres>=0?"#cc44ff":"#ff4444"}}>{ivaNetoTorres>=0?"":"-"}{fmtM(Math.abs(ivaNetoTorres))}</span>
            </div>
          </Card>
          {/* Peña Loza card */}
          <Card sx={{overflow:"hidden"}}>
            <div style={{padding:"10px 14px",borderBottom:"1px solid #192a38",background:"#030d1a"}}><span style={{fontSize:10,fontWeight:800,color:"#3388ff"}}>🏢 PEÑA LOZA · Cataluña · Tejedor · Feria 180 · Pedraza · IVA {fmtMonth(mes)}</span></div>
            <Row label="CF — Facturas en blanco" value={fmtM(ivaCreditoPena)} color="#3388ff" bold/>
            <Row label="DF — Ventas digitales" value={fmtM(ivaDebitoPena)} color="#ff9966" indent neg/>
            <div style={{display:"flex",justifyContent:"space-between",padding:"4px 24px 6px",borderBottom:"1px solid #192a38",background:"#060f1a"}}>
              <span style={{fontSize:9,color:"#ffffff"}}>Volumen ventas digitales Peña Loza</span>
              <span style={{fontSize:11,fontWeight:700,color:"#ffffff"}}>{fmtM(ventasDigPena)}</span>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",padding:"8px 14px",background:ivaNetoPena>=0?"#030d14":"#110305"}}>
              <span style={{fontSize:12,fontWeight:800,color:ivaNetoPena>=0?"#3388ff":"#ff4444"}}>{ivaNetoPena>=0?"✓ Saldo a favor":"⚠ A pagar"}</span>
              <span style={{fontSize:15,fontWeight:900,color:ivaNetoPena>=0?"#3388ff":"#ff4444"}}>{ivaNetoPena>=0?"":"-"}{fmtM(Math.abs(ivaNetoPena))}</span>
            </div>
            <div style={{padding:"5px 12px",fontSize:9,color:"#ffffff",background:"#060f1a",borderTop:"1px solid #192a38"}}>CF = crédito fiscal · DF = débito fiscal (ventas digitales)</div>
          </Card>
          <Card sx={{padding:16}}>
            <div style={{fontSize:10,fontWeight:800,color:"#ffffff",marginBottom:10}}>📈 Ratios clave</div>
            {[
              ["Margen bruto %",pct(margenBrutoPct),margenBrutoPct>20?"#00cc55":"#ff9900"],
              ["Margen neto %",totalGastosGlobal>0?pct(resultadoNetoPct):"— (cargá gastos)","#00d4ff"],
              ["CMV / Ventas",totalVentas>0?pct(cmvGlobal/totalVentas*100):"—","#ff9900"],
              ["Ventas digitales",totalVentas>0?pct(ventasDig/totalVentas*100):"—","#3388ff"],
            ].map(([lbl,val,col])=>(
              <div key={lbl} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:"1px solid #192a3818"}}>
                <span style={{fontSize:11,color:"#ffffff"}}>{lbl}</span>
                <span style={{fontSize:12,fontWeight:700,color:col}}>{val}</span>
              </div>
            ))}
          </Card>
          {/* Mix de ventas bulto vs granel */}
          {(()=>{
            let totalGranel=0,totalBulto=0,totalUnidad=0;
            let cmvGranel=0,cmvBulto=0,cmvUnidad=0;
            ventasMes.forEach(s=>{
              (s.items||[]).forEach(it=>{
                const prod=prods.find(p=>p.id===it.pid);
                const sub=Number(it.sub)||0;
                const costoKg=prod?.bulkWeight>0?(prod.costo/prod.bulkWeight):0;
                if(it.type==="granel"){
                  totalGranel+=sub;
                  if(prod&&costoKg>0) cmvGranel+=it.qty*costoKg;
                } else if(it.type==="bulto"){
                  totalBulto+=sub;
                  if(prod?.costo&&prod.bulkWeight>0) cmvBulto+=(it.qty/prod.bulkWeight)*(prod.costo||0);
                } else {
                  totalUnidad+=sub;
                  if(prod?.costo) cmvUnidad+=it.qty*(prod.costo||0);
                }
              });
            });
            const totalMix=totalGranel+totalBulto+totalUnidad||1;
            const mgGranel=totalGranel>0?(totalGranel-cmvGranel)/totalGranel*100:null;
            const mgBulto=totalBulto>0?(totalBulto-cmvBulto)/totalBulto*100:null;
            const mgUnidad=totalUnidad>0?(totalUnidad-cmvUnidad)/totalUnidad*100:null;
            const mgPonderado=(totalGranel+totalBulto+totalUnidad)>0?(totalGranel+totalBulto+totalUnidad-cmvGranel-cmvBulto-cmvUnidad)/(totalGranel+totalBulto+totalUnidad)*100:0;
            const mnPonderado=mgPonderado-IMP_COM;
            const barColor=(p)=>p>20?"#00cc55":p>10?"#ff9900":"#ff4444";
            return(
              <Card sx={{padding:16}}>
                <div style={{fontSize:10,fontWeight:800,color:"#ffffff",marginBottom:10}}>📦 Mix de ventas del mes</div>
                {[
                  ["🌾 Granel",totalGranel,mgGranel,"#00cc55"],
                  ["📦 Bulto",totalBulto,mgBulto,"#ff9900"],
                  ["🛍️ Unidad",totalUnidad,mgUnidad,"#00d4ff"],
                ].filter(([,t])=>t>0).map(([lbl,tot,mg,col])=>(
                  <div key={lbl} style={{marginBottom:8}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}>
                      <span style={{fontSize:11,color:col,fontWeight:700}}>{lbl}</span>
                      <span style={{fontSize:11,color:"#ffffff"}}>{fmtM(tot)} <span style={{color:"#ffffff",fontSize:9}}>({(tot/totalMix*100).toFixed(0)}%)</span></span>
                    </div>
                    <div style={{height:6,background:"#192a38",borderRadius:3,overflow:"hidden",marginBottom:2}}>
                      <div style={{height:"100%",width:`${tot/totalMix*100}%`,background:col,borderRadius:3}}/>
                    </div>
                    <div style={{fontSize:9,color:"#ffffff",display:"flex",gap:10}}>
                      <span>Mg. Bruto: <strong style={{color:mg!==null?barColor(mg):"#ffffff"}}>{mg!==null?pct(mg):"—"}</strong></span>
                      <span>Mg. Neto est.: <strong style={{color:mg!==null?barColor(mg-IMP_COM):"#ffffff"}}>{mg!==null?pct(mg-IMP_COM):"—"}</strong></span>
                    </div>
                  </div>
                ))}
                <div style={{borderTop:"1px solid #192a38",marginTop:6,paddingTop:8}}>
                  <div style={{display:"flex",justifyContent:"space-between"}}>
                    <span style={{fontSize:11,color:"#ffffff",fontWeight:700}}>Mg. bruto ponderado</span>
                    <span style={{fontSize:13,fontWeight:800,color:barColor(mgPonderado)}}>{pct(mgPonderado)}</span>
                  </div>
                  <div style={{display:"flex",justifyContent:"space-between",marginTop:3}}>
                    <span style={{fontSize:11,color:"#ffffff",fontWeight:700}}>Mg. neto ponderado</span>
                    <span style={{fontSize:13,fontWeight:800,color:barColor(mnPonderado)}}>{pct(mnPonderado)}</span>
                  </div>
                  <div style={{fontSize:9,color:"#ffffff",marginTop:4}}>Ponderado según ventas reales del mes. Neto = Bruto − {IMP_COM}%</div>
                </div>
              </Card>
            );
          })()}
        </div>
      </div>}

      {/* ── POR LOCAL ── */}
      {activeTab==="local"&&<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(360px,1fr))",gap:12}}>
        {localesVenta.map(loc=>{
          const vl=ventasMes.filter(s=>s.localName===loc);
          const vTotal=vl.reduce((a,b)=>a+b.total,0);
          const cmvLoc=calcCMV(vl);
          const mbLoc=vTotal-cmvLoc;
          const mbPct=vTotal>0?mbLoc/vTotal*100:0;
          const gl=getGastosLocal(loc);
          const totalGL=gl.reduce((a,b)=>a+(parseFloat(b.monto)||0),0);
          const rNeto=mbLoc-totalGL;
          const rNetoPct=vTotal>0?rNeto/vTotal*100:0;
          return(
            <Card key={loc} sx={{overflow:"hidden"}}>
              <div style={{padding:"10px 14px",borderBottom:"1px solid #192a38",display:"flex",justifyContent:"space-between",background:"#040c18"}}>
                <span style={{fontSize:12,fontWeight:800,color:"#00d4ff"}}>📍 {loc}</span>
                <span style={{fontSize:10,color:"#ffffff"}}>{vl.length} ventas</span>
              </div>
              {vTotal===0?<div style={{padding:14,color:"#ffffff",fontSize:11}}>Sin ventas en {fmtMonth(mes)}</div>:<>
                <Row label="Ventas" value={fmtM(vTotal)} color="#00cc55" bold/>
                <Row label="− CMV" value={fmtM(cmvLoc)} color="#ff6666" indent neg/>
                <Row label="= Margen Bruto" value={fmtM(mbLoc)} sub={pct(mbPct)} color={mbLoc>=0?"#00cc55":"#ff4444"} bold/>
                <div style={{padding:"8px 12px 4px",background:"#06101a",borderTop:"1px solid #192a38"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
                    <span style={{fontSize:9,fontWeight:700,color:"#ff9900",letterSpacing:1}}>GASTOS DEL LOCAL</span>
                    <Btn v="gh" sx={{padding:"2px 6px",fontSize:8}} onClick={()=>setGastosLocal(prev=>({...prev,[loc]:[...getGastosLocal(loc),{desc:"",monto:""}]}))}>+ Agregar</Btn>
                  </div>
                  {gl.map((g,i)=>(
                    <div key={i} style={{display:"flex",gap:5,marginBottom:4,alignItems:"center"}}>
                      <Inp value={g.desc} onChange={(e)=>setGastoLocalItem(loc,i,"desc",e.target.value)} sx={{flex:2,fontSize:10,padding:"4px 7px"}} placeholder="Concepto..."/>
                      <Inp type="number" step=".01" value={g.monto} onChange={(e)=>setGastoLocalItem(loc,i,"monto",e.target.value)} sx={{flex:1,fontSize:10,padding:"4px 7px"}} placeholder="$0"/>
                      <button onClick={()=>setGastosLocal(prev=>({...prev,[loc]:getGastosLocal(loc).filter((_,xi)=>xi!==i)}))} style={{background:"none",border:"none",color:"#ff4444",cursor:"pointer",fontSize:14,lineHeight:1}}>×</button>
                    </div>
                  ))}
                  {totalGL>0&&<div style={{display:"flex",justifyContent:"space-between",padding:"3px 0",borderTop:"1px solid #192a3830",marginTop:2}}>
                    <span style={{fontSize:10,color:"#ff6666",fontWeight:700}}>Total gastos</span>
                    <span style={{fontSize:11,color:"#ff6666",fontWeight:800}}>−{fmtM(totalGL)}</span>
                  </div>}
                </div>
                {totalGL>0&&<Row label="= Resultado Neto" value={fmtM(Math.abs(rNeto))} sub={`${rNeto>=0?"✓":"⚠"} ${pct(rNetoPct)}`} color={rNeto>=0?"#00cc55":"#ff4444"} bold big neg={rNeto<0}/>}
              </>}
            </Card>
          );
        })}
      </div>}

      {/* ── ALERTAS ── */}
      {activeTab==="alertas"&&<div>
        <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:12,flexWrap:"wrap"}}>
          <span style={{fontSize:12,color:"#ffffff"}}>Mostrar productos con Mg. Neto &lt;</span>
          <Inp type="number" value={umbralAlerta} onChange={(e)=>setUmbralAlerta(parseFloat(e.target.value)||0)} sx={{width:65,fontSize:13}}/>
          <span style={{fontSize:12,color:"#ffffff"}}>% · Comisiones/impuestos descontados: {IMP_COMISIONES}%</span>
          <span style={{fontSize:11,color:"#ff4444",fontWeight:700,marginLeft:8}}>{alertaProds.length} productos bajo umbral</span>
        </div>
        {alertaProds.length===0&&<Card sx={{padding:20,textAlign:"center"}}><span style={{color:"#00cc55",fontSize:13}}>✓ Todos los productos con costo cargado están sobre el {umbralAlerta}% de margen neto</span></Card>}
        {alertaProds.length>0&&<Card sx={{overflow:"hidden"}}>
          <table><thead><tr><th>#</th><th>Producto</th><th>Cat.</th><th style={{color:"#ff9900"}}>Mg.Neto Bulto</th><th style={{color:"#00cc55"}}>Mg.Neto Granel</th><th style={{color:"#cc44ff"}}>Mg.Neto Unidad</th><th>Costo/kg</th></tr></thead>
            <tbody>{alertaProds.map(p=>{
              const CAT_EM={"Perro":"🐶","Gato":"🐱","Accesorios":"🛍️","Granja":"🌾","Golosinas":"🍬"};
              const mc=(mn)=>mn===null?"#ffffff":mn<0?"#ff4444":mn<umbralAlerta?"#ff9900":"#00cc55";
              return(<tr key={p.id}>
                <td style={{fontFamily:"monospace",fontSize:10,color:"#00d4ff"}}>{p.code||"—"}</td>
                <td style={{fontWeight:700,color:"#ffffff"}}>{CAT_EM[p.cat]||""} {p.name}</td>
                <td style={{fontSize:10,color:"#ffffff"}}>{p.cat}</td>
                <td style={{fontWeight:700,color:mc(p.mnBulto)}}>{p.mnBulto!==null?pct(p.mnBulto):"—"}</td>
                <td style={{fontWeight:700,color:mc(p.mnKg)}}>{p.mnKg!==null?pct(p.mnKg):"—"}</td>
                <td style={{fontWeight:700,color:mc(p.mnUnit)}}>{p.mnUnit!==null?pct(p.mnUnit):"—"}</td>
                <td style={{color:"#ff9900",fontSize:11}}>{p.costoKg>0?fmtM(p.costoKg)+"/kg":"—"}</td>
              </tr>);
            })}</tbody>
          </table>
        </Card>}
        <div style={{marginTop:10,padding:"8px 12px",background:"#040c16",borderRadius:7,fontSize:9,color:"#ffffff"}}>
          ⚠ Solo se analizan productos con costo cargado. Mg. Neto = Mg. Bruto − {IMP_COMISIONES}% comisiones/impuestos.
        </div>
      </div>}

      {/* ── IVA ANUAL TORRES ── */}
      {activeTab==="ivaanual-torres"&&<IvaAnualTab ivaAnualData={ivaAnualData} loadingAnual={loadingAnual} anioSel={anioSel} setAnioSel={setAnioSel} empresa="torres"/>}
      {/* ── IVA ANUAL PEÑA LOZA ── */}
      {activeTab==="ivaanual-pena"&&<IvaAnualTab ivaAnualData={ivaAnualData} loadingAnual={loadingAnual} anioSel={anioSel} setAnioSel={setAnioSel} empresa="pena"/>}
      {/* ── IVA MANUAL ── */}
      {activeTab==="ivamanual"&&<IvaManualTab/>}
    </div>
  );
}

// ─── LOCAL MGT ─────────────────────────────────────────────────────────────

function LocalMgt({locales,notify,loadAll,cuotasConfig,setCuotasConfig}) {
  const[modal,setModal]=useState(false);const[form,setForm]=useState(null);const[saving,setSaving]=useState(false);const[confirmDel,setConfirmDel]=useState(null);
  const[savingCuotas,setSavingCuotas]=useState(false);
  const[localInteres,setLocalInteres]=useState({...cuotasConfig?.interes});
  const[localMinCuota,setLocalMinCuota]=useState({...cuotasConfig?.minLocal});
  useEffect(()=>{setLocalInteres({...cuotasConfig?.interes});setLocalMinCuota({...cuotasConfig?.minLocal});},[JSON.stringify(cuotasConfig)]);

  const openNew=()=>{setForm({name:"",turno_unico:false,conteos_por_dia:10,tolerancia_kg:0.3,corte_turno_hora:13});setModal(true);};
  const openEdit=(l)=>{setForm({...l,turno_unico:l.turno_unico||false,conteos_por_dia:l.conteos_por_dia||10,tolerancia_kg:l.tolerancia_kg||0.3,corte_turno_hora:l.corte_turno_hora||13});setModal(true);};
  const save=async()=>{
    if(!form.name.trim()){notify("Nombre requerido","err");return;}
    setSaving(true);
    try{
      const payload={name:form.name.trim(),turno_unico:form.turno_unico||false,conteos_por_dia:parseInt(form.conteos_por_dia)||10,tolerancia_kg:parseFloat(form.tolerancia_kg)||0.3,corte_turno_hora:parseInt(form.corte_turno_hora)||13};
      let err;
      if(form.id){const r=await sb.from("gp_locales").update(payload).eq("id",form.id);err=r.error;}
      else{const r=await sb.from("gp_locales").insert([payload]);err=r.error;}
      if(err){notify("Error al guardar: "+err.message,"err");setSaving(false);return;}
      notify(form.id?"Local actualizado":"Local creado");await loadAll();setModal(false);
    }catch(e){notify("Error","err");}
    setSaving(false);
  };
  const toggleAuditoria=async(l)=>{
    const val=l.auditoria_desde?null:new Date().toISOString();
    await sb.from("gp_locales").update({auditoria_desde:val}).eq("id",l.id);
    notify(val?"Auditoría activada":"Auditoría desactivada");loadAll();
  };
  const del=async(id)=>{await sb.from("gp_locales").delete().eq("id",id);notify("Local eliminado");setConfirmDel(null);loadAll();};

  const saveCuotas=async()=>{
    setSavingCuotas(true);
    try{
      await sb.from("gp_config").upsert([{key:"cuotas_interes",value:localInteres,updated_at:new Date().toISOString()}]);
      await sb.from("gp_config").upsert([{key:"cuotas_min_local",value:localMinCuota,updated_at:new Date().toISOString()}]);
      setCuotasConfig({interes:localInteres,minLocal:localMinCuota});
      notify("Configuración de cuotas guardada");
    }catch(e){notify("Error","err");}
    setSavingCuotas(false);
  };

  return(
    <div className="fade">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}><div><h1 style={{fontSize:18,fontWeight:800,margin:0}}>Locales</h1><p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>PUNTOS DE VENTA</p></div><Btn v="g" onClick={openNew}><Ic n="plus" s={13}/>Nuevo Local</Btn></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:12,marginBottom:20}}>
        {locales.map((l)=>(<Card key={l.id} sx={{padding:16}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div style={{display:"flex",alignItems:"center",gap:10}}><div style={{fontSize:22}}>📍</div><div><div style={{fontSize:14,fontWeight:800,color:"#ffffff"}}>{l.name}</div><div style={{fontSize:9,color:l.auditoria_desde?"#00cc55":"#4a6070",marginTop:2}}>{l.auditoria_desde?`🛡️ Auditoría activa desde ${new Date(l.auditoria_desde).toLocaleDateString("es-AR")}`:"⚪ Sin auditoría"}</div></div></div><div style={{display:"flex",gap:5,alignItems:"center"}}><Btn v={l.auditoria_desde?"r":"g"} sx={{padding:"3px 8px",fontSize:9}} onClick={()=>toggleAuditoria(l)}>{l.auditoria_desde?"Desactivar":"Activar"}</Btn><Btn v="gh" sx={{padding:"3px 6px",fontSize:9}} onClick={()=>openEdit(l)}><Ic n="edit" s={11}/></Btn><Btn v="r" sx={{padding:"3px 6px",fontSize:9}} onClick={()=>setConfirmDel(l)}><Ic n="del" s={11}/></Btn></div></div></Card>))}
        {locales.length===0&&<div style={{color:"#ffffff",fontSize:12,padding:20}}>No hay locales.</div>}
      </div>
      <Card sx={{padding:20,marginBottom:14}}>
        <div style={{fontSize:13,fontWeight:800,color:"#cc44ff",marginBottom:16}}>💳 Configuración de Cuotas</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
          <div>
            <div style={{fontSize:11,fontWeight:700,color:"#ffffff",marginBottom:10}}>INTERÉS POR CUOTAS (global)</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
              {["1","2","3","4","5","6"].map(n=>(
                <div key={n} style={{background:"#060f1a",border:"1px solid #192a38",borderRadius:7,padding:"10px 8px",textAlign:"center"}}>
                  <div style={{fontSize:10,color:"#cc44ff",fontWeight:700,marginBottom:4}}>{n}c</div>
                  <div style={{display:"flex",alignItems:"center",gap:3,justifyContent:"center"}}>
                    <input type="number" min="0" max="100" step="0.1" value={localInteres[n]??0} onChange={(e)=>setLocalInteres(prev=>({...prev,[n]:parseFloat(e.target.value)||0}))} style={{width:48,background:"#030810",border:"1px solid #cc44ff55",color:"#cc44ff",padding:"4px 5px",borderRadius:5,fontFamily:"inherit",fontSize:12,fontWeight:700,textAlign:"center",outline:"none"}}/>
                    <span style={{fontSize:10,color:"#ffffff"}}>%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div style={{fontSize:11,fontWeight:700,color:"#ffffff",marginBottom:10}}>CUOTA MÍNIMA POR LOCAL</div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {locales.filter(l=>!l.name.toUpperCase().includes("DEPOSIT")).map(l=>(
                <div key={l.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:"#060f1a",border:"1px solid #192a38",borderRadius:7,padding:"8px 12px"}}>
                  <span style={{fontSize:12,color:"#ffffff",fontWeight:700}}>📍 {l.name}</span>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <span style={{fontSize:10,color:"#ffffff"}}>desde</span>
                    <select value={localMinCuota[l.name]||"1"} onChange={(e)=>setLocalMinCuota(prev=>({...prev,[l.name]:e.target.value}))} style={{background:"#030810",border:"1px solid #cc44ff55",color:"#cc44ff",padding:"4px 8px",borderRadius:5,fontFamily:"inherit",fontSize:12,fontWeight:700,outline:"none",cursor:"pointer"}}>
                      {["1","2","3"].map(n=><option key={n} value={n}>{n}c</option>)}
                    </select>
                    <span style={{fontSize:10,color:"#ffffff"}}>hasta 6</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{marginTop:16,display:"flex",justifyContent:"flex-end"}}>
          <Btn v="pu" onClick={saveCuotas} disabled={savingCuotas}>{savingCuotas?"Guardando...":"💾 Guardar Configuración"}</Btn>
        </div>
      </Card>
      {modal&&form&&(<Modal close={()=>setModal(false)} w={400}><div style={{padding:22}}><h2 style={{margin:"0 0 16px",fontSize:15,fontWeight:800}}>{form.id?"Editar":"Nuevo"} Local</h2><Lbl t="Nombre del Local"/><Inp value={form.name} onChange={(e)=>setForm((f)=>({...f,name:e.target.value}))} placeholder="ej: Sucursal Centro"/><div style={{marginTop:14,padding:12,background:"#0a1a0a",borderRadius:8,border:"1px solid #00882233"}}><div style={{fontSize:11,fontWeight:800,color:"#00cc55",marginBottom:10}}>🛡️ Configuración Auditoría</div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}><div><Lbl t="Conteos por día"/><Inp type="number" min="1" max="30" value={form.conteos_por_dia} onChange={(e)=>setForm((f)=>({...f,conteos_por_dia:e.target.value}))}/></div><div><Lbl t="Tolerancia (kg)"/><Inp type="number" min="0" step="0.1" value={form.tolerancia_kg} onChange={(e)=>setForm((f)=>({...f,tolerancia_kg:e.target.value}))}/></div><div><Lbl t="Corte de turno (hora)"/><Inp type="number" min="0" max="23" value={form.corte_turno_hora} onChange={(e)=>setForm((f)=>({...f,corte_turno_hora:e.target.value}))}/></div><div style={{display:"flex",alignItems:"center",gap:8,marginTop:16}}><input type="checkbox" checked={form.turno_unico||false} onChange={(e)=>setForm((f)=>({...f,turno_unico:e.target.checked}))} style={{accentColor:"#00cc55"}}/><span style={{fontSize:11,color:"#ffffff"}}>Turno único (corrido)</span></div></div></div><div style={{display:"flex",gap:9,marginTop:16,justifyContent:"flex-end"}}><Btn v="gh" onClick={()=>setModal(false)}>Cancelar</Btn><Btn v="g" onClick={save} disabled={saving}>{saving?"Guardando...":"Guardar"}</Btn></div></div></Modal>)}
      {confirmDel&&(<Modal close={()=>setConfirmDel(null)} w={360}><div style={{padding:24,textAlign:"center"}}><div style={{fontSize:36,marginBottom:12}}>⚠️</div><h2 style={{margin:"0 0 8px",fontSize:16,fontWeight:800}}>¿Eliminar local?</h2><p style={{color:"#ffffff",fontSize:13,marginBottom:20}}><strong>{confirmDel.name}</strong></p><div style={{display:"flex",gap:10,justifyContent:"center"}}><Btn v="gh" onClick={()=>setConfirmDel(null)}>Cancelar</Btn><Btn v="r" onClick={()=>del(confirmDel.id)}><Ic n="del" s={13}/>Eliminar</Btn></div></div></Modal>)}
    </div>
  );
}

// ─── REPORTES ──────────────────────────────────────────────────────────────

function Reportes({sales,users,localeNames}) {
  const[tab,setTab]=useState("mensual");
  const[localSel,setLocalSel]=useState("todos");
  const[monthData,setMonthData]=useState([]);
  const[loading,setLoading]=useState(true);

  const fmtMonth=(ym)=>{const[y,m]=ym.split("-");const names=["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];return`${names[parseInt(m)-1]} ${y}`;};

  useEffect(()=>{
    const load=async()=>{
      setLoading(true);
      try{
        let all=[];let from=0;const size=1000;
        while(true){
          const{data,error}=await sb.from("gp_sales").select("date,total,pay,local_name").order("date",{ascending:false}).range(from,from+size-1);
          if(error||!data||data.length===0) break;
          all=[...all,...data];
          if(data.length<size) break;
          from+=size;
        }
        const map={};
        all.forEach(s=>{
          const ym=s.date?s.date.slice(0,7):"";if(!ym) return;
          if(!map[ym]) map[ym]={ym,total:0,count:0,ef:0,dig:0,byLocal:{}};
          map[ym].total+=Number(s.total)||0;map[ym].count++;
          if(s.pay==="efectivo") map[ym].ef+=Number(s.total)||0;
          else map[ym].dig+=Number(s.total)||0;
          const loc=s.local_name||"Sin local";
          if(!map[ym].byLocal[loc]) map[ym].byLocal[loc]={count:0,total:0,ef:0,dig:0};
          map[ym].byLocal[loc].count++;map[ym].byLocal[loc].total+=Number(s.total)||0;
          if(s.pay==="efectivo") map[ym].byLocal[loc].ef+=Number(s.total)||0;
          else map[ym].byLocal[loc].dig+=Number(s.total)||0;
        });
        const cur=currentYmAR();
        const arNow=nowAR();
        const p1m=new Date(arNow);p1m.setMonth(arNow.getMonth()-1);
        const p2m=new Date(arNow);p2m.setMonth(arNow.getMonth()-2);
        [cur,p1m.toISOString().slice(0,7),p2m.toISOString().slice(0,7)].forEach(ym=>{if(!map[ym]) map[ym]={ym,total:0,count:0,ef:0,dig:0,byLocal:{}};});
        setMonthData(Object.values(map).sort((a,b)=>b.ym.localeCompare(a.ym)));
      }catch(e){}
      setLoading(false);
    };
    load();
  },[]);

  const totalGeneral=monthData.reduce((a,b)=>a+b.total,0);
  const efGeneral=monthData.reduce((a,b)=>a+b.ef,0);
  const digGeneral=monthData.reduce((a,b)=>a+b.dig,0);
  const allMonths=monthData.map(d=>d.ym);
  const localesVis=localSel==="todos"?localeNames.filter(l=>!l.toUpperCase().includes("DEPOSIT")):[localSel];
  const totalByMonth=(ym)=>{const d=monthData.find(m=>m.ym===ym);if(!d) return 0;if(localSel==="todos") return d.total;return d.byLocal[localSel]?.total||0;};
  const countByMonth=(ym)=>{const d=monthData.find(m=>m.ym===ym);if(!d) return 0;if(localSel==="todos") return d.count;return d.byLocal[localSel]?.count||0;};
  const efByMonth=(ym)=>{const d=monthData.find(m=>m.ym===ym);if(!d) return 0;if(localSel==="todos") return d.ef;return d.byLocal[localSel]?.ef||0;};
  const digByMonth=(ym)=>{const d=monthData.find(m=>m.ym===ym);if(!d) return 0;if(localSel==="todos") return d.dig;return d.byLocal[localSel]?.dig||0;};
  const maxMonth=allMonths.length>0?Math.max(...allMonths.map(ym=>totalByMonth(ym))):1;
  const maxMonthVal=maxMonth||1;

  // Por local
  const byLocal=localeNames.filter(l=>!l.toUpperCase().includes("DEPOSIT")).map(l=>{
    const total=monthData.reduce((a,b)=>a+(b.byLocal[l]?.total||0),0);
    const count=monthData.reduce((a,b)=>a+(b.byLocal[l]?.count||0),0);
    return{name:l,count,total};
  }).filter(l=>l.count>0).sort((a,b)=>b.total-a.total);
  const byUser=users.map((u)=>{const us=sales.filter((s)=>String(s.uid)===String(u.id));return{name:u.name,local:u.local,role:u.role,count:us.length,total:us.reduce((a,b)=>a+b.total,0)};}).filter((u)=>u.count>0).sort((a,b)=>b.total-a.total);
  const maxLocal=byLocal.length>0?Math.max(...byLocal.map(l=>l.total)):1;

  const lColors=["#00cc55","#3388ff","#cc44ff","#ff9900","#00d4ff","#ff4444","#ccdd00","#ff6699"];

  return(
    <div className="fade">
      <Card sx={{padding:"14px 16px",marginBottom:16,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div>
          <div style={{fontSize:9,color:"#ffffff",letterSpacing:2,textTransform:"uppercase",marginBottom:4}}>Total General · Todo el historial</div>
          <div style={{fontSize:28,fontWeight:800,color:"#00cc55"}}>{loading?"Cargando...":fmtM(totalGeneral)}</div>
          <div style={{display:"flex",gap:14,marginTop:4}}>
            <span style={{fontSize:10,color:"#00cc55"}}>💵 Efectivo: <strong>{fmtM(efGeneral)}</strong></span>
            <span style={{fontSize:10,color:"#3388ff"}}>🏦 Digital: <strong>{fmtM(digGeneral)}</strong></span>
          </div>
        </div>
        <div style={{display:"flex",gap:8}}>
          <Btn v={tab==="mensual"?"cy":"gh"} onClick={()=>setTab("mensual")}><Ic n="trend" s={13}/>Mensual</Btn>
          <Btn v={tab==="local"?"cy":"gh"} onClick={()=>setTab("local")}><Ic n="loc" s={13}/>Por Local</Btn>
          <Btn v={tab==="user"?"cy":"gh"} onClick={()=>setTab("user")}><Ic n="usr" s={13}/>Por Usuario</Btn>
        </div>
      </Card>
      {tab==="mensual"&&<>
        <div style={{display:"flex",gap:8,marginBottom:12,alignItems:"center",flexWrap:"wrap"}}>
          <Sel value={localSel} onChange={(e)=>setLocalSel(e.target.value)} sx={{width:180}}>
            <option value="todos">Todos los locales</option>
            {localeNames.filter(l=>!l.toUpperCase().includes("DEPOSIT")).map(l=><option key={l}>{l}</option>)}
          </Sel>
        </div>
        <Card sx={{overflow:"hidden"}}>
          <div style={{padding:"11px 16px",borderBottom:"1px solid #192a38"}}><span style={{fontSize:8,fontWeight:700,letterSpacing:2.5,color:"#ffffff",textTransform:"uppercase"}}>Comparativo Mensual</span></div>
          {loading&&<div style={{padding:20,textAlign:"center",color:"#ffffff"}}>Cargando historial completo...</div>}
          {!loading&&allMonths.map((ym,idx)=>{
            const total=totalByMonth(ym);const count=countByMonth(ym);
            const prev=idx<allMonths.length-1?totalByMonth(allMonths[idx+1]):null;
            const diff=prev!=null&&prev>0?(total-prev)/prev*100:null;
            const barW=maxMonthVal>0?(total/maxMonthVal*100):0;
            const isCurrentMonth=ym===currentYmAR();
            return(
              <div key={ym} style={{padding:"12px 16px",borderBottom:"1px solid #192a3814"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                  <span style={{fontSize:13,fontWeight:800,color:isCurrentMonth?"#00d4ff":"#ffffff",minWidth:80}}>{fmtMonth(ym)}</span>
                  <div style={{display:"flex",alignItems:"center",gap:14}}>
                    {diff!=null&&<span style={{fontSize:10,fontWeight:700,color:diff>=0?"#00cc55":"#ff4444"}}>{diff>=0?"▲":"▼"} {Math.abs(diff).toFixed(1)}% vs mes ant.</span>}
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:14,fontWeight:800,color:"#00cc55"}}>{fmtM(total)}</div>
                      <div style={{fontSize:9,color:"#ffffff"}}>{count} ventas</div>
                    </div>
                  </div>
                </div>
                <div style={{display:"flex",gap:16,marginBottom:6}}>
                  <div style={{display:"flex",alignItems:"center",gap:5}}><span style={{fontSize:9,color:"#00cc55"}}>💵 Efectivo:</span><span style={{fontSize:11,fontWeight:700,color:"#00cc55"}}>{fmtM(efByMonth(ym))}</span>{total>0&&<span style={{fontSize:8,color:"#ffffff"}}>({(efByMonth(ym)/total*100).toFixed(0)}%)</span>}</div>
                  <div style={{display:"flex",alignItems:"center",gap:5}}><span style={{fontSize:9,color:"#3388ff"}}>🏦 Digital:</span><span style={{fontSize:11,fontWeight:700,color:"#3388ff"}}>{fmtM(digByMonth(ym))}</span>{total>0&&<span style={{fontSize:8,color:"#ffffff"}}>({(digByMonth(ym)/total*100).toFixed(0)}%)</span>}</div>
                </div>
                <div style={{height:8,background:"#192a38",borderRadius:4,overflow:"hidden",marginBottom:localSel==="todos"?6:0}}>
                  <div style={{height:"100%",background:isCurrentMonth?"#00d4ff":"#00cc55",width:`${barW}%`,borderRadius:4,transition:"width .4s"}}/>
                </div>
                {localSel==="todos"&&<div style={{paddingLeft:4}}>
                  {localesVis.map((l,li)=>{
                    const ld=monthData.find(m=>m.ym===ym)?.byLocal?.[l];
                    if(!ld||ld.total===0) return null;
                    const lBarW=maxMonthVal>0?(ld.total/maxMonthVal*100):0;
                    return(
                      <div key={l} style={{display:"flex",alignItems:"center",gap:8,marginTop:3}}>
                        <span style={{fontSize:9,color:lColors[li%8],minWidth:80}}>📍 {l}</span>
                        <div style={{flex:1,height:4,background:"#192a38",borderRadius:2,overflow:"hidden"}}>
                          <div style={{height:"100%",background:lColors[li%8],width:`${lBarW}%`,borderRadius:2,opacity:.7}}/>
                        </div>
                        <span style={{fontSize:10,color:lColors[li%8],fontWeight:700,minWidth:90,textAlign:"right"}}>{fmtM(ld.total)}</span>
                        <span style={{fontSize:9,color:"#ffffff",minWidth:30}}>{ld.count}v</span>
                      </div>
                    );
                  })}
                </div>}
              </div>
            );
          })}
        </Card>
      </>}
      {tab==="local"&&<Card sx={{overflow:"hidden"}}>
        <div style={{padding:"11px 16px",borderBottom:"1px solid #192a38"}}><span style={{fontSize:8,fontWeight:700,letterSpacing:2.5,color:"#ffffff",textTransform:"uppercase"}}>Por Local · Todo el historial</span></div>
        {byLocal.map((l,i)=>{const barW=maxLocal>0?(l.total/maxLocal*100):0;return(
          <div key={l.name} style={{padding:"10px 16px",borderBottom:"1px solid #192a3814"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
              <span style={{fontSize:12,fontWeight:700,color:lColors[i%8]}}>📍 {l.name}</span>
              <div style={{textAlign:"right"}}><div style={{fontSize:13,fontWeight:800,color:lColors[i%8]}}>{fmtM(l.total)}</div><div style={{fontSize:9,color:"#ffffff"}}>{l.count}v</div></div>
            </div>
            <div style={{height:6,background:"#192a38",borderRadius:3,overflow:"hidden"}}>
              <div style={{height:"100%",background:lColors[i%8],width:`${barW}%`,borderRadius:3}}/>
            </div>
          </div>
        );})}
      </Card>}
      {tab==="user"&&<Card sx={{overflow:"hidden"}}>
        <div style={{padding:"11px 16px",borderBottom:"1px solid #192a38"}}><span style={{fontSize:8,fontWeight:700,letterSpacing:2.5,color:"#ffffff",textTransform:"uppercase"}}>Por Usuario · Últimos 90 días</span></div>
        <table><thead><tr><th>Vendedor</th><th>Local</th><th>Ventas</th><th>Total</th></tr></thead>
          <tbody>{byUser.map((u,i)=>(<tr key={i}><td style={{fontWeight:700,color:"#ffffff"}}>{u.name}</td><td style={{color:"#00d4ff",fontSize:11}}>{u.local}</td><td>{u.count}</td><td style={{color:"#00cc55",fontWeight:700}}>{fmtM(u.total)}</td></tr>))}</tbody>
        </table>
      </Card>}
    </div>
  );
}

// ============================================================
// CONTEO VENDEDOR
// ============================================================
function ConteoVendedor({session,locales,prods,notify}) {
  const hoy=todayStr();
  const hora=nowAR().getHours();
  const loc=locales.find(l=>l.name===session?.local);
  const corte=loc?.corte_turno_hora||13;
  const turnoActual=loc?.turno_unico?"unico":(hora<corte?"manana":"tarde");
  const turnoLabel=turnoActual==="unico"?"corrido":turnoActual==="manana"?"mañana":"tarde";

  const[tareas,setTareas]=useState([]);
  const[valores,setValores]=useState({});
  const[saving,setSaving]=useState(null);
  const[loading,setLoading]=useState(true);

  const cargar=useCallback(async()=>{
    if(!session?.local||!loc?.auditoria_desde){setLoading(false);return;}
    setLoading(true);
    const{data}=await sb.from("gp_conteo_tareas")
      .select("*").eq("local_name",session.local)
      .eq("fecha",hoy).eq("turno",turnoActual).eq("estado","pendiente");
    setTareas(data||[]);
    setLoading(false);
  },[session?.local,turnoActual,hoy]);

  useEffect(()=>{cargar();},[cargar]);

  const getProd=(pid)=>prods.find(p=>p.id===pid)||{name:"Producto #"+pid,unit:"u"};

  const registrar=async(t)=>{
    const val=valores[t.id];
    if(val===undefined||val===""){notify("Ingresá la cantidad","err");return;}
    const kg=parseFloat(String(val).replace(",","."));
    if(isNaN(kg)||kg<0){notify("Valor inválido","err");return;}
    setSaving(t.id);
    const{data,error}=await sb.rpc("registrar_conteo",{
      p_tarea_id:t.id,p_product_id:t.product_id,
      p_local_name:session.local,p_usuario:session.name||session.username,
      p_kg_contados:kg
    });
    setSaving(null);
    if(error||!data?.ok){notify("Error al registrar","err");return;}
    notify("Conteo registrado ✓");
    setTareas(prev=>prev.filter(x=>x.id!==t.id));
  };

  if(!loc?.auditoria_desde) return(
    <div className="fade" style={{padding:32,textAlign:"center",color:"#4a6070"}}>
      <div style={{fontSize:32,marginBottom:12}}>📋</div>
      <div style={{fontSize:14,fontWeight:700}}>Sin conteos asignados</div>
      <div style={{fontSize:11,marginTop:6}}>El módulo de auditoría no está activo para este local.</div>
    </div>
  );

  return(
    <div className="fade">
      <div style={{marginBottom:16}}>
        <h1 style={{fontSize:18,fontWeight:800,margin:0}}>Conteo de Stock</h1>
        <p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>TURNO {turnoLabel.toUpperCase()} · {session?.local?.toUpperCase()}</p>
      </div>
      {loading?<div style={{color:"#ffffff",padding:20,textAlign:"center"}}>Cargando...</div>:
       tareas.length===0?
        <Card sx={{padding:24,textAlign:"center"}}>
          <div style={{fontSize:32,marginBottom:8}}>✅</div>
          <div style={{fontSize:14,fontWeight:700,color:"#00cc55"}}>Todos los conteos completados</div>
          <div style={{fontSize:11,color:"#ffffff",marginTop:4}}>Podés cerrar caja normalmente.</div>
        </Card>:
        <div style={{display:"grid",gap:10}}>
          <div style={{fontSize:11,color:"#ffffff",marginBottom:4}}>
            {tareas.length} producto{tareas.length>1?"s":""} para contar este turno
          </div>
          {tareas.map(t=>{
            const p=getProd(t.product_id);
            const isKg=p.unit==="kg";
            return(
              <Card key={t.id} sx={{padding:16}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:12}}>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,fontWeight:800,color:"#ffffff"}}>{p.name}</div>
                    <div style={{fontSize:10,color:"#4a6070",marginTop:2}}>
                      {isKg?"Ingresá los kg totales (bolsas cerradas + bolsa abierta)":"Ingresá la cantidad de unidades"}
                    </div>
                  </div>
                  <div style={{display:"flex",gap:8,alignItems:"center",flexShrink:0}}>
                    <Inp
                      type="number" min="0" step={isKg?"0.1":"1"}
                      placeholder={isKg?"0.0 kg":"0 u"}
                      value={valores[t.id]||""}
                      onChange={(e)=>setValores(prev=>({...prev,[t.id]:e.target.value}))}
                      sx={{width:90,textAlign:"right"}}
                    />
                    <Btn v="g" sx={{padding:"6px 12px",fontSize:11}} onClick={()=>registrar(t)} disabled={saving===t.id}>
                      {saving===t.id?"...":"✓"}
                    </Btn>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      }
    </div>
  );
}

// ============================================================
// AUDITORÍA ADMIN
// ============================================================
function Auditoria({prods,locales,localeNames,notify,loadAll,users,sales}) {
  const[tab,setTab]=useState("pendientes");
  const[localF,setLocalF]=useState("Todos");
  const[conteos,setConteos]=useState([]);
  const[tareas,setTareas]=useState([]);
  const[loading,setLoading]=useState(false);
  const[nota,setNota]=useState({});

  const getProd=(pid)=>prods.find(p=>p.id===pid)||{name:"#"+pid,unit:"u"};
  const fmtKg=(n)=>n==null?"—":`${Number(n)>0?"+":""}${Number(n).toFixed(2)} kg`;
  const fmtM=(n)=>`$${Math.round(Number(n)||0).toLocaleString("es-AR")}`;

  const cargar=useCallback(async()=>{
    setLoading(true);
    const q1=sb.from("gp_conteos").select("*").in("estado",["pendiente_revision","en_disputa"]).order("fecha_hora",{ascending:false}).limit(200);
    const q2=sb.from("gp_conteo_tareas").select("*").eq("estado","vencida").order("fecha",{ascending:false}).limit(100);
    const[r1,r2]=await Promise.all([q1,q2]);
    setConteos(r1.data||[]);
    setTareas(r2.data||[]);
    setLoading(false);
  },[]);

  useEffect(()=>{cargar();},[cargar]);

  const aprobar=async(c,ajustar)=>{
    const upd={estado:ajustar?"ajustado":"aprobado_sin_ajuste",revisado_por:"admin",revisado_en:new Date().toISOString(),nota:nota[c.id]||null};
    await sb.from("gp_conteos").update(upd).eq("id",c.id);
    if(ajustar&&c.diferencia!==0){
      const p=getProd(c.product_id);
      const{data:stkRow}=await sb.from("gp_stock").select("*").eq("product_id",c.product_id).eq("local_name",c.local_name).single();
      if(stkRow){
        const nuevo=Number(stkRow.stk)+Number(c.diferencia);
        await sb.from("gp_stock").update({stk:nuevo}).eq("id",stkRow.id);
        await sb.from("gp_stock_mov").insert([{id:Date.now(),product_id:c.product_id,local_name:c.local_name,tipo:"ajuste_conteo",cantidad:Number(c.diferencia),stock_antes:Number(stkRow.stk),stock_despues:nuevo,usuario:"admin (aprobó conteo #"+c.id+")",fecha:new Date().toISOString()}]);
      }
    }
    notify(ajustar?"Ajuste aplicado":"Aprobado sin ajuste");
    cargar();loadAll();
  };

  const descartar=async(c)=>{
    await sb.from("gp_conteos").update({estado:"descartado",revisado_por:"admin",revisado_en:new Date().toISOString(),nota:nota[c.id]||null}).eq("id",c.id);
    notify("Conteo descartado");
    cargar();loadAll();
  };

  const tabs=[["pendientes","⏳ Pendientes"],["vencidas","⚠️ Vencidas"]];
  const cfilt=localF==="Todos"?conteos:conteos.filter(c=>c.local_name===localF);
  const tfilt=localF==="Todos"?tareas:tareas.filter(t=>t.local_name===localF);

  return(
    <div className="fade">
      <div style={{marginBottom:16}}>
        <h1 style={{fontSize:18,fontWeight:800,margin:0}}>Auditoría</h1>
        <p style={{color:"#ffffff",fontSize:9,margin:"3px 0 0",letterSpacing:2.5}}>CONTROL ANTIFRAUDE</p>
      </div>
      <div style={{display:"flex",gap:8,marginBottom:14,flexWrap:"wrap",alignItems:"center"}}>
        {tabs.map(([k,label])=>(
          <button key={k} onClick={()=>setTab(k)} style={{background:tab===k?"#0b1825":"transparent",border:`1px solid ${tab===k?"#00d4ff":"#192a38"}`,color:tab===k?"#00d4ff":"#ffffff",borderRadius:7,padding:"6px 14px",cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:700}}>
            {label}
          </button>
        ))}
        <Sel value={localF} onChange={(e)=>setLocalF(e.target.value)} sx={{width:140,marginLeft:"auto"}}>
          <option value="Todos">Todos los locales</option>
          {localeNames.map(l=><option key={l}>{l}</option>)}
        </Sel>
      </div>

      {loading&&<div style={{color:"#ffffff",padding:20,textAlign:"center"}}>Cargando...</div>}

      {!loading&&tab==="pendientes"&&(
        cfilt.length===0
          ?<Card sx={{padding:24,textAlign:"center"}}><div style={{fontSize:14,color:"#00cc55",fontWeight:700}}>✅ Sin conteos pendientes</div></Card>
          :<div style={{display:"grid",gap:10}}>
            {cfilt.map(c=>{
              const p=getProd(c.product_id);
              const diff=Number(c.diferencia);
              const diffColor=diff===0?"#00cc55":diff<0?"#ff4444":"#ff9900";
              return(
                <Card key={c.id} sx={{padding:16}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:12,flexWrap:"wrap"}}>
                    <div style={{flex:1,minWidth:180}}>
                      <div style={{fontSize:13,fontWeight:800,color:"#ffffff"}}>{p.name}</div>
                      <div style={{fontSize:10,color:"#4a6070",marginTop:2}}>
                        {c.local_name} · {new Date(c.fecha_hora).toLocaleString("es-AR")} · {c.usuario}
                      </div>
                      <div style={{marginTop:6,display:"flex",gap:12}}>
                        <span style={{fontSize:12,fontWeight:700,color:diffColor}}>{fmtKg(c.diferencia)}</span>
                        {Number(c.diferencia_pesos)!==0&&<span style={{fontSize:11,color:diffColor}}>{fmtM(c.diferencia_pesos)}</span>}
                        <span style={{fontSize:10,color:"#4a6070",fontStyle:"italic"}}>{c.estado==="en_disputa"?"⚠️ En disputa":""}</span>
                      </div>
                      <Inp placeholder="Nota (opcional)" value={nota[c.id]||""} onChange={(e)=>setNota(prev=>({...prev,[c.id]:e.target.value}))} sx={{marginTop:8,fontSize:11}}/>
                    </div>
                    <div style={{display:"flex",gap:6,flexShrink:0,marginTop:4}}>
                      <Btn v="gh" sx={{fontSize:10,padding:"5px 10px"}} onClick={()=>descartar(c)}>🗑 Descartar</Btn>
                      <Btn v="gh" sx={{fontSize:10,padding:"5px 10px"}} onClick={()=>aprobar(c,false)}>Sin ajuste</Btn>
                      {diff!==0&&<Btn v="g" sx={{fontSize:10,padding:"5px 10px"}} onClick={()=>aprobar(c,true)}>Ajustar stock</Btn>}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
      )}

      {!loading&&tab==="vencidas"&&(
        tfilt.length===0
          ?<Card sx={{padding:24,textAlign:"center"}}><div style={{fontSize:14,color:"#00cc55",fontWeight:700}}>✅ Sin tareas vencidas</div></Card>
          :<div style={{display:"grid",gap:8}}>
            {tfilt.map(t=>{
              const p=getProd(t.product_id);
              return(
                <Card key={t.id} sx={{padding:12}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div>
                      <div style={{fontSize:12,fontWeight:700,color:"#ff9900"}}>{p.name}</div>
                      <div style={{fontSize:10,color:"#4a6070"}}>{t.local_name} · {t.fecha} · turno {t.turno}</div>
                    </div>
                    <span style={{fontSize:10,color:"#ff4444",fontWeight:700}}>NO CONTADO</span>
                  </div>
                </Card>
              );
            })}
          </div>
      )}
    </div>
  );
}
