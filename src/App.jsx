import { useState, useEffect, useRef } from "react";

const COUNTRIES     = ["ARGENTINA","CHILE","PARAGUAY","URUGUAY"];
const VEHICLE_TYPES = ["Sedan","Van","SUV","Camioneta"];
const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const DIAS  = ["Lu","Ma","Mi","Ju","Vi","Sa","Do"];

const C = {
  pageBg:   "#EFEFE7",
  cardBg:   "#ffffff",
  cardBg2:  "#faf9f7",
  inputBg:  "#f5f3ef",
  inputBgBlue: "#efefe7",
  primary:     "#005175",
  primaryDk:   "#003d57",
  primaryLt:   "#3d83a8",
  primaryPale: "#e9e6e0",
  primaryText: "#005175",
  accent:     "#b85c45",
  accentDk:   "#9a4a35",
  accentLt:   "#d4876f",
  accentPale: "#f5e2dc",
  accentText: "#7a3628",
  success:     "#4a8c6a",
  successPale: "#d9f0e5",
  warn:        "#c08a2a",
  warnPale:    "#fdf3dc",
  error:       "#c0392b",
  errorPale:   "#fdecea",
  errorBorder: "rgba(192,57,43,0.4)",
  text:        "#2c2c35",
  textMed:     "#5a5a6e",
  textSoft:    "#8a8a9e",
  textXsoft:   "#b8b8c8",
  border:      "#e2ddd7",
  borderMed:   "#cdc7bf",
  borderBlue:  "#8ab5cc",
};

const fmtDate   = d => d ? d.toLocaleDateString("es-AR",{day:"numeric",month:"long",year:"numeric"}) : "";
const todayDate = () => { const d=new Date(); d.setHours(0,0,0,0); return d; };
const sameDay   = (a,b) => a&&b && a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();

const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Inter:wght@400;500;600;700;800&display=swap');
    *, *::before, *::after { box-sizing:border-box; }
    html, body { margin:0; padding:0; height:100%; background:#D5CFBE; }
    @keyframes float     { from{transform:translateY(0)}  to{transform:translateY(-10px)} }
    @keyframes fadeUp    { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
    @keyframes fadeIn    { from{opacity:0} to{opacity:1} }
    @keyframes slideUp   { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
    @keyframes calIn     { from{opacity:0;transform:translateY(-6px) scale(.98)} to{opacity:1;transform:translateY(0) scale(1)} }
    @keyframes pulse-dot { 0%,100%{opacity:1} 50%{opacity:.35} }
    @keyframes spin-slow { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
    @keyframes pulse-ring{ 0%{transform:scale(1);opacity:.25} 100%{transform:scale(1.65);opacity:0} }
    @keyframes shake     { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-5px)} 40%{transform:translateX(5px)} 60%{transform:translateX(-3px)} 80%{transform:translateX(3px)} }
    @keyframes errorPop  { from{opacity:0;transform:translateY(-3px)} to{opacity:1;transform:translateY(0)} }
    select option { background:#fff; color:${C.text}; }
    ::-webkit-scrollbar { width:4px; }
    ::-webkit-scrollbar-track { background:transparent; }
    ::-webkit-scrollbar-thumb { background:${C.borderMed}; border-radius:4px; }
    input::placeholder, textarea::placeholder { color:${C.textXsoft}; }
  `}</style>
);

// ─── ICONS ────────────────────────────────────────────────────────────────────
const ChevronDown  = ({s=15}) => <svg viewBox="0 0 24 24" fill="none" style={{width:s,height:s}}><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const ChevronLeft  = ()       => <svg viewBox="0 0 24 24" fill="none" style={{width:15,height:15}}><path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const ChevronRight = ()       => <svg viewBox="0 0 24 24" fill="none" style={{width:15,height:15}}><path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const CalIcon      = ()       => <svg viewBox="0 0 24 24" fill="none" style={{width:15,height:15}}><rect x="3" y="4" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.8"/><path d="M3 9h18M8 2v4M16 2v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>;
const PersonIcon   = ({s=17}) => <svg viewBox="0 0 24 24" fill="none" style={{width:s,height:s}}><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8"/><path d="M4 20c0-4 3.582-7 8-7s8 3 8 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>;
const HomeIcon     = ()       => <svg viewBox="0 0 24 24" fill="none" style={{width:17,height:17}}><path d="M3 12L12 4l9 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M5 10v9a1 1 0 001 1h4v-4h4v4h4a1 1 0 001-1v-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>;

// ─── Error message ─────────────────────────────────────────────────────────────
const ErrorMsg = ({msg}) => msg ? (
  <div style={{fontSize:11,color:C.error,fontWeight:600,marginTop:4,
    animation:"errorPop 0.2s ease both",display:"flex",alignItems:"center",gap:4}}>
    <span>⚠</span> {msg}
  </div>
) : null;

// ─── CALENDAR PICKER ──────────────────────────────────────────────────────────
function CalendarPicker({ value, onChange, minDate, hasError }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(()=>{ const d=value||minDate||new Date(); return {year:d.getFullYear(),month:d.getMonth()}; });
  const ref = useRef(null);
  useEffect(()=>{
    const h = e => { if(ref.current&&!ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown",h);
    return ()=>document.removeEventListener("mousedown",h);
  },[]);
  const prevMonth = ()=>setView(v=>{ const d=new Date(v.year,v.month-1,1); return {year:d.getFullYear(),month:d.getMonth()}; });
  const nextMonth = ()=>setView(v=>{ const d=new Date(v.year,v.month+1,1); return {year:d.getFullYear(),month:d.getMonth()}; });
  const firstDay = new Date(view.year,view.month,1);
  const lastDay  = new Date(view.year,view.month+1,0);
  const startDow = (firstDay.getDay()+6)%7;
  const days = [];
  for(let i=0;i<startDow;i++) days.push(null);
  for(let d=1;d<=lastDay.getDate();d++) days.push(new Date(view.year,view.month,d));
  const select = d => { if(!d) return; if(minDate&&d<minDate) return; onChange(d); setOpen(false); };
  return (
    <div ref={ref} style={{position:"relative",width:"100%"}}>
      <button onClick={()=>setOpen(o=>!o)} style={{
        width:"100%",
        background: hasError ? C.errorPale : open ? C.primaryPale : C.inputBgBlue,
        border:`1.5px solid ${hasError ? C.errorBorder : open ? C.primary : C.borderBlue}`,
        borderRadius:10,padding:"9px 13px",
        color: value?C.primaryText:C.textXsoft,
        fontSize:14,outline:"none",cursor:"pointer",
        display:"flex",alignItems:"center",justifyContent:"space-between",
        transition:"all 0.18s",fontFamily:"'Inter',system-ui,sans-serif",
      }}>
        <span style={{fontWeight:value?500:400}}>{value?fmtDate(value):"Seleccionar fecha..."}</span>
        <span style={{color:C.primaryLt}}><CalIcon/></span>
      </button>
      {open && (
        <div style={{position:"absolute",top:"calc(100% + 6px)",left:0,right:0,zIndex:200,
          background:C.cardBg,border:`1.5px solid ${C.borderBlue}`,borderRadius:14,padding:"14px 12px 12px",
          boxShadow:"0 16px 48px rgba(74,111,165,0.15), 0 2px 8px rgba(0,0,0,0.06)",animation:"calIn 0.2s ease both"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
            <button onClick={prevMonth} style={{background:C.inputBg,border:`1px solid ${C.border}`,borderRadius:7,
              color:C.textMed,cursor:"pointer",padding:"4px 8px",display:"flex",alignItems:"center"}}><ChevronLeft/></button>
            <span style={{color:C.text,fontSize:13,fontWeight:700,fontFamily:"'Inter',system-ui,sans-serif"}}>
              {MESES[view.month]} {view.year}
            </span>
            <button onClick={nextMonth} style={{background:C.inputBg,border:`1px solid ${C.border}`,borderRadius:7,
              color:C.textMed,cursor:"pointer",padding:"4px 8px",display:"flex",alignItems:"center"}}><ChevronRight/></button>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2,marginBottom:4}}>
            {DIAS.map(d=><div key={d} style={{textAlign:"center",fontSize:10,fontWeight:700,
              color:C.textXsoft,letterSpacing:"0.05em",padding:"2px 0"}}>{d}</div>)}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2}}>
            {days.map((d,i)=>{
              if(!d) return <div key={`e-${i}`}/>;
              const isToday=sameDay(d,todayDate()), isSel=sameDay(d,value), disabled=minDate&&d<minDate;
              return (
                <button key={i} onClick={()=>select(d)} disabled={disabled} style={{
                  border:"none",borderRadius:7,padding:"6px 0",
                  background:isSel?C.primary:isToday?C.primaryPale:"transparent",
                  color:isSel?"#fff":disabled?C.textXsoft:isToday?C.primary:C.textMed,
                  fontSize:12,fontWeight:isSel||isToday?700:400,cursor:disabled?"not-allowed":"pointer",
                  transition:"background 0.12s",outline:isToday&&!isSel?`1.5px solid ${C.primaryLt}`:"none",
                }}>{d.getDate()}</button>
              );
            })}
          </div>
          <div style={{borderTop:`1px solid ${C.border}`,marginTop:10,paddingTop:8,textAlign:"center"}}>
            <button onClick={()=>select(todayDate())} style={{background:"none",border:"none",
              color:C.primary,fontSize:12,fontWeight:600,cursor:"pointer"}}>Hoy</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── CAR ILLUSTRATION ─────────────────────────────────────────────────────────
const Particles = () => (
  <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none"}}>
    {[{x:"10%",y:"15%",s:4,d:3.5,c:"rgba(74,111,165,0.18)"},{x:"85%",y:"10%",s:3,d:5,c:"rgba(184,92,69,0.12)"},
      {x:"90%",y:"55%",s:5,d:4,c:"rgba(74,111,165,0.12)"},{x:"5%",y:"70%",s:3,d:6,c:"rgba(184,92,69,0.1)"},
      {x:"50%",y:"88%",s:4,d:3.2,c:"rgba(74,111,165,0.15)"},{x:"70%",y:"40%",s:3,d:7,c:"rgba(192,138,42,0.1)"},
      {x:"30%",y:"50%",s:2,d:5.5,c:"rgba(74,111,165,0.1)"},{x:"60%",y:"75%",s:4,d:4.5,c:"rgba(74,111,165,0.12)"}
    ].map((p,i)=>(
      <div key={i} style={{position:"absolute",left:p.x,top:p.y,width:p.s,height:p.s,borderRadius:"50%",
        background:p.c,animation:`float ${p.d}s ease-in-out infinite alternate`,animationDelay:`${i*0.5}s`}}/>
    ))}
  </div>
);

// ─── Shared styles ─────────────────────────────────────────────────────────────
const S = {
  wrap:{ minHeight:"100vh",background:`linear-gradient(135deg,#e8e2d8 0%,#EFEFE7 50%,#e6eaf4 100%)`,
    display:"flex",alignItems:"center",justifyContent:"center",padding:20,
    fontFamily:"'Inter',system-ui,sans-serif",position:"relative",overflow:"hidden" },
  bgC1:{ position:"absolute",top:-80,right:-80,width:360,height:360,borderRadius:"50%",
    background:"radial-gradient(circle,rgba(74,111,165,0.1) 0%,transparent 70%)",pointerEvents:"none" },
  bgC2:{ position:"absolute",bottom:-60,left:-60,width:300,height:300,borderRadius:"50%",
    background:"radial-gradient(circle,rgba(184,92,69,0.08) 0%,transparent 70%)",pointerEvents:"none" },
  card:{ width:"100%",maxWidth:420,background:C.cardBg,border:`1px solid ${C.border}`,borderRadius:20,
    overflow:"hidden",boxShadow:"0 20px 60px rgba(74,111,165,0.12), 0 4px 16px rgba(0,0,0,0.06)",
    animation:"slideUp 0.4s ease both" },
  hdrBlue:{ background:`linear-gradient(135deg,${C.primary},${C.primaryDk})`,
    padding:"20px 26px 18px",position:"relative",overflow:"hidden" },
  hdrRed:{ background:`linear-gradient(135deg,${C.accent},${C.accentDk})`,
    padding:"20px 26px 18px",position:"relative",overflow:"hidden" },
  hGlow:{ position:"absolute",top:-40,right:-40,width:160,height:160,
    borderRadius:"50%",background:"rgba(255,255,255,0.08)",pointerEvents:"none" },
  body:{ padding:"20px 24px" },
  label:{ display:"block",fontSize:11,fontWeight:700,letterSpacing:"0.08em",
    textTransform:"uppercase",color:C.textSoft,marginBottom:5 },
  labelBlue:{ display:"block",fontSize:11,fontWeight:700,letterSpacing:"0.08em",
    textTransform:"uppercase",color:C.primary,marginBottom:5 },
  labelError:{ display:"block",fontSize:11,fontWeight:700,letterSpacing:"0.08em",
    textTransform:"uppercase",color:C.error,marginBottom:5 },
  input:{ width:"100%",background:C.inputBg,border:`1.5px solid ${C.border}`,borderRadius:9,
    padding:"9px 13px",color:C.text,fontSize:14,outline:"none",
    transition:"border-color 0.18s, background 0.18s",fontFamily:"'Inter',system-ui,sans-serif" },
  inputBlue:{ width:"100%",background:C.inputBgBlue,border:`1.5px solid ${C.borderBlue}`,borderRadius:9,
    padding:"9px 13px",color:C.primaryText,fontSize:14,outline:"none",fontFamily:"'Inter',system-ui,sans-serif" },
  inputError:{ width:"100%",background:C.errorPale,border:`1.5px solid ${C.errorBorder}`,borderRadius:9,
    padding:"9px 13px",color:C.text,fontSize:14,outline:"none",fontFamily:"'Inter',system-ui,sans-serif",
    animation:"shake 0.35s ease both" },
  textarea:{ width:"100%",background:C.inputBg,border:`1.5px solid ${C.border}`,borderRadius:9,
    padding:"9px 13px",color:C.text,fontSize:14,outline:"none",resize:"none",minHeight:84,
    fontFamily:"'Inter',system-ui,sans-serif" },
  textareaError:{ width:"100%",background:C.errorPale,border:`1.5px solid ${C.errorBorder}`,borderRadius:9,
    padding:"9px 13px",color:C.text,fontSize:14,outline:"none",resize:"none",minHeight:84,
    fontFamily:"'Inter',system-ui,sans-serif",animation:"shake 0.35s ease both" },
  selWrap:{ position:"relative",background:C.inputBg,border:`1.5px solid ${C.border}`,borderRadius:9 },
  sel:{ width:"100%",background:"transparent",border:"none",padding:"9px 34px 9px 13px",color:C.text,
    fontSize:14,outline:"none",appearance:"none",cursor:"pointer",fontFamily:"'Inter',system-ui,sans-serif" },
  selArr:{ position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",color:C.textSoft,pointerEvents:"none" },
  row:{ display:"flex",gap:10,marginBottom:14 },
  col:{ flex:1 },
  divider:{ height:1,background:C.border,margin:"16px 0" },
  secTitle:{ fontSize:10,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",
    color:C.textXsoft,marginBottom:10 },
  userBox:{ background:C.primaryPale,border:`1px solid ${C.borderBlue}`,borderRadius:11,
    padding:"11px 13px",marginBottom:18,display:"flex",alignItems:"center",gap:11 },
  userAvatar:{ width:36,height:36,borderRadius:"50%",
    background:`linear-gradient(135deg,${C.primary},${C.primaryLt})`,
    display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,color:"#fff" },
  btnBlue:{ width:"100%",padding:"12px",background:`linear-gradient(135deg,${C.primary},${C.primaryDk})`,
    border:"none",borderRadius:10,color:"#fff",fontSize:14,fontWeight:700,cursor:"pointer",
    boxShadow:"0 4px 14px rgba(74,111,165,0.3)",letterSpacing:"0.02em",fontFamily:"'Inter',system-ui,sans-serif" },
  btnRed:{ width:"100%",padding:"12px",background:`linear-gradient(135deg,${C.accent},${C.accentDk})`,
    border:"none",borderRadius:10,color:"#fff",fontSize:14,fontWeight:700,cursor:"pointer",
    boxShadow:"0 4px 14px rgba(184,92,69,0.28)",letterSpacing:"0.02em",fontFamily:"'Inter',system-ui,sans-serif" },
  btnGhost:{ flex:1,padding:"10px",background:C.inputBg,border:`1.5px solid ${C.border}`,borderRadius:10,
    color:C.textMed,fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"'Inter',system-ui,sans-serif" },
  statusPending:{ display:"inline-flex",alignItems:"center",gap:5,background:C.warnPale,
    border:`1px solid rgba(192,138,42,0.3)`,borderRadius:20,padding:"4px 11px",color:C.warn,fontSize:12,fontWeight:700 },
};

// ─── Sesión corporativa (provista por SSO/cuenta corporativa en producción) ────
const CORPORATE_SESSION = {
  nombre:     "Erick D. Cirilo Berazain",
  email:      "erick.cirilo@ChurchofJesusChrist.org",
  licencia:   "95383476",
  vtoLic:     "22 abril 2027",
  supervisor: "Leonel Zivic",
  emailSup:   "ZivicLe@ChurchofJesusChrist.org",
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCREEN 1 — SPLASH
// ═══════════════════════════════════════════════════════════════════════════════
function SplashScreen({ onStart, onReturn, user }) {
  const [vis, setVis] = useState(false);
  const [selCountry, setSel] = useState("ARGENTINA");
  useEffect(()=>{ setTimeout(()=>setVis(true),80); },[]);

  return (
    <div style={{minHeight:"100vh",width:"100%",
      background:`linear-gradient(160deg,#e8e2d8 0%,#EFEFE7 40%,#e6eaf4 100%)`,
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"space-between",
      padding:"0 0 44px",position:"relative",overflow:"hidden",fontFamily:"'Inter',system-ui,sans-serif"}}>
      <Particles/>
      {[380,260].map((sz,i)=>(
        <div key={i} style={{position:"absolute",top:-sz*0.28,left:"50%",transform:"translateX(-50%)",
          width:sz,height:sz,borderRadius:"50%",border:`1px solid rgba(74,111,165,0.1)`,
          animation:`pulse-ring 5s ease-out infinite`,animationDelay:`${i*1.2}s`,pointerEvents:"none"}}/>
      ))}

      <div style={{width:"100%",padding:"44px 32px 0",textAlign:"center",
        opacity:vis?1:0,animation:vis?"fadeUp 0.7s ease forwards":"none"}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:7,background:C.primaryPale,
          border:`1px solid ${C.borderBlue}`,borderRadius:20,padding:"5px 14px",marginBottom:18}}>
          <div style={{width:6,height:6,borderRadius:"50%",background:"#5aaa7a",
            boxShadow:"0 0 6px rgba(90,170,122,0.5)",animation:"pulse-dot 1.8s infinite"}}/>
          <span style={{color:C.primaryText,fontSize:11,fontWeight:700,
            letterSpacing:"0.12em",textTransform:"uppercase"}}>Area SAS · División Flota</span>
        </div>
        <h1 style={{fontFamily:"'Libre Baskerville',Georgia,serif",fontSize:31,fontWeight:800,
          margin:0,color:C.text,lineHeight:1.15,letterSpacing:"-0.02em"}}>
          Solicitud de<br/><span style={{color:C.primary}}>Vehículos</span>{" "}
          <span style={{color:C.accent}}>de Flota</span>
        </h1>
        {/* User chip */}
        <div style={{display:"inline-flex",alignItems:"center",gap:8,marginTop:14,
          background:C.cardBg,border:`1px solid ${C.border}`,borderRadius:20,
          padding:"5px 14px 5px 6px",boxShadow:"0 2px 8px rgba(0,0,0,0.06)"}}>
          <div style={{width:24,height:24,borderRadius:"50%",
            background:`linear-gradient(135deg,${C.primary},${C.primaryLt})`,
            display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",flexShrink:0}}>
            <PersonIcon s={13}/>
          </div>
          <span style={{color:C.textMed,fontSize:12,fontWeight:600}}>{user.nombre}</span>
        </div>
      </div>

      <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",
        padding:"20px 28px 8px",position:"relative",width:"100%",
        opacity:vis?1:0,animation:vis?"fadeIn 0.9s 0.25s ease both":"none"}}>
        <div style={{display:"flex",justifyContent:"center",alignItems:"center",padding:"4px 0 0"
        }}>
          <div style={{
            width:"100%",maxWidth:340,borderRadius:18,overflow:"hidden",position:"relative",
          }}>
            <img
              src="data:image/png;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/2wBDAQUFBQcGBw4ICA4eFBEUHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCAJbAyADASIAAhEBAxEB/8QAHQAAAAcBAQEAAAAAAAAAAAAAAAECAwQFBgcICf/EAFcQAAEDAgQDBAcEBQkFBQYFBQEAAgMEEQUSITEGQVEHEyJhFDJScYGRoRVCYrEIIzNTwRZDcoKSorLR8CRjwuHxFzRzk9IlJlSDo7MnNTZEdDdFVWXD/8QAGgEAAwEBAQEAAAAAAAAAAAAAAAECAwQFBv/EACoRAAICAgICAQQCAwEBAQAAAAABAhEDEiExBBNBFCIyUQVhIzNCFXGB/9oADAMBAAIRAxEAPwCsqqJkkRAashj+DsmY9jme5dBcwdFAxCjbK0kDVe+zknGzgGP4XNQzEhv6tJ4dxiTDqtmckw31AXUuIcEE0LszL38ly3H8JkoJnENuwlZtUczjqzptLPFV0zZoHBzXC6j1UTuiwPC+OS4bO2N7iYXHUHkumQOhraVs0Lg4EX05KlIcJbFBO0jSyhuFjsryrp7X8NlWTx5Xf8iqKkjU9n2MPlcMArX5o3k+hlx0Y4kksvyB5D2r+0ul4JV078lDijnOido2TLcDycOfv3XBow5rw5hLSDoRyXU+G8Wm4gwoyBwbitM0CZn71t7CUeZ0v5689GnQRR1bA8NdhNU2WlLH00zgQ9p1/wAls6asqqypp4oonWjcS4nTW1rWXJ+GuI58NifSSRCeCR1ww75juBfSx6LW4NxHBE+IwWjtciNoFieZ1B5LPJGyqOqvvlF97KOSbpyGQTUkMzdQ+NrvmERFl5snzRfY3ZGEEaSYmNokaJBIgoijKIpgEggggYblBqvVU5yhVf7MlNMCqq91nMY++tFUnwrNYudHKkOjHYru5ZrFHWDlo8U3cs3ijS7MAtU6H2ZTFfvrM14PdFajFI3eLRZ6sZdmWy0UjOSKbKbbJGVTDCb7JPcnkrU7MXGyPZCyeMRQ7tNOxUM2S2NPRKDNU/EwG3JMErG2sN082I80/HDciwU6no7gE/JZTml2bRgV7IbpxsD7K3ZRaaMTooz7CxlnSNI4mU7IJLjwqbQwP74eFTGUZv6inUVGQ8OyrN5VI0WNonYfGWMaVosPvZhVTSM02V1QNs1qtMUlRrOGv2rV0XCPuLnXDpyyNXQsJfqzRKRKRpKbe6sYTsq2lI0VhAVzvs0iTI9glJLNglIfJYpJQSbp9AKulXTJcAUecIQDyCQ14SswQKg0EWZIc5MqhTnJp0iJ79FFkksFLlQD7nhNukF1FdM2+pTbpmnYqdhk9sgKcD7qujlBOhUiGXYIUqAnMcnWlRWOuE6xypSsB1BAIJbABJkfYIE2CYlfySboApZFGmmtsiqX6XVVV1QZuVLdDSJ7qh52NkbJnHc3WfkxAB3rJ2Ctzmwdqo3Ko0UcgKfjdqFSQVJBF9VYwS3A6JpgWTTolNKiRyFPsdsqskfQSM6GdFgLKQ9E5yRI7RS3YxMhTL3IpJFGkkUjHHyKK+QXSJpVDlqGX9ZJyodFhHLqpcEl7aKhjqW5tHKwpZjca7oUrE0XMbk806KBHL5hPMlFtwtUxNEse5FdMd57kfeDqEuxD4QzeSYMg6ou9HVA0iWHIZlC73zQ77zQ5ASsyBdoovfeaIzabqR9D7naptztky6bXdNGbzVJh0eXC66Q8aKHRVIm+9yUzkveOUiVMDZWlrhuslxLw7HUQvysW0ebpqWMPBBF1LJlDZHnrHcJloJ3eE5bqy4M4gkw6qZTTOPozzYc8n/JdV4jwCnr6RzXxNd8Fx7ijAqjCKgnKXRX0PRSYODx8o6naKpjEsVnAi+iraukzXsNFmuA+JO5cMPrH2ZoI3E/Rb50bJm54yNVSZcZJoy80BZ93ZS8AxGqwjE4q6kdaRh8QOz282nyKnVVGTfwqA+ncw+qrbKo7bRUtPjGEQ41hjM8E4u5nOJ/Nh8wmm08rX2ia5sg2Cy3YxxRHw/jjKHEnf8AsyscGTXP7N3KQe7n5X8l3/EuE4Zz30Ng4ai3+aylIZO7OauoquHAypY4PieWXdzCv5BqqThuppsPrW8OSStNb6K2sLeZa5zmjXnqw/RXb9152T8gG3JKU5JUMYlA7IIHZUSNO3SSlO3SSmAaA3QQQAo+qoNX+yKmP2UGsP6ooGirqz4Cszi7tHLR1bvAszi7tHJjXJkcU3cqCtYSC4DdX2IkOe4KqnHKye5ooWZnEYbtPhWdrKU5iQ3RbKuiuCQNCqarg0NmqHmobxmYNKbovRHdFb9wb7pwU5tsj3Mj1FJ6J5JmWmsTotCaYkWSH0dxqFcc39ieG+jPNgF/VUmngbf1VZto7H1FJp6UD7qbz/2EcLTIlLTAkeFWtNSt00T1LTC48KtaanGhyrky57OiGOiJFSNI9VLFGOito4QAPClGEAbLjllkb6op20Yvz+SehgynQKaW67JcbEe2RLigQQi2ysKcZcoTETdApMfrBehgyNx5MJxNFgJ/WsXQcHd6q5zgTv1rF0DB3eqtW7MTUUxKs4eSqaU3VtT8lmaxJseyccm49kt2yCxDnWTTnJUhUWRyG6Acc9AyBRJJLFNOmKQFi2ZLEtwVVioGwKW2dAFkJCkOk0UVs2iQ+VTYEiSXQqBUT8kU82m6qK6sDASHKJMaVj9TVlpNiohr8p9dUldiXhLsyqJMU1vmWEsjXRtGBuaauzEeNWlNPcA7rn2HYj4wc11oaKvLiMrlUJ2TKBroptFJjfcXVFTVLiBqp0U/nZa7UZlqHpWfS1lXtmNt0vvzbdFgSnvUSeTySHz25qJPUa7osYiuqCGG5Assvi1dlaSXKZi9WbOGZYrGKtxebu+CynM0jElSYld2jrKbh+Ig2u7ULIulJO6ep6rJbUhYOZosZvqauzSaOVtSVjtPF8Fz+jxCxBJv7leUOJA2Oa6pZCZQNxBU3A1UuOYHms1SVjXNFnaqfDU+a1WSzOi673z+qV3vuVR6SOqV6SOqe6CizM3n9U3JNpuq81I6pElSLbpboaRKklP+iok89gos1UBzVbWYgxjSXOWc8g0idU1PuVTVVYzWuFWV2KszENequevufWKxlks0jE0lNVDvNVd0NQNLlc/irvG3xc1fYfXat8SqGShSibaKZptqpDJRos3T1gNtVPhqgRqV0RyGbiXIlbbdF3zeqrDUjqkGpHX6p70Ki0M7RzRd+1VXpQ6/VD0pvX6o3Ci078Id+FVelNQ9JCTkgotO9HVAyg81W+kBD0hDlQUT3SDqmHVDRzUWacW9bkq6ars7dL2D1PJODYoaap9Hc/8AVnxROO5HQ+7ZbOjqmTsBvquK4ZiRmiEZdeSLxMPXyW24UxxrhledRuLr6JujzYZVJWbmRpOoSGkc0KWdk8YLTe6VOwgZmhBsmBttVVY3hFNiNK5kkLHacxupvedUO+CCZqzhfGHDFVgNWZoQ51K4+F9rAe9aLs+4mbPEMOrZLVA9Qn7y6VX0tNXU74J42uY8WIIXG+M+F6vAq30ukzejh2Zrx9xT0YqLi7OqPjD2bKJNTXvdqouBuJYsRp2UtQ7LUMaM1/vDqFs+7Y9t22I6hWjZNSVozMkbo3226FeluwLit2O8PfYdVKJK7DWeA+3ALAf2dB7iOYK8/wBdR+EkBSuBsequGOKKTFqUZnwP8TL2D27Fp8iLqJq0I6/+kLJX8N1vDfHeFktfh9Q6lqQ3d8b/ABNB/CC1497wukcJcQ0PE+A02LUJ8MrbvZe5Y7m0pHFeGYdx5wFVYdEWvpMYpL00p2Y+wcxx82uDTbysvM/6P3HdRwlxDNgeMl0NK6c09VE52kErSQT87ghcco3yTdOj1c5JSg4PjDwQWuFwRzCQSAudo0CukFyBKQ46KyQnHVE7kkOfqgX7BAkh246oiQkDXmgUrKDkf4SAq6sJ7si6lzOsFXVjvAUBRV1jzlOqzGMyEZtVf1ztCspjcvrKJzouK5M/WSXlKgzOuU5UyfrXKM94C5Z5WdMURqkZmkKtqmARlWUrr3UOcAtddZrI2+S3EpsozbJ+JgPJLEYun4oxpotHOidRtkIPJOGlFtlMgiB5KWynbobLnyZ2uikqKU0pB0anoqbbRWxpxyARtpwOSj6i/kpRIcEFjsp0TLW0RsjAOycaLJeyylEWGlFKNEoO0TcztErsZHkNnI4iEzM/xJIfbdUkRJosWOHVPROBcFWtkT0MviC9LB0c8zTYVIGSNcdrrfYHO05dVzLD5wMvvW4wGpsGjMt7Odm+pJW6FWtM/bVZqhmvbXdXdLLoFHZrEuI3+aDnm26hRzeaN8ospuih6R6iTSWG6KWYWUCpnHVFg3Queex3CiyVXmolXUga3VXUVwbu5TsNcl36SUuOqN1l3Ypr66UzE/xqdh0a1tSLb2TctXYblZn7T09dMT4np6ynYaiXmIV1o/WKzeIYk5ziDcKFX4me7Pi+qo6iqe91826ynKzeEB+urHPedSFA9IcTo5Nyy3Kj5tVhI6YxLairCx41WlwqubcG6wzJLWKssPrC0jVOMqM5ROk0leLAXVnBVggarAUmIat8St6TEQQ3xLVTMZQNmypHVKNSLbrNR4h+IfNLOIabj5qtydS8lqmgHVVtZXNaCcyq6rEi0HUfNU9fiJ7s+IfNDmNQJOK17bO1WUrp+8eTyR19cXlzc1lWvlJ+8sZOzWMaHs+qWx+qiB55pxr/ACWUmbJE+KXKQQVNp6wMIVM1xunWPWbnQnGzXUOJtIALrFWsOJnKPF9VhIpsrgQpba4gblUspm4G3ZiZtui+09NXLEPxF49VxHxTL8Tl9sqlkFojdOxVt9XpuTFQR4XXWDdicl/WKbdicvtlHsHobWoxQ9VRYjibnOc0FUEtfK7+cUWSd17lxJKmU7Go0WklW/qmH1TzzKrzI7qUnO72isrKSLKOqeHDxK3oa8tsb3WXEhB3un4py06GyqMhOJvKXEx4bOVjBibSBrb4rAU9bYi6mMxKwstlMnQ3gxEW9dMy4k32wsX9pnzUeXEz5pvIHrNq/E2/vEG4m3bvFhXYifNGzEiDzQplek3rcQHtp1le2/rhYZmJ2CeZifmnuT6zcitb7YSvTW29cLEtxW3/AFS/tXS38Ub2HrNXVV7QPXCqK3EgQWh6oqnErj/mq2Wuu7dQ8hSxnk+lhnilbIGm4Oyt4qqSjqmEaNlGce/mtXNS4NUszRSNYT5rLY7TNDHiO5MZuCvrT51w9auzb8N45cNBd7wtxS1EdRCCCDouB4ViD43Ah1iuj8I4+zM1krtCg1xZVJGsqY8jrjZQ5JCDaytrR1EWZtiCFW1sBYdtEGw02bqk10cVbSup5mtc1wsQQoz8wcQibKQdUCcTlfFWC1fDOIito8zYS64cD6p6LoPBXENPi9GCzwyNAD2X2KmYrSQYlSOp6iMPYQQQVymQVnCXEOdgIZfW33m9Pek2ZVodumjzR7KkradzHl7dlM4axaDFcNZURPDgRqOYUuthDmGw0KRpF2jr/wCjdxS2twubhOtqP1rHGWiB5HdzB+dveuG/pL4X/JftuqKqCPuafGII8QAG2dxLJPiXsc7+sl4HX1OA49T1tNIWSxyBzHdCNQukfpR8Mu427NaDj7CryVGFxg1EbNM1NJY363a76F19lnKNS2/Znljxa7Refo9ceMxnBm8PVcuarpWXgc46yR/8l1CapDRsvCXZjxNV4Pi9LXUsmSendcfi8j5L25wriFLxPw7S4zRODop2AvaPuP5t+CwyYqdlQnsrH3Vv4kj0z8QUh+HNJ9WyT9lt5BYF0MelNvcuultqGONrpYwz8KV9nAfdQwoITN6pffNReguA5pBpnjYLN9jQU0l9lW1j/AVMnhlDDZVNdHUtaRkJQ2Mra1/hKyWNv9ZaHEDO1pzRyfJZXFHuJcHMcPeokrNIFBO67yVHedVKmaLnzTOS5XPOJvFoiPBuUxMPCfcpz47EqLNH4SsUaNkEN1UiFoSWt8lIgGoVXwKyTTM8lNYzQaJqlaLBT42iwXFldMuxoR+SV3Q6J8AdEqy53KhpkUstyCbczoFLeBZMOstcchsZco850snn7qPNuumCIcqIc7vEmg8pU3rFMi2uq6IwMnKx9rynYpDmUVvJOResF341UTGci7oZDYe9a7B5ywMN1jKHYLTYcSIwrMzd0FZ4W6q8pqzQeILF0MxDWq1p6g23SKRqmVn4gjfWG26zvpRbzTM1e61hdTQJl7U19rqqrcQPUKnqa55uLlV09RK4+umOyzq8TJJFwqipryTqmHlxOpJTT23OyzcbLUkKdWao21tkgQtI1alinB2YSp0Y9kE+uKZmqyRupAoyb+BF6AT9wqdGyo5EitmnzeajSS8lbyYY87RkpiTCn29QqHjZsssSpL8xRXtsp8uHSt2aoxoJ+izeJ/Bos8RgPuU5G4g3CM0c/slKFLOD6hS9chvLEkw1DhbVTKetewjUqsEE9v2T/klCKoA/Zv8Akk4SRDyRZesxJ1x4kqTEnW9ZUWSp/dv+SMsqSNY3/JFNgqZY1OIvIOqr5aqR9wTokGGoO7HJJp5/3bkNMrhDcj9dUg6pzuJv3bkO4m/dlSUmNt5pwI2wTfuylCKT2CspFBt5pwHQJGUjcJQIWMiw+80Q7zyTaB2SF2KdIbJl8hKN6YkVITBJIU055KD00VaXAhzMUMxTOdDOlQD10LpsOvySgs2ikhd0pm6Qls3SEO5koOJ5lN2ultvzVqVDSBd3VDVKsgU1I0URDiQmy8jmlSKO8qrLoc74jmh35v6yiuemy5UZ0WLKi+5KUanXmq1ryDul94Uhommov1SDIOpUbvClB10mOkeY4sSnjaGtJ+akMxSV2khNioVXSTUrvG3TqmgV9Wm/k+NaaJQls+7evJW2GYi6FzXB2qz5NinWSWVolNxdo7Zwbj7ZGNjkfcHTVaurjD2XGoOoXCOHsUdBK0Z7LsnDWJsraBgc7xWsqPQxZFOI1UQkXNtlCeLFXlVEbkgKtqY7C4CDVshl5AWf4xwlmJ4eS1o75mrT1Whc23JNOsQQQkyJRtUc04HxqXBcT9HqHO7ous4eyuyUsramnD2kFrhcark3HeCCOY4hTsABv3gA381oezDHhUwnD53frYgLEn1h1SMoS1erNLi8F2ZxuF279HTF2YvwzWcN4kBNEwGJ4ds6OS5Gm2+c/FchrmAsJPMK67HMUfgvHlJGXERVoNO7p4j4f72X5lTJWqNpc8HG+1zhKp7O+06vwV+b0djxLSut68D9Wn4ag+YK7d+itxs2DFTw/Vy2pcQ1judpgNB8Rp8ltf0s+BP5Y9nLOJMPjvi+BsdI6zbukgsO9b8LZh7iOa8j8IYpNRVsL45XRuY+7SDYtPI/ArO940ckX65UfRt8NztayIRKj7LeJoeL+CaHFwWmpDO5q2j7szR4vgbgjyIWlI1XBJOMqZ3w5Vkfuyh3RUnKhlQ+jSiN3SHcM9lScqGVQ+RaEN1LG7ko8tA0/daVaZEMnkmJqjPVeFRyMs6Jtvcqet4XppwbxN18ltXRXTT4EA1RynE+CYXFwDMp5ELM4jwZUwOJie7fmu6y07XDxNBUOooIpGZbD5KXGwUmjzvX4TXUziHRE252VTUNczRwIPmvQ2IYHDICHRAg+SyuM8GU04c4Ri/kEvXEPY/k49Tx95IG7q8oMIL25rK5q+D5aWozQh1lOw2jmpnBsrVnPGWplZT4QQNlLZhZFvCtPT08R5KUKOMgaLnlg2KeQyH2WfZSjhenqrWuomgXDQm5KUW9Wyn6VE+1oyEuGEfdUZ+GH2StlJTaer9VHdS6+qrh4q+Re5/JkX4WfZUZ+Fm/qrauonO9VqQcMkOtlvHAl0TLKYCfCzc+FRHYY7WwXRHYLI83vZI+wOtito4yXkOcvoJQdEcVFIHahdF/k/FzaEbMBhab5AfitoqiN7MfRwHQWPwWgoInZWgDZaCkwmnaWgMaPgrSno4Y7ZY2/JUKynpo5BG2zVNhjmyDRXEUEengHyUiOFh+6EhplIIJj1RGilI9ZaDuY/ZCHcs6JUFmcdhz3amxSThbRYusVo3U4vompKfbZNRCyjGGRdAnG4bCPuhWvcAckO5T1BtlfHQQ+wFJjooBvGE/kA5JbNDqholCI6Gn08CkR0FPf1Alx20UmMhDKbG2YfT2/ZhA4dTn+bb8lNjsU61oHJQ0UU8mEQP+40fBMOwOEahrPktDYJBaEqoLM2/BYgf2bPkkfY8fsM+S0ZYDySe7FxonqG7ZnvseP2G/JD7Hi9hnyWjEI6BAQi6TgCmZ77Hj9hnySjg8Y+4z5LQiAdEoQBZvGi/Y/gzX2PH+7Z8kPseL2GfJaYQDoj7gdEvWhrI/kyzsGi5sb8kiTCI2tuI2n4LWejjk0IjALbBDwxD2sxjsKZ+5HyTE2FMt+xHyW2NOPZamZKZh9ZgUvDEftl+zBT4WwG3cj5KJJhjAP2X0XQpKKEn1QmnUEJ+41S/HiUs8jnMmGgnSMhQqigmaTkaSF080MXsNSHYXEfut+Syl4qfRS8iRyiaCZgu+MgKJJccl1aswSKSMgMaVT1vDUZiNox8lk/GkjeGZPs55IdE0dVrK7hzJFdosVVTYNO3ZT63E19kSnKJSpqGoa8tLDooxaWuLXCxCyY9kBKTdkpqzkWODdORptqcjUAPNS+SQzdL5IKSDKQUs7aptyNik6G5Cokp0UmRuuijyRvP3VpGVjlOiO4povT8kEnRINLJ1W65MXMbzpYcltpJE/FS+2E1Ee6XZHaU625CmR0jNNFKZTR22R6pSD2xOHz0VFjFJlc7u5PaOqwWL4fNh1W6CZuW+rT1HIrpuIYdHVtdV4ZK0SbuivYE+Sz9c+nxejko8Q/U1bP2EnNruYPkdl9S40fNTgqMJzRg2RzxS0874JW2ew2KQoMHEkQyuYbt0W64Ixp8LmRl+5WAarbBZ+7kABsRqqQQk4y4O+0dQKinDjYnqm6qMFpICzfCOLNMLWSOvyWoc/O2yps9BStFRI21wVEkGqsa6MgFw+Kq5XIKbGK+mZU0r4XNBBC5pMyq4c4iZUA/qs3LmOi6aH66ql4vwpuI4c4NaO9Zq0+aRjkj/ANLs2OEVjMUwiKpYQczbqPI4xzse0lsjDeNwOx/6rEdkmMOhqHYPUuI1IaDyW+xSDKSbW5hFWWpbI9ZcF4nT45w7RVrwHR11MDPEdmvIyvb7rgrwb2ycJS8A9qGJ4KIyym7zvqQ8nQOJyfIafBepOwHHc3Dk9I5xz0b3ZbnYHX87rMfprcMsxbgzB+N6Zn6+if6LWFo1MT/VPwdb+0sV9s6Mc8bVlJ+ilxoyg4jGFVMuWjxRghfc7TAeB3x1b8R0XqlzrFfN/s/xOWixVkbJSxxtld0I1B+dl734G4kj4m4Qw7F2uDpJI8s49mVujx7ri496jyYf9I08ef2mpzow66re/Hmj9JHmuVI6dyyulAqtFQL80ttSPNCQtywuOiP4KE2ovtdGJ79UmgUrJd0RF0wJBdKEoshodhyMHRMSRgp8yApBeEUFkOSPyUaWBrhqLKye0FMPZfkiqIaspamhifo5o15qqqcMhDrFu3ktRLBfko8kNxZzboaslNoy5ogw2a2yGVzDYj4q/fCz2VHkpW39XQpaA5WVQsUsQ5t1ImpBe7RYpLSWaPCFElyGxTtP3UfozfZCd71nmj71nmroVjQhYPuhDum+yEsTM6n5IjMwjcpqIDEsbRbwhMPjb0AT807COahyTs81aiAl7Gk7JLY29E2+oZfmkioZ5ooCXEAHXUyG11VsqGXG6ksqWWG6KAtI8tk8NlVNqmeaV6YALXKVDLTMgHBVZrm+aaNeL6EhCRXZdEpt7lTOxIDd5TMmKMA1eUwLp7gmXygKlfijbXzlQ5sYaPvlOhNmjM8Y3KSKqPqslLjbWn1lHOOMO7rIasRuG1kd91JhrI9NVz0Y/Bf9on48fgt+2A95RqNHRWVkZG6djrWg2uueMx+K+lQz5qRFj7L/APeW/NJxHZ0D0tiHpDSNNVi4scabfr2lSW4yCNJL+5LUWxqu9N0rvPJZmPE82ucp+PES4gZ7J0DdGibJfknWG9lSQ1mbQvCnQVLSB4gpfIixalNURkzfbTzZG29cfNKh2PfBAprvG+2Pmh3jfbRQ7HbIBIa8JWYIAS4Domnt8k6UTrJUJuhhzPL6pGTyUghJGiKDYY7vyR90nrI7JtDsjGA8kxNESy1lYhoKMxXGwUyRalZnKmlzNILVWVGHj2Vr304vcBMuowTfIFjKCZSnRiJ6JuoMYVXV4TC95d3bbroE9A25OVV1VhzXXLRYrKWCLNo5Wc6qMFYJCW3aFX1OGyMJym66BVUDm3u26rKikBJGVYT8e+jaOb9mMFNKN2pYgkH3VqW0UbneJqdbQw8mrB+NIt54oy8cEhPqqU2ikNrhaD0SIDRgTT4gDoLJfTSQ/cVLaBx9ZOihit4hdTyLJBIVx8f9oTzMhGjgGzUh1Owcgpj3AclGmeto4EQ8rIskLOg+SYfCzyUmRwKiyPW8MCIeUacwA7IwEh8gBSHTN5FbxwIl5LJTCLhPMOigNnZzKUKhvJ1losCJczzbgnENVRStcXXHNW3EcbcUoftWhZllYLzMHMdVkpqOohbmcw2U3A8anw2XK5oliOj2nmOi9Juzx1P4ZCxCoNSyOR4BeBlLubhyv+Shq74goIgwYlh7s1DM7Qn+bfuWFUilki27qVREtkaQeait3UiA2CaMpGvwOu7lzQTpddBwbEhJG1j3XHIrklFKbCxWowPETHla52h2KqjrwZPhnSXta9vI3VRXwBr9BZOYZXNlYGudvsVMljbI2x16FJHZ2Zqqd3dyoE9U62p0VnisJbmFlQ1VwmQzL4m9+G8RRV8JyguDjb6rsUE7cSwaKrjIOdguehXHOJWuewOAvl1K3PZLiXpeDz0D3kvi8Q9235ITMMcqm0dd/RzxNtPxucLlNm10EkQb+MDMD/dI+K7Rxlw2ziTs/wAf4bkyuFRTyNhzD1XW0XmDhyvkwHi6jxIAF1NUNkAO2hB/gvXjamKKujLX3jqG52G27SAQfquea+6zWUbPmflqMNxR8MzTHPTymORp+64GxHzBXrX9F/iP0ltRg0riPSY/SIru0D2AB4+Isf6q4x+lXwo/hjtarKiOMto8WBrIXWsCSbPHz1t+IIuw3iKTBscoK173ZYJwXAc2bOHxBVv740c2NuEtT2m6Q3RGQhJflIa9hBa4BzSNiCNCiOy5WqOwW2YpYmKj21SgCpolklsxB3snWyuPNQwFIj2CGh3RKZIU615TEYTzQpHYvOUM5Sg26GRFBYA7yRGx5IWRgc0MG6CyXSO412T4PklZQVLRSZCkp26ktUV8AvqLK3LQUh0TSLWT2E1ZTuhbbKRdRaik0NtQrqSmsb2umnxC1rITE1RlauB7HEgKDLMWb3WprKdrgfCs/iVMADYWIVoiiqnr2s5lR34o22/1TGJU8jWEjW6xOOYlNQue94Nh0VpDSNrLibddfqokuJC25+a5tJxRIR4L3TJx+tlOjrKqA6M/Emk7/VEMRZzfb3lc3diFXIfFM4e5JM87hZ0ryPemkU0dMbilONfSGH+uEZx6jYLOqGD+uuascepKXlvySoVHQn8TUDT/AN4B91ymJeLKEfzjz7mlYMNtyR5VNCNpLxhR20bOfoocvGDCbRwz/MLKubfkkhtkyjSScWPJuI5PiVGfxZUH1YdfxFUTmlNkaptUBdTcTVsh9RgUeTHKx/NoVcRpumrKkBOkxOqfvIAmjVzO3kPzUWxulxtJQNokNmed3H5p1j3E6uPzTMbNdApMcZ3TsGh2MnqU/GXW3KRGw9E+xiHyIUySRuz3D4qZTVdU0+GZ3zUXJYJ6MZeSFySWlPXVYFu9d81Y02L1LbB1jZVNM0OaDZWFPG1xFwpYmi+oMVzAFx1V7RVd7HNdZqgo7uvltdXVFTPDwBa1lFEtmihlDgCFIZILKqp2SsG4U2JxIuUh2Ss6WDqmWlONOyVDskRnROtJTDCpMYukFh2KSQeiktaLbJYZ5JN0Mglp6JBafcrMxaHQKO6FIVESxG5SwlvjI5JrKUxodbunWaphqdYdQgaYvuweSBj0TjQnA3RQU3RCfFfko00DXDUWKtXN8kw+LyUlKRRVlGHMNgqSsw92pstjKy42VfVQFzDYao1sW5iZ6WRhJATdpGjxN0V9WQuaSbKve0dFWgtyBnGx0SJMtrgqTPC0+Sr6hkseo1CPVZftobmNtgosk2VKkm5EKBVvGUkI9Y1ksdkqmjcqHUVcYVdXVJj58lVzYgLeuFccYb2XE9aBs6ygzV1x611VvrGuOpTYl6LSMaE5UWJq79fmk+k+9QA5xOqMAlaJCTsnek36o/SPJRWsJtdOZFQzLvoOGKwd3HURA+9VGI8DUVSXOpZoxfUEHdcwFVUtN2SFvuUuDHcVhYGsqn6eZWxwLLF/kjbN4VqMOppoaj9ZQ1AyyhouW+y4eYNj8Fz2vpJ6CslpKlmSWN1iOvQjyIsVf0vGGJhojqJTIwe1qm8cnhxqlbVtyNqqdoa6w/aR/wCYP0J6BImWnwUDd1Ih9UKO1SIPVCcTB9k2nu0Aq1oJdhdUzHaKZSyZSFpReORuMGqSWNGbULW0U4kYADqAubYZUlr2kFa/Ca9l23NlB345cFpiUIewuAv1WSxSFzSbBbfwyx6aghUmL0eZhIbshFM59i8TnMdpuEns1xAYdxPFHI6zJHZbctVb4jTEAgt2WNqS6ixdsjfCWuBCDmmtZbHbMYiDKuJ453sV6E4Pxj0vs84exBriZaQmlkPMFu39231Xnds5xHA6epveTIHX6LqHZPXvk7Pcfw5z7ehzwVkfuce7d9A1RM3T4sL9MnAI8b7NKHiWCMPmwmoGewue6kIafkcp9y8t8E1UkOKsiB0zfJe4Jaen4m7O8XwWqa2WKpo3xkO5XaQPivCWCtfRcRMhlH6yGo7uRvRwJBH0RHg5p8Ts95dmeInFuAsKqHPzyRRejSO5lzDYX88uU/FaFcw/R2xBk2F4lhbXk5HtqGNPmMp/wtXUHGy5pqpM3T4CAS2hENU40X2UgwACyei2SLHonGbIGPx7J1iZZunAbBSOx9rvJKTAdqnWuulQCkEd0LpdAGgN0EEPkqxfIIJCCVDUqFEJiVl9U6TZC90JUHBAnivyUGrpY5RZzQFdyNB5KNPAdwE0woxWK4cW3sLhY/GMGjqM2ZjTpzC63NT3BDmghUeJ4VGQXNbY+SpSI6PP/EHC7onOkgZbyCy5ZNBLkkaRZegMSwwa3juCsVxJwvFPG6RsYuOg1V7UBz2KQGykxG6Zr8OqMPf4/FHfQ9PeipZW3Auqs0RYRDUKQ1oUeI6hSGnROhNB5R0Qy+SUgkCVjRYOiRk8lIISbIGR3s8k2W25KU4Jp7dNkwI5TbhZPv3TT0xDadjCaT0eyAJEIu5ToWaqJS+sPerKBvNAC2MFtktrLck4xtwlZRY6JN0JsbslsCSd0piYidS/swrCiPjCr6b9mplI4CQXUkSNZhjQcqvKOId4L9FQYZLbL7lo6I3LXdQpkQWMVOwtGiU6nyjQWT8Hqp9oBGoWbdAVpaRuEpSaqKzbgKOEKVlDrN1Lg5KGzcKZFpZU2BLjI0TzFFY4J1r9Fm1ZadEjSyaICPPok50iuGNPaFGkFipbimJhdWS3RHulsempN7hIa+3JAmyxhenmm6gRSWspMUg0UtWUmS8oITbmaI2u0S8w6KR2RZI/LRQ549FZu15KPLHfSydiZQ1kOa5sqSupSCXNHwWsng8J0VVVU5JIWiZmzLOJvYhIc0EWKtqugJJcBYpqKly+uAqTIcjPVtIHXLW2Ko8QoqoAkDwroQpI3A6Jmow5rmm1j5JkrI0ckrKKocSHFVc+Fu3XW6zBGvaTkCoa7AXgktCa4NY5DnMlHLEdRojYzWy1tVhjowWvZ9FVzYeA4kCyZpdlY1myca3yUh1M9p2RBvLmqNE6EsZoNE7k8ktrRpol5fJUF2cGkwRzPWYoc+DkPNguw5cGqyGZob+RUep4dpJgXQ5Sujs5Xgi+jilTRSROPhJCapnvgmvytY6rrNVwwwFzjGNPJY/HcAhYXOje1jxy2ukYzxOKtGTkBEh28rJ+PYJqdjo5Cx41Gici9UJJGD6JHNOsdYqMXXKW1wAWliTotqWQgggq9wypILTdZimfawuraiksWm6TR1Y5nRsEqQ8Na4300VhUwB4JA3WQwOpcyQXdpfRbSmeJoQQeSiqOqLsyuKYdmkNhZc64zon01S2W1231XZaqAOcTbVYjtFwx0uEyTMZ4ma3QmTljcST2Z4h6XgL6R8l3xeqD0K6H2c1xglx6hcP+94JWMb/TZGZW/WMLiPZliBpsbFO6/dzgA67ELq+A1HovE1HM/SPvWh9ubCQHD4gkJVZGOVxOr9i+PGvw10bn5g5lgDz6ryx2l0TcK7VsXpo22aavvQeufxfmV0n9H7iKWmmFFPJlkbdnxWE7dZM3ajWSt0zMYbfNU+HZnkl9ux2f9HXEu54qghJsKumkh/rWzD/CvQRXkvspxMUGL4RXOJDYqmNziPZvZ30JXrOY2K5svdmseEg2bhPs5KLFupMZGiyK7HrJQRDZKQTYobJQ0TaCBXyPNTjSmQUoOSSHZIulXUfMlZkqBseuhdN50eZLoqxaCIaoJkuQpEiQQVtQsIJISlJSY0+IFRZoARYhT0T2ByXRVWZ+uoGSMN2hZrEMLyucAFvJIj0USopY3tN2hUpWS0ckxnAYagODogD7lzvG+HJKWocYAW25HYr0BieGjUhqzmJYXHIwiSMEe5WmF0cPp3vZJ3cgIc3qrOkb3hDVqMc4aY9znRNseRsqOnoKikqA2VhyjmFWw7JMGGGVubKnfsOa1wxXuENaYxzstRQRxuiGZoPwS2KOay4PVN2aVFmoaiMXcxdiZQU8g8TAkTcP0co0jCnYRxh8TwLlpUeTTkuwVXClM5ujB8lS1fBLjJmjAseSpTGcyeE1IttiPB9Uxxyt+QVHXcN18QNonG34U07AoEtrrJyegq432dE75JDYZW7tITAl0puQraA6BVNNcGxCsYXeEIAnRlKc5MMcjc+wQFAcdUYco00tikOnIQSy3ppfDlUlkliCqCOry8ynfT/eglmzwurIIGZa/DKoOjbquT0WJZZButfg+IZmNFyEmjJnSKOZrgBfVWERBG6y2E1RdbMdlfQzNKxmhJ2TXNBFjqo08QabgJ5rwQjdqFJVkNujhdSWO0TEwAOiSySyoE7JgkSmykKGXoi/zTSsZP75Ayiyre+96Dpb8ynqUTzKb7pDpLjmoefzKMyeZT1Aee4api+qLNdFdAmOMkKkxTAWuoYQa5IaZbxTNIGqeEjeSp4pbFSo5BZQ1Y9idnBRmxCjB6UHpUUhU0YIsos0DSNQpeYFJcAU0JoqJ6Zt7KBPSgOOllfSxi40UeSG+wVJmcolK2FzeiMs1U6aHLcgWUd7dNlZlKNDDmAjUKLNSsfewUiSQMOqa9JjTBKiorsLa8G7Qs3iOFhhJDCtrPURkbqqrnse2w1VGsWYWanDXEEKFPRAnM3fyWlxSCMEkCyp3nKbJ2aJlS6N7DZwSo9VYvax41CZdTa+BMpOjjVLh1Y4BwBaVZU9LjMJzQTuv0JWlmmoIoy7vo/mqHEuJaSkNmOzHkAulOyE0uxUWL4tG70atg0OmcBZnHsKxYvfOGGRjtQW66KQ7iqoqJyCxoB8laUvEQhi/XWc08kmTOSlwjlddnFS5rwQ5p1uhEdAp3Fro5cennh0ZLZwHTQD+CgRDZCOGap0OlGCiKAVkWSYHeIK1pn6DVU0LrOU+mfsn2a42aWgnLWg31C2vDdYJWBp6LndJKNAStJgFZ3MrRdS1Z1wkbadnPkq/EqJtTRyQvaC1wsrSNzZ6Zr263CSGi1jsVJs+qPP2WXBcfLbFhp57jzAK6+2XvoaesaQBKwOB6LE9reEmmxCPEY2WZK3I7+kNlecD1XpnCUDXG8kN2n3ckI54xqWpXCr/k72pV4Y4thfVGVjejJPGz+64KB2vytn4wZVN172BpJQ7TKed/FctVEPXpqctI/DExn/AArNYzXvr54pXuLnRxCM36hUzDI6TidC4LqA/DI3c2GxXsjCar07BaCtvf0imjlPvc0E/UrxLwBNeie3ndevey2q9M7PMJkJu6OMxO/qPc0fQLDLHizeDuCNOw62TzHbKMHap6Nw0XOW2TIzcapxMRck6NkCFIIIFJOwBmR5ki6MGxTE2PNNwlgpph0SigQ6hdIG26ClqyhxrksG6ZCWEAGg3dBBADg2QSEY3RZQ4lBNjZKBSaspOhRaDyTEsVwn2lHYKOjS0yrqIuVlU1uHtlBLbXWofCxw1AUSWnDXHRCkTqYarw0tJDmKkxDB2SXIaF0Wrp2vuLKorqLuxmtceSuyWjCsw51N4mNv1VzhxtGLqdLTg7NUd1PkNwLJgWUAFgpjGjTVU8NQGEB11PjqGFosfqg0SJZbcJJakNmYeaWJGdUkhiHQsdqWgqHU0kTt2N+SsMwI0TbxmTJM/V4HQyeMwNvzsN1U1XDVBI8nuw34LYPbZMvY29yEKQGJl4Ro/u7qLNwmR6hHkt6+Nh5JIjYnsI51Lw3Vx6MDVXVGEV0YN4ybHouqSRNPJMSwMcPVCNhnIaikqmusYnC3kokrJG3BaR8F16WihfvE35KLNhFG/eFn9lVtRLORyOc07IMkJ3C6TVcMUUhu2O3uVbPwrBfwAhOxUY6KQjULTYHVgsaC7VLPCxB0AspNHgU0JBDW29yGZyjZp8Jq7AXctNQVdwATr1WWw3DqgNHhA1V9SwSgAW2WUnRFUXzKoWGoThqb6XCqmRutqE5kPsrNsOSbLKXC+ijOly7psh3mo8zXnmVSBOyV6Q3m5B1S081WuZJf/mklknX6q07KLVkuZLDlWwd6CNVKYX311VFIkkoElJYxxCebE48kDoRmRXTwp39ERgcNwgKEXRl2iMxOSTG7ogKDa7VOslOyZEbuiNrXA7KRpE1kpTgkUNtxull2lkFEkzoxOq+STKFH9I19YoSJ2LkzA7hJMjSFUioJ6pbZgeaKAl1FrbqvnIGiefMC211CqJLAlMllbik+Twg62WdrsV7oEk7KwxmW+cg6rnnE1a+NjnOeRZXHkSRopeIIfbso78difs8rjeJ8SllSWd6dPNR2cTvb6sp+a01Do7JPiUct7vKq6uqaHaEkLD4fxL3rGte4X6q1glr66PNSU804GhMbCRf3pqDLUi79OAPNSoq2MtBJKzTqXGm+I0FSWj1i2Muy/K6iVWKegROfUuLLaZSLOJ9xVetjswTahtVF4Zmu9xU6j4YdVRCYPY5p81z8STQEOaXMPkVfYBxfiGGyMBIfGNwtTlhni3UjQT4FFS5g9lnDnZVktFK6XI0acjyW2wTirAMaYI61rYpD1C0UGCYZOwPhdG5pGhBSOhKLX2nAOJ6WakxXu5mFoMYLSfvDqPy+ChwnwrsvH/BbsQwuSSBhfU07C+I+0Buz46/FcZZ4RY6EGxQmcmeOsh1ztEgO3RlN8yrRzMfjcpUMmyhtTsbgLKi4ui0gnIcDdXGHVYa4HMs3G/ZSoJsrgQVL4NY5KOwcNVQmga0ncK0mGSSx5LnvCuNMhexjzbVdBrSJIY6hmrXAKTthLZFB2iYS7FuGKhkQHexsMjD0Ldfrt8Vgeymr/wBpq8Pk/nGZgDyI3/NdepgJoyx2oIsVw+lYeHO0B8D7hjagtBGxY69voQkTNVJSNN2isEFfSzNHhdQ92fe17v4ELm25cepuuodqzc2BUlVGLtEpiv0zNJH+Fctb70N0c2VfezYcBzZXOj+K9YdgdX3/AATUU5PigrXgf0XNaR9bryDwXIRiGTq1eoP0b6glmNUbnfdhlaP7QP8AwqMruJeF3E64TqnInaqM4lORuXKbFhC7UKQ06KBE/ZSGP2QIl5vJIkKRnCTI9SIO6AOqazoB6oRJaU40qMxwsnmOQA5ZCyMbIJN0OxYSwkBLCluhhoIIAXTQAS0ixS0CAhdBBBSFDdLBTSUpLTHQgQDukApYKho0ToYlga4bKDVU4sQRoVbJuWNrm2IQgqzK11DZpfHrbcKkqXEbjZbmenFrWVJieGse1zmjXmtEyKMfWTZBeyqJOIaalkLJ5wwjqbLQ12HSR3zjMzr0WS4m4Zir6eQgakJhtRc03EFLKwOZVRn+srKHEQ9gc2QFebuK8Ex/A5nT0E87oQfE0uJt7lR0nHGO0rg01MzS3cZytFCyXkS7PW7K+zRdK+0B5/NeX6LtRxSItEs7zbqVdUnaxLmBe+45hDxyQ/ZH9noM14PNINYHfeXE6PtVpnvAcLKyg7SsPleGmYN8ylow9kZdHW/SWnqUPSG+a5vT8b4a829MA+KnR8U0T/VrGH+sjRlpm69Ib5od612wWPix2F+onB+KlR4tG7aRCgxtmlJB5JOUEqkjxNh++U/HXXt4kiS27sWTckY5tCitrtNygawHcoAfDBf1QpdLC13IKtbVN3sSr3AMNxDEgHwQGOL95Jo34dfgplNLsFBvokwRtyAZQpcUQ6KfDw9KxoL61l/whPtwhzd6u39VYPLGyvp5MgNhbb1UDE32QpkmGV7fFC+GVnQOs76qJOaiAfraSZvnluPmNEbxZLwSE9032QkPjZb1QkenRbE5T0O6adWR2KqLI9bj2Jljbf1QmjG0fdCKWsizJl1ZF1WqdAkSo2MuNApDWN6BV0dVFmHiT7aqK/rJpgkWDGbbJ9gUGGpjcbBykMmZfdJsuibGwEJfdt5hR45maap8TMPNS2CQru2eygIo/ZCMOB2SwpUmOkN9xH0QMEfRO3Quk5DURj0dnREadltlKt5I7X2CSkCjZWzUbXbKFNh5BuAr/u9NRb3pDoidi0/FUpMhxRnxRyD7qIU0nsq9fTuAuQB5kqoxvGcJwmnMlVWRF4/m2OBcVtGMpOkiXSG/R5PZUSsppCw2astX9qFFDKWw0L3s5Eu1Qo+0/BpbCpppo3HkNVq/GyfokdxejmIeWt5LmnF1FP3Tg5tt10is4zo5gXUdEJ2Ebh4J+W6zWI8SEvdbC4Y3cnOZf81pDxsgWkcJreEsXr6p5oMNq6sgn9hC5/zsNFOwbsl43r3xulwwUEDjrJUyBpAv7HrX8rBdUn4hxJ4DRLkA0AbpYdFCmxnERvUP+a6oYGuzNsYwLs6wjh/KaimmxKpG76tuWMf0Ywbf2rqZi7D3Xdtc4BmjQDYAdAAoMmP4lGfDUO+ajvx4zftrvdzN1qsaQ7M/imJYtSVJdFPKGt2GYqLLjtPikPouN0cVYz2njLI33OFiPmrPGHxVMZIGqx1bEWSm4srUEwcqK+vwIvaXBoPkQs/XYLJGSWNPuXbX4VTObawUSfh2KR2ZoafguIqfjxfRwoxzQSfeaRzC0OA8S4pQva2KZxA5EreV/BcUzybNBPkmqPghkMmdzWn4IM44pxdokYHx05+WOvZYbErmHGtPFTcVYhHTjLC6bvWAbAPAdYfOy7BJw7QupwySJjS0bgWXLu02kbR8QxhpzNkp2uB9xLfyaEkGdNx5MyEOaIFHdUjiaDCMO1SMwQzBOwokMkKdEqhMOqcDrBNuxonw1LmG4dYhdX4MxQ4hgTY3OvIzRccaVseB6ySAd2H2DtApZ04J1I6lhsuV9jzXLO23D/Q+JafEoW29IjIJHNzNvoQujYZUtmDZNr7+9UvbHRGs4XFUxoLqdzZAeemh+jifgpZ15VcClxic4t2VyT+s+ERTHyIdkP5lcvat12dVHpvDmO4M45nOpJJI2+5pI/vAH4rCgW06JSOPK7pltw1IWYlGRuSvTH6ONQG8W1kBP7bD3kDqWvYf815fwd5ZXxf0gvQ3YJOYu0Gh8Vu9hmZ7/wBW51v7qmauI8Dqz0S8BEN0p6SuY3Y7G6yfY9RA5GHJCTsmd55oF6jZ0M6aQx/MhmTGcow4kpgSmO1CfjdcqExxuFIjKkSRNZsnQo8Z806wi6huhjqUkA6JVx1ULkaQaWzZNpTUxC7III1VlUEggglsMCCTZCxRYCrpQKbulXSKHAULpF0LqWV0Ke0EKLLELWIUoFGWghK6Gilq6BszCLAKir8LLL2atk+IHZRaiAPaWuG60UiZI5njeA09bC5kkLQTzsuO8cdm7C59RBGGH8K9K1dKzxCyo8RwyOVp8IPkQtFN/Bm42eOavhyWCQxyRua4dVBlwOQbaL0zxJwjS1IdeENceYCwmJ8KS0ZOWMuatVkfyL1xZxeXB6tv7MkKPJQ4hH98/NdcdgriD+r+iizYCHetED8FSmmRLBH4OVA4nEdJHfNONxTFodc77DoV0h/DsZ/mvoo0nDkZaR3Vvgnsheh/DMRDxPjUWjZpR8SrKl45xiPKDLIbeavX8NR2t3Y+SjS8MM9kfJFoXryR+SVQdpWIxxlrvh5rQUXaVIM3fM6W1WXwzgfEcXxCOhwnD5a2of6scTbn3noPM6Dmu69mn6O+EUUbcQ40ca+qOooYZnNhi8nPaQXG1tiADf1ljly4satnRhx5ZujGUPaJTvjzGVrfI6LofCdDxLxGI30eFVLKd2oqalvdRW6hx9Yf0QV0zhrgvhTht4kwXh/D6KVot3rIQZLf0zd31V7JUtYLO0XDm8tf8ndi8V/9FBgHBdFRFsuKS+nyg3DLZY2/Ddx9+nktS97WtDQA1oFgBsAqirr42NzXJtyuosmJtyZ9bDz20J/guKeZy7O2HjtdIvH1DRex1SGVIJu82b1VBJiEIcGd5kJIDrnmRc/RO09YyoeH2LYGizAdC8g2v7v+uyzUzX0SXZoY5SdRZo6HdO+kgtDc1x05KiFa0usCWpxtU0bm62jIwnAsZ6XD6ppE1NE6/MCx+Y1VJiHCVI8ZqKrqKd3JrnZ2D56/VTBWtGoBRsr3u2WiyNdGfoT7Mdi/C3FFMwy0raeujHKKQNf8nW+lysdiNbi2Hh7sQw6tpGtNi6aFzG/MgBdoirXNN7lSGV4cbONlrHO12Yz8dfBwSLiQZh+sFvepMPEQkdZkmY9AV3fDGYbHMWR0FHF3jsxdHC1pL/aPUq6GUD1Gj3BbrNZhLHRwXDq7EJ3juqaqk6ZIXOv8gtBQ0vENQRkwuuH9OEsHzdZdZIZmBDRcc7aoi+2yNyWjn9Hg3EtwX0BaD7U0f8HJOMSVeA0Lq/F6WeGmZ60kcZla0Wvd2S+Rotq51gOq6GHJBeTpvfkeaE+bCSOXs4swR0Yf9osF+WU/5IHjbBYxb00u8msJKyHbLwmOFsTZieERd3hVbJZ0TRZlNKdbN9ljuQ2B05gDAvqZHNsXL1cHj48kVJM55SaOyP7QcJHqGZ3vjLfzCiTdplNF+ypb+bnA/kVx6Sdw+84/FMOnIK6F4eL9Ee2R1mr7TamQBtPlh82tB/O6qanj/Gz+zr/gY2j8gFzv0m22ibNS6+6uPj41/wAic5P5NxNxji08uaetlcDu0SODfldF/KWZ+9ZUM/oyuH8VhnVBPMpiWqNtyq9UP0JyaN5NjFfMy0WK1Tmn7pneR+aocSkmdnLpS53Um6zvpcjb2c4e5J+0H83OPxRHEovgNrJM5cdXHVQZnEbbo5Kxt/ECVFnrIXc7LQLEy1lXT+OCZ7HDobJ6l46xKjaGVbY6mMaWe0E/PdQpJIn/AHlCqKeGUnw7qCHI2FBxnglUR6TC6nefZ1H1Vs3EcBlaCJ811yGsw1zXF0Tw0eZTUNRNRnxVUYA5FyZO51GtkpXPJgN29VVTlgfcCyyUXEIZGNZJP/DYXfkn2YxVzD9XRTW5Pke1o+RN/ogtZEX8k7ALX1VZiEbJTcDVQpZ8QIzGWlYPLMT+VlGdLXE/toT/AFSmnRLnZqxWTt9V6kUeK1DH3Pi8lV00md9iNFc0VNG+PNlXBR29l3QV9NUts8ZXeaViWJUtFSmZ1i1qhRQtjHqgeaqsapX17XQQOBPRAFBiPEpmqXujLg07LE8d1Bq/RpnG7m3Zfy3Wtq+Gq+B4b3Vrqg4uwWsgwZ9TJH4YnAk+82/ipMcquLMUgggmecJuhdBBKx0Kulgpq6UHITAkDZX2AS5YxbQ3Wea5W2EyDKBfZVZeN1KzpXD1UMgBK02J0seJ4DUUzmhwkic2x8xZc9wKqyvAJXRcHmZJTADUEapHoReyOI9nNYcM41pYprsEkjqaQcjewt/ayqjxSm9DxSro8uXuJ3xW6WNlc8d0j8I42q8nhPeiojI/FqT87pHHzWfykfWRttHXwx1TfPM0XP8AaBUdnLNdop6dxZK1wNiCu69iNVI3jPAXnd1QGH3OaW/8S4RHuCut9k1UY+JMAkL7ZK+A+/8AWNCb5RGJ26PXsiTcdUU+kpTa5n2dAu5QDikIJAPZihmTeawRh6AHQU41Mg6I+9a3dIoktNuSdD2t3KrpKpo2KjT12UXLkqAvmVDBzS21TL7rJyYvG3QuCjvxxoOkgCTQG29Kb1KMVQ6lYQ8RRjeVEeJIR/OoUSjfCpHUpxtQ3qVgY+JIf3pUqHiOEm3eFKiW6Nw2oHUpYlB+8Vjo8ehP86VIZjUZtllulRVmq70dSi70dSs0MYbb9oj+2G+2lqM0LpQOZRGoHms2/GG/vEy/HIxvJZJINrNT346lDvm9SsicfhB/bIv5QQ/vlQbGzZUNJsU53rOqxsOPQ5wM6lx41E46PCTQJ2aoTMTjZW9VnIsVa4esn2Yi0/eUuJWxeF4tyTMxA5KubXHqhJWF3NGtFdh1jGuueqpqtuU7c1YTTBwUGsdmb7lokQ2V1TAyZpBtcqmq6BhJa9gI9yuZLtsk5Q7cJktmMr+Go5Lvh8JPRUdbgksV2vj0HOy6cyAB2g0SpsPinbZzR8kb0UmccdQFrrFiOPCJ6yZlNS00k88jsrI42lznHyAXS6/hkShxZp8FP4ZfQcLUMtQWsNfMXd499yWtvo0dBbU9b+QWWbyFig5M6vGxvNPRGYwTsbxaqjEmMVMOGxkaxAd9L8QCGj+0tfQdk3BVE1prYayvf1mqCwfAR5dExV8dsbCfG0/H/kq5/GzHfzrR8V5eT+Rc+j3Ifw849nQ8LpsHwikNLhdDT0UN75IWZQT1PU+Z1RTYjTxes619lzGs4ubkzCYG3ks9ivF4kz/rQ2yweeczoh/HqHZ1Os4libIWNlay3Uqhr+JoxKc9SwfFcNx3jSeXEskcgyhtrqDDjGK4u802G0dbiE/7umhdI75NGyas3WHHE7Fi/F8LWOb6QzT8SjVHGcbqungbNlu9ryb3sBc/mB81zX+RvH9ZDmlwk0LetVUMYf7N8w+IWW4mpMZ4YrXGvkgkc1os+nlztueVyAmobfI9oL4OzHieGpx6jphWCJkhcZn8yCLG3Qm+/kt23E43RRuigLIg20YDbeEbLzT2TnEMe4vjnkhe3D6XWofKzQ88o6nY226rtVTibGyBsb7EbqZLR0U4xyK10bimrLszPdbolmusbB6wUeLPc9rTIrGPE4mtGZ13/kmpmE8ETWsrXD1nWS/TXfdcsoMSElvGE4cRIsGvBWm5zvAjYQV+YBripEVW293P8O3x5LJxVzRDme8XTsOItJAvmy6gX5o3MJYX8GvZXMY4OzeqQfiCthHJ3kbX28LgDdcnlrgylfI93iAJK6Lw1WNreHaGZrsxdAy56kAA/UFdPjy2dHD5OJwVssjIfzSS+4I6W/gmy658j/kkF+o873+G35Bd2pw7D5edT8v4/wAUWa5tyG3x/wCqjB7iLE9b/H/qkl7mga7A3+tv4KtRSZX8Y4ZT43w7W4XVN8E0RAda+R2hDgOoJuPMBeUKmaWmqJaSojtPA90Uovs9pIcPmCvWtaf2nx/J/wDGy81duuHjCu0KaVjMsWIQtqG9AWkxkf3A7+svQ8Kev2nPMzT6i/NR5Ki5UEz23TFRVwRftJWsv7RsvSsxbosu/J6JDpSs/UY1A12WEyTHkI2mx/rHw/VQ5sWqzfL3UY6PJcR/Z0+qG6J3SNU6oNtlCqcSp47h8rGkdXAfmsrNVuk8U1ZUP6xsOVvzHi+qDKtgAEcMbbcyC539p1z9Uhbl1NizpHmOngnmdyyts3+0bN+qjunr3Gxkgh8iS5w+Wh+agCteG5Q9wb0STUXN8xTFsS5BO/R+JTA9Y4w2/wA7qPLC+3/5hWfNn/pRCW49Yo85KCbsivJjP/f6r4saf4JPfhxs/EKq3QNaP4JVSzMqyojcDopbM5SaLNooHG8slVOejpS0f3SE8BQ2/VwMB5FwzH5m6zveOYfDdK9LeN3FJIn3JdmgZ4dW2b7hZJMjty4/NVUFcbBpcnDVsI3TH7Yk/vyBv9UPSW+0fmq4ztPVNmVnmgPakdZoqFjWBparKzYYrgWsmWyi+yoOMMaNJCY2G2mq4G7PVbSVieJuJoKSB0bZNeZCxjeMZIakyRvdb3rM4lWVFdUOLSSCVLwzh6sq7XZYFBzPLKT+07bwjxjhWPxikqg1k1tA7XN7kXaXTxfyRxBjY25XQOLbdRqPrZZLhjgl8MjZgHhzdQ4utZbrEjQV+DT4NWVsWd8Jha5x0uQRqkaxtxaZ5lDtB7kq9wnK6mko6yejmbllgkdG8dC02TRCXZwyjqwjuiR2RJk2BHdEggGxxpU7D3lrxbmoAT8DspB6IsE+TV4fUZCHXW94SxBsvgzbLmNNIS0OBV/w3XmnrGnNodCmdeKdEjt2oMs1Bi7GDK8GF5G99XD/AIljcXf6VwvhEwN5aWSSlk00to9n0Lh8F1zi+lGP8D1kMYDpomieIcy5tzYe8XHxC47hUvfYHilEPWAiqWXO+V2U/G0n0UhmVc/srmmy6V2ayWxbCXb5aqF3wztXNBqug9nJvieGtb6xqIwB/Xam3wYY/wAj2nVTxd5o5R/SY+qTUUEweG9BZI+zpiuWXZ1DnpcXVD0uLqmxhj7+qnBhbrbFTYgjVx9U0+uaPVKlNwp3sovscm+iLAr5MRtzTMmK7C6szgjidgh/J9h3aEWUZ+oxV+oa0qnrcZnAc0Mk+S3H8n2eyEX8nYjvG35IsKOTYhitcXnJDKfgqapxPGifDTyruR4Yp3bxtPwRDhal/dN+SNkOmefqis4llP6uB496huPF8jvDG63vXpFvCtMNe6Z8k6zhimH8yz5Jbjo83ww8YkjwH5q0oqbi8kXuF6Ei4bpm/wAyz5KQzAIG2tEwfBKUkCicNoaPic27wlXNJQcQEDM4rsMeCxtH7JnyTzcLjH80xLZBRymDDsbPrPcpUWF4w7QvK6c3DY2/zYTjKBg/mwjdDUWzmQwbFDuXfNK/k9XOGub5rp4oGfuwligZb1Ao3HpRy0cMVZNySE5HwtUE6uK6eKFt/UsnRQi3qBG49Dm9NwzKxwJN/irGDAnsA0J+K3PoQ9gJTaMewjcNDJxYVKwCwCkw0Mt7GwWl9E/Ch6J+FG6HoUTaVw+8E42kva4CuvRPwpQpyBYNCW49Sk9C8gkGi8gr807vZCSad3shG49CgOHNPII24W2+zfkrerdS0NNJVV00dPBGLukkIDRrbUlcv417UGQh9JgjjADdpncz9d72tcC1n9cOO4LAqi3ITija4h9nYTSmqxKspqSEfelcBc9AOZ8gsliXaRwxTFzKRs9U4aZwwMZ8zY/RcqxPH6atD6jEJJaqQm7paqQyu1OwzaNHk0AeSqnY3gsVv1NMCOYhaD+S2WNPsno6LinbVhlHocKgNutaP4NT2KY/hHHvB9NjvDszGV8Jkjmw9zwZXhnieGD7+VpL/MX5ix4zxXxBSS4bOKZ5L3MIDGhRuwvijHcOlraiq4mwfhvh+lDRLNKxrpMwNx3NO0gzy2vq8PDd+gOfkYIzxtG/jeQ8ORSR1uk4B4rqYW1NdFTYPC8hrX4jUCIvPstaLuzeVgmcV7OuKMPwObE3Sd+9mbJTU9PK6SW17ZczWjUC4uea6pwbTwVWD0vE8eJPgpKyBs0VdJKKnEKiJ4uM0jhkgB5xRtsORabrE9ovFWCNjmo4MFw6ra4Frn1kIqZHjo50ly4e8rxZYscOH2fQ4fL8rO6j0cIquJYmvMNdNUUlVHcTU0kDhLE6/quabWOl/ipPCTXcY47FguGPxGWd4LnFrBG2Ng3c513WA05eW5C0GCcCy9pFVHUyUjMNwqlfk9JibYn/AHcd72b5eq3kASQe89n/AAZgXDNCyiwegjpozYvdu+Vw+89x1J/0LDRaOWLWoLkcsnkKf3S4RScP9jvBlPFTuraEVs8Ra6QyyOcHvab6i4BB00sARuLGy1vEQlwrB74bTMEMLSfR6eMMsB7LRp8lPqJWskuwZeQsqPF8dh7l8DXku52XPPgWPfLks4/W8aelSOk7+9ze3RYjHpRj2MMhlech6joCVv6js5hx13pmFyeizS+N3hvG4kXvbkf9W3WZ4s7N+K8AgkqqqlZU00Yu6amfnDR5g2cPfa3miPVno/b8lvhNZQYLhAp6EiNxAzsA0cepVZPxIx272HplbZY+aes7lsUskjWj2kingkqHgCTMBz6JcM02tcGtbxAC67HKbT4xM5gc4rJsjbDpoCjNUW6d4Pmqoho2sWMkmxcVPhxhrACXG65/HJVP1ijlkPLK0lXFDSYhKzNURmJvV5Gvw3S2SI0NczFpKlwjBOXrdWMWId04dyMzuTbrOYfRVsjmxQRmx2ctngXD3csDiDLMRcl2zPNQ5WRKCiMurZpoXRucbHfXZvP+A+K6z2ZVHe8G0py27qWaPf8A3jjb+8Fkqbh+GKMN0PwWm7O2R0+DVlJH/N1bjbyLWa/Qrt8R1I8r+SdwTNOHeIDp/H/qjvv5W+tv801I4ZSfd/BJJvnsfZ/gvUPCFSGxkA5Zf4JLtXOF+bfra/5lFIfEfxAfS3+SIuGUu66/L/oqJbohznn7tPeWj/iXG/0ncOMnCFBjEMeefD6gRkXA/VyB173/ABiNdmdZ9swve1vgRf8AwrFdoWHnF+DsUw5jA976STu2n7z8rAz+88fJdGF1KzKZ5FdUVkg8UzYh1j1J8tf8lElflBblDud3kuPzOoT3UJp7bleouUczZGc+QR5G2a3oNk1rZSXsudkgxlMyk7IrzbkmnSvG2ikyxnoo0zCgzbaEmoeOd07FUgizjqoT9CkEkeaCPY0XDJrDSycbNcqkEzhpeydbUkC10UUsyLgva4alMyRtcNVFhqBfUqVG9rhoUFqSZDqKdttAq+aItKu5ACFCniudk06MsmNXaKw3CAkKemZZR3eFBg4jomcBa6LvXdUwXXKTdAmrO6l+UXXNOO651VXGCI3IFitvj9cKWgfITbS65zw7Ry8UcSmnjc+OnvnqZh91gOwPVcCPeyu1SLLgjhqfEHsbTwGRzdXPPqN8yVsMYxrhfg9hhqqpuJYh/wDD0wuPiduapOPOMo8JpGcN8LgU8cQyySM5rM8L4TSQUMnE3EQcaeM56eB2rql/LT2f9ckGbkofbE0VbxZxnxFTOdQxQ4Lhp3c54jZ8X8z8FQHAIamRz63jaiEvPxOf9VNqaOoxnB6niniF1R6O3wUVFC0ANBNrgbNb52Wek4N4hbQOxE4dNT0m7TUOa1xHW172+CQnKT7FcY4fFQVdM6LFYcT76EOdMw63BtZwvva2vO/W6oiLrsnDPZpgNThURxSOtFU1ozlsgaHX5gZVYYr2OYVV02XCKipo5Rq18ru8Y7yIFiPfqhqjOeKTdnC7IZStVxPwHxPw7JI6uwyaWkYL+l0ze8iI6kjVv9YBZsAHYIZlo12M2QspIjBFrIjG3oihEYhLYbJb47bJsJEFrhct/AVYMc6N9wVR0cmSUFXBOZgcEzaEuDofAOJtmb3Uh8QGmq59xNhreHeOq+h7rLSzRydw0HTJK05LeQJ+bVLwWudRVsbgdL6q37UohiWBYfxBHpNRP7qVw1JY4Xafg4H+0g3l98f/AIc3sWOLTuDYronZAx9RxZgMDRfvMSgYR5GRo/yXO7kkk7k3K6h2CNa7tD4ZzC//ALYpP/utH+Sl9HPB1JHuQ0vjLixKbSX+6FauYL6hKZG3ovPlO2ejpZVehu9lqUKO/T5K3ETN7I+7b0S2Zaxr5Kn0P3fJGKP3fJWvdjoj7sdEnIfriyrFJpyQ9EHkrPIOiPKE02ChHorvRR0CV6L5D5KfkHRKDR0SseiXRX+ieQRil12Csco6BDKOiVhqiD6KLckPRR5KwDB0QLB0RYaohCmtyCUKfyCk21SrBDY9URu5Hkh3I8lJy+SFvJDBpIY7lvQIxAL7BP7Ii9o3Nlm5FKInuWgbBEWNAuRYIpKho21UOSZ7tSfgNlPsSLjib7Jd4uqU2SI6XCq3ykHQ2UaoqnMdYH3rN50jZYDQDuz95vzSsrTtZZoVknVGcQLfvn5oWdAvEbNIQOqMgrMuxE794nqfEpS0O734IXkIH4skXzgiDfNVsVbNJpnt8EsVEg1Lgr9sWZvDJFhdUfGfEmGcK4FNi2KTNZExpytJsXutsP8AXuBJAMmokrKwCnoatlI+xc+ctDjG0D1gDoTe29xqdCuPdqFDhXGtJRYbxTxLRHCjIXYbiEVYKGatBsCGxBkvfC7RaRoYHXGUEWJuDtkuFGA4l7SpuMqyWVk9nQ5u5pmuOWNtreAaDNYm5N3G5A5NWZkdI855Hl3UlVXaf2eu7O8VGI4HUYg+kgjbPNDVuBcIybF7XZGG7XWzMLQQCHAuF8sSXGM9O3xWztvvt/r/AFyC9DEoyjaOSbd0y1rZYhC5riCCLLI1riJXNve2x6hP1FW+RuXMmIaSsxGqjpaClmqqqQ5Y4o2kucVp0T2Q3yWUd9DRDNXStu+2x20S6wOimdE9rmvYS14cLFrgSC0jqCLFUeIVcrr00MbnSPOVoG7idgPNHwZuVM9X9hGJ1df2D4HTTPuKeWpjY46ksE7yL+4kj4KHPgDsf4uiw3OWQOcZKiQD1Y27/EkgD3+SvuBsOj4Y4DwvAHWz0VOGSZdjKSXSEHze5x+SseHIG4dDWV8pLp6mTwu6MbsPmXH4r5PPLfLJ/B9n4sHjxRi/0aRscOG4aykoomQU8TQ1jGiwa0bD/nzSIsVMRv3myzlbiudzsxIBVLimLxUtK95e1rR6xJtYdVkpSXR0+pS5Zt58Yhma8OdbTcqqwfBpscm7yOHLTF47ypcbCS2pDfIW1d8BreyeB+GJcUhjxTG2yCkcc0NG42LxyMg3A/Dz58wujtkytAY1rQBbTRaW5/kzmy5FjdY+xnDMPpsPiyQMAIFrpnFamIwujeA6+6fnqWstn5qhx11dU0DhhNA1+X1S14AF/PYnyC0lJNVE58W053JnO8QwbC6qonDoIcveEWMYUCTg/A3tt6Lvza8t/IqxGG4lHK7vHN7y/jB08SfZ6XBYTwktvbMNQsHJo9FN/BUQcE4Nf/uxPvkcf4qdT8JYLDr6FE4kfeF1ZU8jnG7NQpbCSOhS3fyVz8kOHC6OBoZFTxNHIZQpEOExzvAMDfkptHSulkDnnMenJX1HA1jQGiyLbInOiuw/BGsc3NlYByAV3BDFC3LGwDqeqWxugCOTRapHNKbkBw8Om6c4JIbUYjGPbDj7y0/5KBUSuadDZL7PnufimOF5vlENv7Mv+S6/Ef8AkRxecv8ADZqXvNv9f65INcd+pCS7QN+P5FNtdq33/wAV7FUeA2Snu8TG25H8imw7SIj8f5OSXu/WN9zvyKaEgDGH+n+Tk2iJBHxNiHtd5+b1R1Dsta4W8JEWnunaPyardkgLYD0Mn5SKgrJLzuI5MDj8J1tjIZ5F4toRhXFGKYcG5WwVUjWD8F/D9LFVTt1r+2uN0PaRiLnC3eCNw9wYG3/urHAr1IdJnPMFgk2QJF0i6szClAsos7LqQ4ppyCGiDNGbqO9misZWhRJG7pmWSJEcE2SVIeFGcqqjnkg+9IT0FS4W1USyIOUDU2i5iqQbXKdeWvboqMSFpuCn4awtsDsg1jkvslTR9AoE7DdTW1TXG10JWtkFwAD1QDp9FWW2KTdS5ad1/WCYdEeoSaMy44+xqfEMSGHUeYhpDHNadXOPJalno3BfA7WlzXVs/wC0I1Jcdten+SzPZthHpOKHGavMWQkkXGjncz8Nfz5KNxhiEvEHE4paVuZrD3UQv8z7tvhZcR67lxuI4TwqTiDGnVOIE+hREyVDzsRvlvy/yv5K1qJ3cT8Qw00QyYXSWZHCD4XeduXRFxFPHgPDcOC0pBnnuZnjcg+sfjoPcpXZ5TCOJtXIHEuN+l0ERW1JnQGSw0VPDSMa0tita4vssn2p8RVL6enpY5SC+TOR1Df+dlJxCrBlNysZxKZKyR89yWxCw87oN80qjwde4N4gdi3DVPO9mWRgEbja17c1pqLEntIyyWXNuAJBTcNwsdpmOZaiCqjtug0g3qrNxBiTTa9geoVVi3DXCONzmbFcCop5XetIxpiefe5hBKp4K4AgZtFNirm39ZKhOKZnce7HuHK6J7sBrKrDKj7jJH97EfLXxfG5WQqOxfjOK5i+zagDYsqbE/BwC6/BWAgeJTafEXNAGc2SfBEsUTzxiXZnx1RRufJw/NK0c4JWSk/BpJ+io6nhPimnhdNUcN4xHG3VzjRSEAdTpovVrq67NX3TQqQ4+EpWZ/TxPHzTY3CtKWa8IG69IcUcHcNcUF7sSoGRVTv/AN3TgRy36k2s73OBXKeJOyHifCXPnwcRY1R7gxPDJWjzYT+RKZnLG10Ylr9QVf4XV+l4XWYVO4OZUwljbn1XfdPwdZUdfhmK0BHpuG1lPyvJEWj5lFQlpqIw+qipQSBnkJsPgNUDjdUZ8LoXY1Wei8aYDMTZseI08h/qysN1cP7I6GXCYq6l4qzyzXcGuo7MPuOfRVuC8DcU0OLRNpqU1EWcWqIicjDf71wC34/C6lrgUcck7PoQQbo7rnOI9q9HC8tpMJkqLe3OGfkChQ9qcUj2GrwZ0MJ9Z0c+dw+BA/NcbxSvo7o9HSQl3CzcPG3C8sDZvtaGJrthMCwg9DcJbOLuF5D4cfw/T2pmgfMrNwkvguzQXRZlVsxvBpWB8eMYc5p2IqmH+Kr+IuNuF+H6bvcSxinDyLthhPeyP6WDb/M2HmjRsdmkzIi/XZc5pO17AKt/+zUGIyR+3lYPpmU0dpmBH1qTE2++Jn/rVLHL9BaNzdHmWI/7SeH/ANxiP/kt/wDUjPaTw+P5jEf/ACm/+pGkv0JujbBxultOiwEnadgTD4aTEXf1GD/iTcnalhjWExYZWuPK+UD80nil+ilJHR2lGuYDtZpW6yYNMG9RMCflb+Kn0Xaxw9LIxlVSYhTZvv8Adte0eZs69vcCh4prtBaN/bRFZNUFXTV9HFW0c8dRTTNzRyMN2uHkpDW63UNWMalkZE27zY8goz603/Vtb8UnFad7SZmuc9vMHkq7vQAuXJkadHRjgmuSa6eRzrl6R3ot4nXUMzXKAfdYubZsoJEoyC+iQTdNjdKGyGVQ3MSGkqtkLs5LgrYtzaFNy0zXssGqWik6K0G4UOeppGPLfSYz8U3xRwxjWP0n2fQYx9kXDnOeIi8yEWytuCMo3uQCdvO/K8U7PO0+ifZtDJiQGzqaujtbqA8td9OSzeNy6OzD63+UqOlTV7WNMbZBLGem7PPzTdLjkLXiMnTrdcrkwTtJhAzcH4vr7DWu/IlZvi/FeNuGaET4zgddQskDnMbKQHuDQC45PWygEXdawuL2uFK8ebOpy8aMbcj0DWcW4XQR3mqmC25vssvifatRNa9mGxSV0rXFpyeqw+bth7t+gK8uYVjmL8T4xmndO2jEjRI8DX1h4fcbjbXz3vssZx7C+HqONtRKKdwvliYLuI0sA3kB8tV6Hj+B/wBTZ5HledBcYl/+m74w7TsbgwqqllFGyGe1PPEwF5lieCHtLidQQOQbtzuuNduFPjuJcXYtjoq466nZVPY2FjsxpqcG0dmbd3lALQNhrtqqHG+K8T4gkdRUNI8tkdlHhMjndLNA3+flZaaikx1nD1LSYjhxdX05YyOtE7Wman2ME7HEOzM3Y6xIALSLZS3vjgjF2jyp53kVGHo+IfSqGPDK+pxN9GwWFN6TeMAEEAXFw24vlv8AFaCeSxFhoBYBZ7ivCYaWd9VSNLWu1ewcvMJjA8VLAKapddmzXHkui6ORTafJ0js14YquN+KI8Dpq2moiY3SPkmOuUWuGt++7nluNidgSPT/CXBuAcFYY6HCqMOlkblqKmazppgdwXcm9GtsBvvqvG+FYnW4PitNimHTvp6ymkEkMrN2uHv5eXNep+C+PqTi3haPGbMbVsAiq6Zujo5dyAPZO4OvTe65fLUnHno6sDU3Rz3t+4AbVU1TxFgzMtbAwzVTQbMqYmtuXjpK0DUfeAuNiBz7sN4N+0sXZxPirP1FO69FG8ftJAQRJ7hy8/dr2ri58mL4NiFJUeJlRSyRZL2ADm2t9fy6Kq4KDI8Ep44mBjGsDWtHKwXnz8iawuJ6eDxYPKpGsc7MrEuHopb0VPE7TVQ8ZxVsUeRp23K8uj3W7I/EuKQ0kb5XjRo2va6d7L+Gp8fkZxXjTCcOiffD6Z4sJ3D+dcPYB9XqRfYC+bwDCXca8U+iTF7MNpsslY4Otnve0QO/isbkbAHmQu5hzY6eKCJjY44mBjGt0a1o2AA0AAsPgk1QSyNKkSWYg4es6yYrsXio4DKX35BvNx5Aed1T4niEFNE6STS2w6qTwJQMmLOIsRaO9maH0cZ17phvZ5G2ZwtY8hbmSkls6MWoxVyLzC8Or8TImxeIU1NcOZS/ed/T6D8O+uttQtJ+rhiDI2NY0DQNFrKJJWx6WKqMaxZsUeVz/AJBb1GK4ObWeSSXwZvjmaFmLR1Fg27bPy6ZvM+arKeuppz3bLbbFVdfiZr8Ue94d3TDlbcbqfTQQHK+MAn3LnmuT0oxqNEg00YdmjYG33tzS2RW3T8QAaLpRGY6LMew9RGxygK0hJDbNNjzUCjaGnbVWVOywuR7lrFGM3ZIjNmapiaXLonZHWboquumDDcnZamCXI3XSnxG+qLsqndNi3EhLvV9FG/PLOqrFK5rIC4HzRdg9T6W/iioGtquKK/uYT/8A9F2eGryHN/IS/wAB0u/jY3rf8imodRz9c/4igCXVFr+qT/gJTYkyROudb6f2h/mvZatnzo9JKGZvIfmP+aitnOWP3v8Ayco1RVNc6ZrNQcpB/sg/UFMue4ZmtBOXLltzLrE/RxVakuQ96QGQROJ2EpPzkH8VUNPeyzmwvkc1oJ30LwpFQWveY9cotbzsWudb4Z1Hgbma17m+s8AkcgP1Z+oK2giGzg/6QmG5ZqLGQ05pKmankcemVj2D+89coDrCy9A9u1J6dwDVPawH0Wpgq226mOJlvdaR5+C885l24pXEwmxy/mk30TeZIL1sYtjrym7pt8lk0ZUE3Q7K4WUWQ6ISSJiR91SMpyEvKjOKdedU043Tswk7Gyku0CU5IJUNjihOZDOkE6oF1lm2aJDgkPuT0VS5u5uFDLrpIfqlvQalk6oa4Ju4UISIzLZVug0N5xFVR8N8IQ4dAP8AaZ2WPLK0jxFUfB9MynjlxSosAARFfpzKi8QVL+IOKZnAnumvMTD0YN/nqpHEVV6Ph7aKAADKBpyb0XIei/2ukVdVNNjOOXbd2d+UeTVv4jHh2HxwtsCG2WW4ToTTN9LmaMzh4W9Ap2KV3eyFrTok+Rx6sfnrGl1y7VVmKztdRsp2aue8Jp0twmaEOq8Zjvfu4fG73JBKd8G3pJTS0UEDTbIwXHmpkVa428SzklYHO0cnYKo6WdcKjaMvg1tNXEEXIKnxV2xuFkIak3BDlLiqyBqUFpmvjxDbUKQzETbcLIRVm3iKksrNPWKSG3Zr4q8lo1Cm09Y226xENcQ4alWVNXggXKTQWav0wG1nKbh1e6OQEO0O4WWjrWEauThxGOIXLkCNpW0VNVR5jGAXDUjmsTxBwHw5ijJZo6CkFdkPdyODmMB6lrNz5215p4cSRxMyh7j8VS4vxC4sc6J7td9UhUiHxNRv4d4Ip8Op61k1VTPM2ZjbAA3uAL6DVWOCYlUHhAVINnPtm81mGMnxVtU6YmTvm5ADz81dV0cWHcNUuHxi7rtAHvTGkX+ANlkgMsribi4Vt6fTQRhkr7EFVWHyGHDGC9rNuSsfj+OGStLYxcAptjOnskgqIszbO036Jp+VrbZQsrw/jJbCxzwQLC9lfPq45mB8RSbGnYKiIyH1RZZ/iGH9S92XZX0UjnEtvdQcahL6RwAuSlQ26Kjg2skFR3fTQrbCrYBqNVjeH6XuJe8tZWVbV907LfVWD5L19a1urTZEzEYybOddZGpxL8RUYYjr6xSEzcur49LPsk+mQkessdFiAP3k56aLeuUJWFmnmqI+R358lFlqYhbxLPPxPLYX8J3F9/8AW/w+BjSYgd8w0F7H3f6GljpfXc0Fnc/0feKwzFKjhqpnBgqWOqKUnYSDVzRbTVnj6WaSL3Nu3NcLLxbwbjzsH4ywXEmOdH3FZFnte5jLg15GlxcOI0sDm5EtzeymusFweRj1d/s0Ux6Y95E9lvWaQsxJmZI5jvumy0gf0WdxGzMRkZ1AePPr9brzfIjSs6/HlboQwm+oT8Y5phjgnGy+S5UddDwcgHJsOR5vJWS0PiTlZKEij50nvEAT2POYEaEG6dkkeRdpVa2fL1T0c4Ox1VRk49EPHsCWrkiI7wPZfa/Nch7Z+NJeHqbHYLM9MxbBTR4bOWX7p5kIndfoIZY3259wV2UPa9pa9oc08iLhYLtS7N8G44wkUr66qwmpiJdDNA4uZmIt44yQHC1xYEHU6hbwzJPkxlifweW4qduFcHei4XAwVZkhlAOgJD2O1PkL/LZUMfDFJU1cldj1ZNiFTK4uOUlrPd1t7rLbdoXC/EfA8zBj1M2egJyQYnStJgkPR19WOtydvra9lnoqiKdgfE4OHUFepCUZRTicU4STplhhzqHDozHRU0NO0ty2Y21x5nc/Epirn7y+t7ph+tkjbcqmyK+EVGNU3eROJG+iwNdTGmqXMOxNwumVQbJGWtDnn8DS63yCyvE2FzspJKp9O4Njsblw116XuqMZwfwVeG15IEMx29Vy2fA/EtRwtj8Va0l1JJ+rq4hqXsvuB7Q3G3MXsVkcawYwOdPRMlMLbCSKQESQu5hwScOrg0CCoOYH1XdEmo5I0yMcp4nZ7I4KwscVYlSR0subDpWCeSpjd4e6uLEHqdAOlz0KqeM+HH8A48aaPMcHncX0Uu4a3904nW7drncWPW1L+hjxdUw8Q4hwTUN72jq4H1tNLuYnMIzMvvlcHk9AQfaK9MY3hGG45hc2GYtRx1VLMPFG++h5EEagjqF5GXD3E9nx874kea8Rx2COn8J381jMaxyorJWUtDC6aeZ4jYxp1c4mwA8yu44v2DwVFY6TDOIH09OTdsU8HeFv9YOF/koNd2XYTwZUYZW+lSYhiBke4OcwMjYA3KSG66+MbkrmlhUI2emvLhNpRYfA2EQcN8NwYe1wfUEd7VS2t3srvWd7tgPIAKznxEt+8oU85a4t6KjxavEYIB1XG1Z1w/sjcRVr8SxCjweN7murpxDdp1a37zvg3Mfgumifu2gRAMY0AADkBoAuW9nFM7EOI6zHZW3ipGOp4b/vXWzEdCGae6RbStrTE4BhJvdKtSpUy4qcWMLL3BIWG4r4jeJGxCT9ZM7I1oOvvRYjiE75HNa6y5ZiVdVs7SammrXuYYgzuGnYsLAbj4kqlyaY4pPg7Hh1PDJTxNaA4hgueZPVTI43wkhgyt5BVXCsr3RtubrWGFsjMpHxWTVm0isbNI0/rG6dQpUEgzAEXukspyJshFx1UkMY0gBoSSM5MmU7NAVJdUNY3xKK2ZjGC5Vdida2xY11vNaxRi+SXX4g1jcwcs3iOKl9wComLVhbF+0WVxPESQbPW0IWQFxTjbWUz4rk3G91rv0Xahz+CMbrneLvMZlDfNrY6c/8LlzzBuGcc46x4YTgzRpZ1RO/1IGXPid/Abk/ErsPBmEUPBOC/wAmKSSdxgqpXzmYgue67QXaAb5zbyDd916HiwSkeT/IZdo6I2kchdNa2728+ha3+JUWuqmtp3hxyl7APdmG/wAC5pVR9qwyF/hy3DQSTprcA/2pG/IqJJWtnka/NdrwT5hvQ/1Ht+S9VI8YtGO7yQNtbf6j+Dnk/wBVKqCCx7CbB2bMfZvffyGv9kKvjrXG4AJ9s30df/MOP/mBKae8kDXi+a2Y9bloPu1c/wCYWiVk0SnuzuLpRbfP8QQ76GZOZpIqdhc4mRrQSepGUk/2mvTMA7zNy7y3wva/1kd8ilzyE03euA1Zdx6ZgXfm8p9E0ZTjig7/AIHxmlbFaSSjmyC+7mxyZfq1q8kCU22Xt2YR4hQmaOFwaJD3rjsQW6t+p1+Wu3iHF4X4ditZhr/Wo6iSnI6Fji0/UFdOE58/2hOkumnyackw6TVNOkvsupHHLIPvlKbMp8kw96bc5FmUskmPPlJTfeHayac8Jtz9knKiVb7H3OukuOiaL0kyBS5j1YpxF025yDnhNlylyLjENyS4onG6S5ZNmqQLnmi3SUFm5WWoguULlJQUtlUaDCG+j0hnkHjd4vgpFFHHWTOmqSLDUfwCqqqqdI/KzRgSop3saLFBputaRd1lbHFEYozaw3VX3/M6qBLI9zyXOvc3SXSaJIn2fBMmq2sGp1Vhh7fRcPdI6wlmNyeYHIKpw2n9KqmukIEbNTfn5KZiVSHSZWGzRomNP5JDZ7m2ZSoaiwAKpWOObdSGP0F0mrKUy9iqW33UptQOqoIpWgi6kMmCDWM7LxlSAbhydFUfaKpmTNslido5J9Fewuoqrxesp0FXt4lnI5m7gpz0jzKC9jS+nOB0JVfV4lLJKWkm3vVS6qI2cUjPmNyUD2LT0t1vXKJjpKh4YCSTyVcZNlMw+ZsUokcdkrEmbTBaQU8Ie8AZRclVVRWDE+IWMYSYoj8LqpxjiOaWH0emJa06OtujwmWOhpe/luJH6hIuzRcVYt6LSCnidbTUArG0bnVNSL63UDFK6SrqHOLyRfqrHh9l3g7oJ2s11GGxwNsLABSaers6zHX8lW1E3dQtZfcJzBmOlmFtbootM1WFylzgTrdTauPvIyAEeF0rY4x4dSlYrWUlFEXSG38UDKuocyipnPfpbVZPEcYzPNiRfqmOJOIvSXujjccl9gs2+pDtyUEuRcT4lc+uo/p/41Szztum3VNhobKjNzo0LMSLfvJ2PFNbErK+lO9pKbVEn1k06J9hqJ6+Ii+9vOyhyYhc37zLbXUa9bfLpvsb3N6Z9YWtF3f80wKptzpbz3v8/l8Ex+wvZqrPH3UrvW2A32IOvI2Otuut7m/vHh/ETiHD+GYgRd1ZRxVBN/bYHfxXzybK03tf4/6/1+fuvsllEnZhwq+1v/Y9ILXvtE0LDyI2rNIys2jXtePG9zfcqHiEsgq4Zo5HOJjyEE62v/zVw1zQ0ZmZviFneOJmwUdNUsic3LNZxPTK4n8vqvNzwvGzr8aVTQI6obWKc702uqWkronvtmHUeYIVnE9rm3BC8xdHsakkTkI21Q+85Ry5vUJLnQdRdKyHElmpb1SXTs9pVj6qAPLS4aeaIzxe0PmqsNCxdUsH3kk1rWG4cVVT1EYF8yranECB4Shuio477NjTYi11gTul1FQxzdFyvFeIKmjeZA61uSqJu0GrFmhryknZuvHT6Z16etpzC6mrIIpqeUFskUrA9kjebXA6ELj/AGk9h3DGJ0s+L8H1EuAYkBn7lkhdTSHpl3bfyNh7KEfGUlRrKyRpG3NON4wfEdHOIPIrTFKcHcWZS8aGT8jH/o98FYPxXiOK4RxjXYjDjWHPLmUcTmRsljbZr7usbkOIvYjRzbE629D4B2ccDYLkdR8NUTpW7S1ANQ8e4yF1j7rLjkOGVmFYzQ9rVJDN6M3E46WeJg1laWvY+Ro+8TfuWjm546LvdXXnE6DEqTh6rhdibKa9O9zQ6MOkjJhk10cwn4HKQuiWacjzZY4xk0jy72v4F/JrtAxKiiYGUVTIa2jaNhHK4uLRyAbJ3jQOjQsHj7e8weoF7eG/1uumduz8YxavwTjCV0b8KxHD4mQ07WASUc4Du8icQLkZmPI1JBa8WGl+bYk7NhVXptGSvRwTvGmcU1Uz1LH2a8HdovZrwviWKUT6bFpMEo3txGkd3c7SYW7mxDx5OBtfSy5ni36K9dWVThBxBhndXsJhTSRvP9Jgu2/uK7r2Oi/ZHwfb/wDwtJ/9pq1Vlg5OPTL0jJcnL+xbsawXsyqaqupsQmxXGamHuH1MsPdxwxXBLWMBJ1IFySdha2t+jvNO31pJH/1yPyTmbu6V7wdXSZfdrZMtDIYIiyNuYtzXcL2vyA99hZZOTfYf0h2NzbB0UxJ6ON/rusr2sNceHYcTDQ51FUNMlt+7f4T9ch+C0TyCx0rWiORu5GyXUR09dTT0tVAJIKmLLIwm12uBBHlvus5R2VG2OekrOC1+JRd1mhkzA81juIMXZ3BMRzSPOVjb2JJ8+q1XHXBGP4DVOipqOsrsPkOaKogiMmnR4bctd15dFhavhriOtmjNHguJuka8PGSje6xB02HX8lyPDR7S8iNJo6zgtLBgOAU2GRHO6Jnjft3jzq53xN/hYclXYjMXSAXN1FnxaphkMWJUs1HVWaXQzNLXsuAdQR5qrrcRjeCLE353WMoHTF7Kx1sl6hwPNM45w7DxLTVDHAMe0AQTgeKGRotmHXoRztbkCoXpxB8A1V/geJRRUzI77D4qdWjVMp+zDFp3SPwmvZ3FfSO7qojJ2I5jyIsQeYIXVG1DRECRrsuT8RUzhj1LjeHAMqY80cun7SMm+W/Ig3t7z7xpafGg+mDS63xU6suUrNaayK+6ZlrIvassZV47FC83u4+9VtbxD3p0uz3IWORk5JGwr8SLCSHXAWexTF/EXMk23CzlVjMj2FrZHlQsPpcXxnEfQ8KoqqtqHfzcDC4gdT0HmdF0wxswnmjEnYhickpJLzryS+E+Gsb4wxX0DCoSWizqioebRwM6uPwNhufmugcH9ieITOiq+LKv0WPf0OmcHSO6hz9m/C97nULtGC4Zh2DYfHh+FUUNHSR+rFE2w95O5Pmbkrphjo4M/l8VEhcEcMYZwhgUWF4bHmd609Q4eOd/Nzv4DYBJ4k4YwvHGF8zHU9Va3pERs53TMNnWOqvnaoLeETzZOzjOO4DjmCC9ZSyVVMTf0mlaXC2t7tGrCczzY6XLdTYqpgru+cxkZaXl2zXaFwPhDT5OcSDzDR0XeyRbdQquhoanN6VQ01Tm/exB35rp97XZk8dnJYp4xbUsj9X+lfW49+Zrv6h6JDsSidbML39YA2Bufp6xHxHRa/HOBMFqsxpXVeHudc3p5bgk33DwfaO1tysli3BTacue7FamVoNyCxoJ1J1PvJOy2WeJm4UFJxDTMkyPqALXNzoLC5J92YX9xI3CjVPG3DEeIwYZPjNJFXTECOlfIBKWgsO39G4ANi62l1zPtAklou8o+8ngp5GuY+SBxErdNHtI1uDY767bFedq/AcUE9S97mTNjkOeXvQ4v0uXges4WFybac7HRaLIpdGclR7xkxijp++pM927tcd7EDU/JeQu19rIe03iANFu9rXVH/mhsn5uKpOGuPOK8Ca2FuJNq6ZujYKy7w0dGu0c0W5ZreSicV4zVY1jcuKVkEcE9QyIvYw3AAja1pvfmAD8V0Y3Ts487TjwMGVIMgIUUyHom3SFdHsRw62SnS68kh0nuUdziEhzlLyFKBIMibMiazFDNoo9tlqA655SXG/NNlwRGRnndJzKUBZPmgkNLn+GOKRzjsAFocK4H4yxVjX0fDeIOa71XuiLGH+s6w+qn2I0WKT6KA3KIO1suk4X2K8Z1J/2r7Ow8Wue+qQ8j+wHX+a1mFdg1Awtfi/EdRM77zaSER/3nF35KHkivkuOCRwpE42XqDD+yTgKksX4VNWOH3qmpeSfg0hv0V9ScM8O4SQ7DcDw+leNA+OnaHj+ta/1WTyr4NV4z+TybRYVilcQaPDK2oadnRwOcPmArEcI8Q2zPw50ber5Gg/K916Uxp5cCDy2WIxp13EkklHss1Xir5Zw1qU92lkgFJketjzYhk9SkDNI9rGjUmyQTdTKFrYo3TvGp0bdBSRMc5tNSiJosefmVAMhc7VE+Rz33JSQbFANkiI3UhpIUWNwASxKLKnwNMktenWyeagCVASlSNZEuyzbM7YFLbK5VYl96UJ7dUFrKi2bPbcpfpDfaVP6QPNJ9Id924RQe5F42ZpIuUv0hoAVCKpw5pXpZ80UP3xL1tS06pE1YMha07ql9LPUpPpJ6lKh+9F5TVDGPD3WUfEMVfLKWh9gNABsqiSoc61iUiJxfIB1QRLO30WdGZJqgAG9ytvg1MYw05dbaqh4fw11mue2znHRap0jKaDbUIfB1YU6thVBbJIGDlzV/gPcQR5n6LImsAeXOKh4jxA2GMsZIizRyUezomLcUU1DAWRv1AXNuIeJqiunP612Xlros9X4vJUvPjcQoJmLjqqqzDJn+EWQqZHuvdPh5LdVVxP2UyN+gSIWRseIum3N8krvQhnCAbbGni3JMvJapRIHJNGMyuDGNc4uNgG6lAmhjvCVOomwCklq5ou97twbkLiAb+5JbhFQTZ81PG46NY6QZrpTWOhwesjkaWubKAQgmxWJMignYIWlrHxh+Um9r8l7e7H58nZhwuHaWwil/wDtNXh/GnDNSu5ejtXtHgVr6Lg3AqFzSHw4ZTMLASSC2JoKzyfidGOR0FtQXgCONsnW/JZftUnq28LsmmLQ2KrjOjbb3b/FW9DI8QBzHtZbd7XB1vfbks/2v1Ji4DrHvre+/WwgAgEayt3suHIvtZ24H/kiZTh6s8ZjLs2pAPuBP5WV++ofYAEhczwGqq3MLz4GusLyODb23+WvyV27E6psbnNm7y1r924Otrfr5LytaPoaRrnT1VvC8lR3vqxc5ys5FxFMBZ7bkG2iebjznHKGuJPIKHENUWbzPnLiTr5qHW1NRCxwa4puSsqJWamKK/tvAKjF07vXAcw6BzXAg/FFCoT9rVuxcUzNiFY46Eq4osKMzM2WykDCWseGmPMTyQPowmJ+kTktNwpPCPAWPcXTVDMMNLBHThveS1L3NGY3s0AAk7FdFgwCEsvI2G/Id4NFpuzcR4ZWV9IInDvY2yCw0GUm5J/rBXjVuic2VxhaOS1PYxx9HO2OIYZOw38cdUQPk5oPyC0nB/YhVtnbPxXiUDoRY+jUZcc/kZCAQOuUe4hdq9JIBJY0+TXi/wBUtjmuGYG4K6VBI81+VMjTYPhU2ERYRJQQGghMZipw2zGd24PjsBtlc1pHuCwVDTx8L9oLKGFjYaJ7RStaD4Gwyue+mHQBkraiFrRoBMwLpGayx3afQ97Q0+JxvMLoM0M0rRcwxvILZgOZjmZBJfk1r0qMdrOSdrWEyw0/EmFPhbHFF3mL0jWOuBE4lznDTQ52ZA3l6Q/pc8D4fZinGOIMwDheglraup8L8ujImn7z3Ws1vmV6s7R5ZK/h/BOMqeKGCWlLHTjvM5ZFMA1zSBu5ryA0HmfJdHweWlmw+mkooIKdklnvbCxoaHAG4uBrqtsWXVURKHNg4Vw2PBOFsIwOOQyMw2hhpGvLC0vEbAzNr1tdWPmojCXaiwsQfEbX8Nk46ZzfusP/AMwKrsQgt8MkLjo92Zp8/wDqmSJQGskhLjH6rteWo2UjOHgsc3XcEEJp7njSORxHO7gFBSQh+kD81u8kOydp2nKHHa1h7giDY8oLRfqTuj75rQA1rncrDkgTdElpS3OUMTlupAd5NcLpRqGkgNa7Xm6wA+aTVlbtHOu3ThCoxmgZjuGRGWtpY+7nhYLvliuSC0cy0nbexPQBcDke8AFjrL2JHOA6xDT/AEXh35KBiPD3DuKPdPiOCYbWTOGsktMxzj8SL/VZPGmdmDy3BVI8iOlla7MHm6VHWzscC19vivVn8ieDI7W4VwU360bD/BPQYFw3TW9G4dwWC2xFJGwj+6p9SN//AEEvg8qNxGrJ1nbb3+SM1MpGsg+a9bNpcNBs/DaQebYmEfQJwYfh24oaX/yW/wCSXpQv/QbPIlNDWYhOIKKnnrJjsyFhe4/ALWYN2W8a4nlccMbQxu+/WSiO39UXf/dXpZgawBrGhoGwAsnLq1CjKfny+Eco4a7FMIpJhPxBXuxGS9zBT3iiA6FwOZw92VdOwnDsNwqkbS4VQU9DCB6kLA1pPXTc+Zun0YIWqiccsjn2KO6JILgEXeBVFEDmZDMmDIOiHeabKgHs6S92iZMibc/RTYrBUEErP4zG17HgjkrmR2YqpxI5g4eSaRJxrtIwX0qJxa3Uc1w/EMDqqLEhJGCHMNx4bgjpY8jzC9X4nhzalhDmjaywPF3CzTAXMZZw1BC1hk16MpRvg8z4tw3T09UHlk0cEpLmMD7gDoDbl5+R5rN1Ra+clgs3QNHQAWAXbOIuH2Ythj8PMhgnYSYZNsr9rH8J2PTQ8rHj9fhNbRVD4KqnmjkaSC1zLH3+7z5r0sc042efnxqDpFcXWSXOUxuHyvNmwzOPTKSrCi4cxGosY6URj2pnBlvgTm+i0oxUG+kUZJPIpN3H1WH4reUHBcJAdWYkzT7tOwu+rrW+RV7QcLcLQWM1NPWO/wB9MQB8GZfkbrN5EuzeHj5H8HJwx51OitsL4Ux/FMpocKrp2u2eIi1n9s+H6rsuFNwfD3h9DhlDTuGzmwNzj+turhuMOc67pCVDyr4RtHxf2zmeDdjuO1eV2I1lDhzTu1z+9kHwb4T/AGlusB7HuE6ItfiUtTikg3aXdzGfg3xf3lbtxTX1ypUOKaesVlLJKRtHx4ovMHwzB8HYG4ThlHQ2Fg6GMB3xdufiVYtlubucSTzKzLcRBPrFPx4iPaKzts1UUjRtkb1Sg8KgbiDbblLbiDb7lQMvTKLKHVzDKoYr223Ki1Vc23rFAUQMYnHiWJxqW5K0GMVw8Wp+SyGJVLs0skbXSFkbrtA1OYZR9SFvhVyQsj1VnIb6bpBBKIHVK05jTmuk8dIOFgcczrZRulzyl5sNGjYJt7rgNaLBJCVgxzZENChcdUNOqZIsOKGZIzIZlYDl0LpGfyRF3klQqHDJ5Iu88khBFDURwSeSGfyTYKGZFCoczIZkmyK1ygQsusiz3TsdO+QDKLq0oMElkAMlgCg0hib6KmGN8r8rRdabh7Ai4iomGg2BVph2GUNExr5iNUeJY9RUsXdwEfBSdEcSi7kWrZYKOK7rAqhxrG4/EA8rO4jjU9S4hjiAqwve9xL3ElA8mavxLOfFnuNm3I8yoMsz5HFztbppHdByym5digltTYRkqiLJMbttVLjfoq1j7J5kugSZrCaJudKzKIH6p1sgSNVJD5doSVPjLqWhiMTb1dVtpqGXsLeZKrM12HTcK6qXNbiWEPv+r9Ha3N56/wAbJMd2QpmUNJI30kyy1THZnAHRp6X6opZu+wismfqXygqJXte2umEury8k/NPjw4DIHad5IA3zsmQxeJxuqZ8PpYh+smiYxvvJsF7jihZFLHAwbMGo38h7rLxrw1Sel9ovCtCRvWUgf/R7xpP0uvZma2KgeX/CspnRiVlyQxkBicx0mZpb4ALWO+UD81ku2Crw4cAzhkOV0csLy1w3OcWbf3j6La0czI4I8/NgWG7eauKPs4rhCbOfV0wI9oZifzAXJk5TO3x/9iONYdJJVt9JqZZMrzlZHGPE4jcA8hdWMjZ6erZDTyOL9RlNvC7pcc1UUUscctMXOymSl7qJ52Dxpr8PzUp0zaawhla+pIu+RpuGtO9jz964JRPfUifV1vdVBGWzgBnA2zW1SJsdbQ08cndvEsps0ga5dtPO6gSvzAncnn1UiaOI1GHvqI7whgB9+YrPUpsnM4nwuLwzSzNk5tYAcvvvzVph/E1GwsqKaQvhkGV2bQHq0jrbVYyowSjmL2vIE4cSRfVJbg81PhtW1kjgP1bgR5kpOAXR0iPimnp5LF5DbZmjyKs4uLqUxxOOskvq6a2vYBcdxeCuYKTu3E/7MAfmnGuxFlXhYa07Dn+NS4DTXydpPFdBE0l9Q67dHNAuwFXHZfX1WM8STVMDHtoaJro3vcCYy8gaD2rAkm3l1XHezHhyfizjSGhxWWRlCBNLMGGznBocQ0Hlc6EjW17dV6mw+mosOo46OgpY6WnijIZHHo1oyD69TuVePHzZzeXljFaRXY+8HKSRfS4DgBf3W5pEUniFxbMcvv0uD8kcz7w0xO+Y/wCEpkPH6r/xB/hXSeW3RYAE2vuq/E4fTaSeISOjJ1Y5p1Ba4FvwzgXHMabKaZDdQmyXhdpvm/xqWrCLMNgRpa+DG+CsTppoJzJXZ2Rsb3eWSQPcGPPNgqIyLhps5jrDlI7HMSmquHJMJrQY6zC6t9HLHe4YYwW5AedmhlzzJKsceGHUHGeEYtUyR0ZqTNA+eR4bG+YM/VtJOgcWmT3hjRqWtCo6iL+TXbPFLYNoOJKcuLQbH0iIWd7hkJcepKjpmnZ0C7jYAutcAAAdL80lzXN1tJ8mpDH3yHpIL/2bJyeVucjNcNAIHney1j0ZvgELCNQLNtYA73vdMDVvxd+acgnBLb/eBuBsCDZNCQZfi7800OxyK/cyOG4dZEDf1b23cOptclFG8dzJ/wCIkiRodIegKbdE2KIG4aLEaZgBf3W5oyGn7zsth0JuTsLo3yjumabEJlkrbj3t/NKgsea1rBcgtINtRZ1+W24T8JsbDUEXt0PMKPPIDNITyaP8QRU8471uv3Xf4iimA9I9xc5wNwDYeWl7pptibHVztb2BPxKb72zLEa3d/iv+SS2drZJI3OZGTqC42uPJFMCQBkHMtOmoAuOZ926epnHuRfe5t7uX0sorZhJr938/+SU6djRqQ0IobZMJA5pDpAFCNWy9sw+abfVs5FOibROMpROlaOarH1o9oJmSvY31nhOhbls6dNuqGgeI2VHLisbT64VbX8RU8d/1l7eapKydzUvq477qNPXtaNHWXOsX47oKRpe+pYwDq5YnF+1OJ7y2je6W/MbJ6MUpndY8SbI+zZBdTYp8w81xXszx6vxiaWV+jA+wuux4axxjaXbqZRoIskv1F1BrInONwrdkTXDUJL4Y7bJGhnjTkHUKsxikZJAWuYCtRVwtaLtCpMSbdp9yFwyPk4NxvRHD698gbZriuU8YYk6OVz2v19+6792h4eaiGRxFxbT3rzD2gSOhq3QHR4NiF1Qm+jHK/tENxt5A/WH5pxuMucbukJPmVkM5CWJCBcEro5fZxrK4mzZi59s/NSWYybDxH5rBiolGzkttTKPvpUV9TI37MZI+8fmpEeNHTxH5rnba2UfeKW2ulH3ip1LWejpLMbPNx+akRY624/WH5rmTMRl5k/NPx4mR94pami8iJ1GLHWW/aFSI8dZf9oVy1mLWt4k+zF9vF9UaFLyIs6mzHWfvSn2Y4z94VypmMm/rfVPtxk23+qnWyvfFnUxjTD/OlNy4wDs8lc0ZjJ9r6pf2yev1QoDeaLNZiuKF2bxFVEc8k2eSOYMOYNN+Y3/gs/VYmXk+I6q04bDJsO7yRt3PmJjNzsAB+eZdPiwvIZZMikqRzy6F0m6F1NnCGgggqQhVyhdJQum2OhSCSgiwoUgkoJN0CQrMhmScyGZLYKFXKF0lBPYVDgd1TgcOqjXQulsJxLakro6exIvZSXY+8D9W0qiBQ+KNjRTlFUT63FKuo9aQ26BQySdySiQQuSZSlLsUgghdURTAjBKLRC6LChaCQEfxVJk0OIA6pBKIuCViokB56pYk81Ez6pWdNSKTaJjZy3ndWFLUtq6RtDI4MkY68L3HT+j81Rh6ca/YIaLUmaB9RVNAjrMPFRIwWD5WG5HvB1Ru72WRlbijWU1PELxQhuUu8mt5Kqp8QrYY8kdXMG8hm0HuTb5pZX55pXyO6uN0irOgdhbX4l2z4HM9t3MkmmPllhfb/hC9aQTF+J941wLcma/kGary5+i/B3/aNUVGW/o2GyuB6EuY38iV6Qhc6N3dZ3va7WxOxWUzqwvizVwVkIpo8zHS+AWDRsud9v1bS03C1FEaT0Vs9c1r7AAlojkO4J2NitfSSYw2LNTwsex3tuII+C4Z+kPxJjFVj1FgtbSimpaWITRkMIMkjtze9iALC3LVc01UTrwf7EUNLNUU9mmIVdK+5b4C4AW022KnUsgFyMOaARbVzv8ANZnDcSkha0xyujuy1gdB8NlbUmL1Is41T9AeQ6lcconuIuXkejNmbTmJ7ZLWuSDp5p6Odk0Agkflfe8ZPq+YPxUKjrRUMDZXlxAubp589G8HJrlsD5FZ0Wg3PkdK1lRSOeRoJGtcHEe8aFGaiUQVkDHPcYnNsDvlzA/S6m0c1L3bA6plbe+ztNkckNEGnupnMeR6w3PvUSLqxhjHzejRyOs4UzLje260VJR0gbQyytOVrQD5EON1jMRlkhLpWVMjnk3LnC910ngLgSnrOH6XEeIpq2eSqBmFIJzHEGO1bcNs4kizj4ueouElBz6M8mSONXJmh7G6eGpxquxCkhvTUkTw6S9wZHg2b77Eny0va4XU+/Zc6j1D/gCz2CQU2H0EdDQUsNLTxCzI422aPh189yrOFrjoHOyjYErpjj0R5GXP7HZPkeTDT/0j/hKjvmDWsJ5PA/upeWRzMtttj0UWpgmtcuL/AHgfwVEWMz12XIZg1znNvqDbcjQD3JLcTi071zh4hlFrXtsAPeqTGoKtrXGCRzL72XLOL8Q4kwouqIRJKR+IlOMbM3OjsvE7G4zwtWYY2OKeoczvKZsou0zN8TA4c2kgNcObXEHQrK4xL9vdktFjFFLJV1/DUrKhmd36yWGO2VrzuO8p3RvOv3lxL/tkrqR3d1UbmyDcOXW/0fOLKHHJ5qXKxsGIMmppYnaDvo7yNB/pwyuA/DS+SjLDVWXjyXwdDwnFoq7CaStppe9hmjDmvI0d7x9R5EJ30sONmvaznoCG+836Lk89bVcGcP43hr83ecO1oYXscQ51K/K2N/8ARDX07QOoedNVm2drsJFnd+4dHm6rEt0GR0zv8dWwnMTYAWFuY6/NIbVgsBGviI+JN1wpna7SkWyvQPa1TjbMPcbLRYm+iHKzvDa1jYXg+2mxWNDpSSdQbLhY7W6YixzWSHdrNMNbOIGwuUemQt6O9urWGNgB3ITZqg1uZ2niA+INyuDHtep7atkP9EJiXtegFvDUHnryR6pCcrPQMuJRGWXX7o/xBNsxCJsjbu3Y63uzFed6nthDQXRNmDhsbf6uqmXtcrpZ2thjlc+R2UXHM8k1ikPc9My4pTteXk5HO9Uk6B3n0CgVWOwQgtmyDLsHE+H+i4clgOFoccr6NklV672g68rrQScO1csRa2rmivyabD5bJULdssn8T0ndySNkDAxlye8JUSp4wo3wOyzsdlF/W8x/C5+C4p2l8K8VUdc30fE6qakebFhdo23PTdWHC/ClW6njdUSvc480KI7Z0qXjChZq2qFrEk5ibEDS9+vlpqmJO0Ggyi9VEDbXVZmr4LlqIHNMjyDyAA/Jcf4+wGuwGpdI18pivrcnRXGKJs7lW9pWGszWqoyR5qgru1ikbmyOc63QLzu7FYwb53G/mkPxa48F1qsSfZHtivk7NiXalVSlwgafisvifG2KVHrVjov6JXPxV1kouwJcFJVzvvISAed1ahFA8l9F1V4wZnl00z5Cd8xT+HzvnA7puVV9HhAMgzEuWuwTDRG1oEY1CUqXQRUn2dj7EKN7MMD37ufcrt1B+zYFzXsypBT4XTjKBdt9F0yhHgauXIzWJPYAmZngFLLsrTdV1dUMjBJKhGjlQupkBjIVLiJBa4BKlxFjyWtdqmz+s3RRF2ZDieBrqR+dt9CvKna9hr/tR9RGz3r1zxHEHUrwPNcQ4zwD0qeQOZcEdFrB1yRljsqPOJadraoFpW9xXhoU9UWtZb4KEcCd7A+S6Vkicr8aTMbZD4rXPwCR3qxj5Jl+ATfuh8k94/sj6eaMv8UPitIcBmH80PkmTgU2v6ofJJNMXpl+igzeaF1dHA5huwBNvwiW2jbJ3EHhkvgqblHnPVWJwucck19nT+yjZEOMv0Q+8d1KPvXdT81JfRSj7qbNNJ0RsgUWIbUPH3ilioeeZTbong2siyOtsmKh01DyDqukcMxGLB8ODh/Nd6P6xc4fRwXMWtu8Am1za/Rddpqc09NBC7eKGOL3ZWhoH0XV4nbZcTj+ZDMk3QuuYVCsyF0m6F026FQd0LoIJNgHdC6F0LptgBBBBJsAIIIIACCCCaYgIIIJgGhdEgkAu6F0m6F0xUheayBN02nYnRsdmfEJbfdcSAfkQUWFCcyMp2eeGVvgpIqcj9255B/tOKEIpiz9a+ZrvwsBH1IRYUNByVmRFgklDYbkHbNofjyTlTSSU7A574XX5Mla4/Qp2FDYJ1ScxKlGmghgD56phke27YowXFvTMdvkbpNLTxPjMlTUiFo0yhhc93mBt8yErCiPdHe6UIc8+SORuV2znaWHmn5YsPjYWtrJpJh0gAjPucXX/u/5oChkHqlBNBLGipMhseBRhICMJhbOzfox102FT41Xx4fBWPeIYWiV4baxc4j4+Fd3pONKx8wIwMRNHrGOW5+QauN9juAYxQdmQ4g+y5ThlXVSSsqMzbZQ4RXte41Za5AB6reYFXwNmbUOmMJbsLA3+P8AzUPk9LFH7UdPocco6qMyVNC8O6vny3+RVLiceE426alrKOGWnlOsUsYkZtYaEcuqra3FayTDs9MZHulBDHBugHM+/cDzVbRVFVAQZY3tA52XNNmq4GMS7HOFKxxfRVFZQOuS0RyZ2k66kPv15EbclnKnsRxuKRopMcp6hucZnPhyWsDtZxuL28/Lkui0uL5Wgm5U2HHo84Drt87rKSTNY58kemcrb2McWsYI4sUwdzW7DvJNPkz4fBR6rsp44pA4NbRVDhs2OctJ/ttaPquzfbMJ+8CnY8Yi2z/VZPGWvMyr5OAPwrHcMa5uK4RW0wYbGQwuLP7QGX5FN0s8lTO2Ghp56uY7RwRl7j7gLlehhikRNy5G/FYmjRyXqs3j/ISqmjmPDHZxX4pLHVcSD7OpB4vRg4Onk8iRowHXXU+QJ06xNIxhBiADQAA3oBsqmsxWKwuSbqvkxlvJ9lcIKHRzZ/Ilmds0UWJiGUZ9AtBQV1PMAWu1K5jV4kx/iDiSk4dxKKefI+QgeapxsxXB2aCRptqnnxhzbFZTBcbjngYc4181pKWpa+MXNwocaNFIi1lGDd2W/ks7jWDwVMRzRNPUWW0s17dNQoVXS6FzQknQpRs84dpfZzSVjZKiCANeN8o1WM7EKjFeFePpcJtI8zxmopGt0L56e8jWA8i+MTQ//OK9Q4vhzZWOs0G+4XNOJ+FZqXFqXG8Kyx1lHO2oicW3s5puLjmP4K5ffGiF9rs1vaXR0FRxNhWJRy5sI4voPseqmaL3zMc+nkHua+V2vNjAvHGKy1OE4pV4XXBzKqjnfBMwahr2OLSL89QV2fjrj7iOLgKm4NbhccTaV7ZYq8SOElOWvcWNiAtlDA4Na4m4AHMZjxWppKiqnmqKyokqaieR0kssri973E3JJJJJPUlV4uNwux55qVajIxcDmfklDF2H1sxQOGRchdIOFjkAF1o5vvHPtiLo5D7Xi6OTBwtF9llOxJzZI+1oR7SQ7F4jycmDhhCQcNIQP7x44rGb6FanskoDxBx5h1P3ZdFG4zSDoGjT62HxWONCRyXcf0VcHiOJ1+JubfIGQMPn6zv+BTN1GxRc2+T0jguHNip2NDBt8grZtGy3qpdAG93orCNgsNFwuZ1wjwZbGcHp6tj2SxA6aaKpocFZTnK2MG22i2VU1uYqK+PUWRuDRUjDfD6o+S5n2ycORVGFiV0d25srgByK7MG2aFjuOI2zQ9y/VrrqozJaTR4mxjh/0DFZYXX7tzszPIJdNh0DADlC3PalSNpq03HiY42PksS2qAC648qzLSKZLgp2NtZoFlIjaAVWtqnX9ZPR1rNiCSm3Q00i5omgS6dFrsChdNPBCweJxssTh85lkGQFdQ7McOmqsUilc3wxi5WUi0zuPBtIyGigZbVrAFsaawAAGypMDiYyFhA1sr6nb4L2XPMuIcp0Wfxhsri4DQcloZWkhQqiEPaQ4fFSmVJWZKnpZGy3JurFpyttZWQpWt2ASXQNBvlCoijP4jT52OzNuCsljGEtcHHIPkuiVULSy2ULP4wxrGEADVJyouKOL49gsb6kkMFx5Kv+wGW9QfJdJqaJsshc1u6bbhgJ9QLPc1Rzo8Pt9gJD8Ab7AXSzho9gfJIfhg9gfJPco5i/AG+wPkmX8PtI9QLp78MHsD5Jl2GD2B8kexhSOXScOt9kfJR38ON9kfJdWfhQt6o+SZdhIv6o+SfsDRPs5RJw432B8lHk4cb7A+S647CB7I+SYfg49kfJUsoeuByCbhzpGCosnDbv3QXZJMFad2A/BRn4HHfSNP3EPDBnGZOG3Zj+qCjycOOH80F2h/D9ybRBR3cPf7oI90hfTQOO0fDw9Pp+8jAjErXSf0Abu+l1rSbu1K02NYTHQ4ZNUuZlc0ZWeZdofoSsq0r1/Ae2OzhzY1F0jjOXyQy+SXZFZc5ypiUEEEBYpBBBAgIIIIACNBKQJuhKCUgmkIJCx6JYATosOSpIVjQieeSMU8hPIe8qQCjLgnqDdDPokntN+aU2jkOzmpzvLJyGRFIakR3UNQPVaHfFMPjkabOY4H3K5Y8kI36m9kqKopC0jfRBW8gZzY0+8JNLDE+oia6JlnSNB05XT1F8lUlL0x2E8AcBcVdlmHVuNcN09XXslnhnnFRNG5zhI4i+R4+65o+C1lV2AdmVYP1WHYjR337ivef8eZYvIk6ZrHC5K0eOs2VFYdAF6lxX9Gfh95JwjibEqP8A/l00dTby8PdrL4h+jLxIyXvcO4nwapa3UCogkhB+Aa8JrJFh6ZHARYjS1vJOgOIvYm3NdYxbsB7SxLeOiwms6GmrIowdOj8h+igu7Eu1hkLGfyZGQ30biFJca8/1ipSi/kl45L4OajS5OiSWm1xe3uW9qeyHtMpSS/g/EHkbd0WTfRjjf5KtxHgrjqFn+38KY9AB1wuVrfowBNyj8MWkv0ZUJSsJsGxCnt6RRVcPUPgc0j5hQpGZPvAeRTUkQ8cv0GE7TQy1FRHTwRPlmle2OKNguXvcbBo8ySEw17QfE4Bdy/Q64Mj4i7QJuJ62LPh3D7RJECLiSqd+z9+UBzvI5EpTikVjxybPTXDHC1LhfZ9hfCVS3vqeloI6aoDXFrZH5f1hu03s5xcd9bqJSdnPDtLO2WD00RtdmEDqgmMeW2Yj3uW0c2+iUxg5rgeRnpwhqiodg9LlDWxMa1ujWgaAdEw/A6d38235LQ935Id0oc2PWzLy8O0zhrE34BQqjhmA7AD4La9zfkh3A9kJbhrRz+fhhtvA6x5WUKXhqobs9dM9HHshIdRg8gE9haNnLpsCrmerKVBnwfFxo2QrrLqIE+qE26gafZHwVKQUcWrsLxoOIzlU9ThuOtJNnO9y73JhjDu1h+CZODwH+bb8kKQUefZqfHYz+ykKgVZxljS51O7TyXoqbAqd28bT8FHk4ao3+tC35KtrF2ch4DxzFBO2CanlLfMLtnD9RJLA0u2sodHw3SQSZ44WA+5aKipGRsaxrQFMpIcUyfTeqnXtu0hFBGW7p4gLKzZLgq6un0JDVSV9AJb2C1T2AqFUU4Lrgbqk6IlGzlXFfB9PXMfnhaS4dFw3jXgurwuR8tNGXxX2tsvWtXTZrtLVmscwOGrY9j2DUdFrHJRlKNHjZ0rY3lr/AAuG4KT6RF7S7Vx72VQ1JfPSs7uQ63bpdcaxzhLGcJle18T3MGzgFvGaZDbQ338ftId/F7SqnUtWNCNeibMVSNwU7I2ZbOnit6yZfPH7Srnx1PslMPjqPZKtEuZYS1EftL0B+jBPFHw7Prq6qcfo0fkF5qLZRfOF1HsE4nGFVs2H1Elg9+do+ACnKvtHCbs9mYdUx92PErJtSwMBGq5thXEUEkIc14PxU2q4nihja3vA3MbbrkcTrUkkayuqWtuSoba+MuWCxXi+AvIbNe3mq5vFcIBcZgANyTYAdSUlEGzplZiLGQ+E2K5/xljbG1rYw++RtyeizOKdoNEXF8VQHtGgIOhP+V1geIOJ31HfPfM0Okvz5K4wE5GY7U8QdUPDtS5+Y/DOVz2N0rrWuVpcZmkxKozAFzGtDWjoFJwfhzEKogQUExBG5aQF0KaSoxlG2ZyGGoeQAD8VcUGGvNnSkAea32A9m2L1Dg6VscYPLmuhcOdl1HCWvqg6V/RxuEnNCUaOX8L4DPWzsip4C4k+tbwj4rv/AADw2MLomBwBlcBmI5q0wLhikogBFAxjQNLBamkpmxtbpqsZzNEiRQw5GtAarSKwaNFFpxYKRnDQsXybLgccE09vklCZvPRJfPHvdIpsYkYOiYkbbknJ6ll91WVtYfUBQ2QNYjUxxNNzyWarJHTyEn1VNrJe8kdfUAWUJ4QNEcU8fRL9GZ0T4alZVlI1RE9Hb0Q9GZ0UqyGVIZCNMw8k26jb5KwISXNugCB6G3ySDRNtyVjkSsoRYWVRoRfkiNCOgVvkb0QyN6IsLKR1EAbZUg0I9lX2RvQIZG9AiwM6aDX1UXoH4Qr8sHQI+7HshNMo5V2ugUuDUkQFnSVGYe4NI/4gubFq6J27SRjEcJo27RwvnI/pkD/gXOwdLlfQeFHXEv7PMzO5s46kWTqTZYPk4UxCCVZCykdhIIIwmkDYSCMokwTAlpCUkJgQQsUdkxBjdLabJpKTF0PjZJJKSjVAwxqU6zSxTbPNLQTbbJcZ8KWdk1EPAEp+oQap8CJn6ptsz2yMLRqDewSZt0iPSRpvzCozb5PRn6LeIuj4UxfDGu0psUe+19g9jB+bCu8YfMXRLyx+jXXmDG+IKJz7d6xk39h7mn/GF6TwWpzsDSfJefkX3M9HF+Jo4tbI3BFS6sunw26yo2Gch6IZT0T2XyR5fJMSGmtKcbcHojslAIGOMlkAH6x4+KdE0hGr3H3lMWRjQqtmKh7vNdWNPvAKcErho0Na3oAo+bRC6ibbBJIlCcD1ilioZ1UEm6TdQaWWgqGdU42oZ1VNmSw+yVMHKi5ErPaS2yxnmqYSuCHfOS7HtZd54/aCO7VTekHqlekvHNDiG6RbWHUIw1vkqoVTxzSxVHqmGyLExg8gi7sdAoba0gWISm1gJsdEgtEnuQTsEYhHkmfSm33CUKpvtBNDVDzYhfYJ+NgHIKKKge0EttSPaCTtjVE0AW5IaeSiCoHtBD0ge0EDuiS4XTEjB0Rd8Pa+iLvAdzdMdjb42uGoUCppm6lWZe08028NIQRJWZ6sw9soIsPcVnMW4ao6m4lp2m/kt1NGL6BMPhB9YXVKRk0caxbszweqe4+jNYTzaLFZyt7IqMuJiklb8br0DJSsI0YFFko2k+oFopkOJ5yquyOS/wCrqZAPcFXz9kteNGT/AN1emTQA/dCbdhoH3R8k/YxONnlqq7JMUO0jT8FVnst4kpajvqZ7WyMN2kXXrc4cPYHyTZwpnNjfkh5JMSjR5vw/D+P6KDurMeetyhU4X2g1t2vkiYDz8VwvSAwmP2G/JKbhcY/m2/JFmh5mh4M43ebvrx8QSpb+zziuuaI6jFZAzm1oygr0gMOj/dj5J5uHxWHgCNhHm+l7Iq0uBnxGpDR91th/BaDDuyKiDWuqHTTOHN7zr713MUUfsBK9EjH3QjZjOZYX2fYXTBrfQoABzy3Wlw/h6kgADYWNt0C1LaeMfdCdjhYDcNSsRVUuGRRgHIL+5WNPStbrlspLWAJ1tgFGxVCWReSkMYGpnvWtPi0SXVUdrXSfI0SS8NSHzqE+padrlNPluFKRZNdPqo8s/vUOScA7kKLLUjzSJbsmTTjzVdVTDmU1NUeajOfm3VDQp5vqkEXRNTgG10FRA0aoyLJTQlOWUjQashZOZfNDL5qShqyKycshZADeVHZLshZACbIWTmXzQIsE2A0iS0lIArJVkLJQCAOEdtVT33Hc0TTdtNTxRD+zn/41jCbMt1V72h1IqeOMafe9qx8Y9zLMH+FUBK+o8eNY4r+jyskvuZycApBt1S/1f7x59wKSRH7LviuRs5FwIQRkDkLIrKChKCOyFkAFZCw56JdkLIATZKGa+gHxRgJbRYJpCboSGu5u+CcETeZJSQUsFVRDkJmjaG3aE20Ep+9xZJAAQNsINS7IXSM2tkEik7HumhqnYt0DTJLdkl2yNuyKQ6ILI8m6Q05XB3TVHJqU0dlRkb3sgrTQ9o7Yr29LpJGX8sjZf+Ar09wrVtfYE7jReQMCrhRcdYTVuJaxslO2Q/hLGtd9CV6d4Sqz4Rm1BXFlXNno+O7jydYoZbgAlT2aqjwqYOa033Cu4iCFgdA7ZCyUG6IZfNACEEo6IkAGkoFIQAq6F0i6LMFIDl0LpvMEeZUkAuyFknMhmSoLHLeaFknMhmRqO7Fa9Udj1SMwQzKKBoVdHmKRmQuigF94UWdNE3QuAlTHdj2dH3ijg+aVfzQ3QNkgTOGgSxM481DzIw+6Y0TO/PVLE56qBn96POFIuSwbUFKFSeqre8HUo+88ygd8Fn6SfNH6SepVb3vmUfenqUwtlj33mUXetO+qgCU9UHTac00hE8yR2skOLORVRVVndtJLiFRYjjohuC8j4q0hNmyL29Ukuaea5rNxpBE8tdUEfFNnjul/f/VNRJs6bmaklwXMTx5TDapt8Ug8fU/Oov8AFVoDZ1LMELhcrPaBANqn6pB7Q4f/AIj6pUwTOrFzRuUl0jBzC5FP2jQs/nmn3lQ6jtNiA9dhT1FZ2Z1TEOaQ6rhHMfNcNqe09n3ZGBVtV2oG2krUKDDaz0A/EYGesVGmxqlj+/ZedKrtMnedJtPIqsqu0Opd/PFNY5C2R6Um4kpmj9oq+o4tpo9O+svNVVx5VP2nKr5+Mqlx/bFNY2w9kfk9LTcY01/26Om4niqH5GTi/mvMX8qal5/bFajhPiCR8rcz/mk8ZSkn0eiqTEXSAHOD7lM9Jc8aOWD4erjLG05tVq4ZCYweqzcSyZJKbam6jSSElJe5JJSSAMm6BTbnWCbfURhMZJbunWkFVvpkd7X+qcjqWE7/AFWcy4lg47Iim433ATrRcLKjQUgggkMCCNBABII0EAEggggBOXzSbJxBADdkpgzOslIjI2ImR2zQSfcArgrkkTPo8s45UGpxuvqd++qZZP7Tyf4qG/VDMXjMdzqjuvpsb+1HlZHycqyoFqXZCy5WrOKxm3VCwTiJLUewiyFkvZC6mgsbsjt5pdkLJpBYALIigUaAuwkECjsqSBKwwifoAg3dCTYKQAgggUIA907H6wTYS2lW+AJF/NNPPmhdIcUgkxD90h3qlLekDdSwQqveRUxSA2vE36afwXo/gvEnVPdVDT4ZmNlA6BwDh+a84YmGWpcosHQkn+24LsHZbXukwKgdmu5rTG7+q4gD5ALDIjt8d/B6P4dqM0bQ7potRTv2C57wvUPfCzXay3VE45GkrlZ1lrGbtSteiaidsnwQQkNIQ/ZNFOvTTtkCYm6SjO6NACEnxJ4NR935IAj3KFypOQ/6CLuz/oIAYzlDOU6YtdkXdeSAEZ0M6cyIZEAJBR3QDULJFCS5JzFKDUkt0QAMxRF2iSWlCxUyYALihmKRYoWSSsKF5/NDOmTcIiUUVY93vkj70lRroZkCok955hDP5hRC5DMVIJEvvPNKzqJmSs6bYyWx6J7zZRmOOiErvCrTJbIOMS2iXNeL8RMYe5r9gt3jkloz8VyTjee0cvuK0jyS0YDH8emFWfGqZ+PTe39VV4vK51a7MbqC59+S3jA5p5GnwX5x2b94fmkHHZv3n1VAXJBKukR7ZF+ccm/eJBxuY/zio83kkFyNUT7JFzLi87te9TT8SmcNZFVh/vQLrpqKJ9siea6Q7uSDWPP3lALkq4TpIXsZL9Kf7SJ1Q4/eUW6F7qgeRsfM59pNmc39ZNEhIJRQrbJLJzceJbXg6YmVni5dFg2EXW24OI71nuWWTo6PHl9x3LhRwEbLcwFvKd36pvuXPeFnjumacluIJrRN9y5W6O6ic94Ci1FZGwb6qFXVoaDrYLM4piviJvskBoarE7A2doqatxljAS51lk8T4ga1pAfZZHGeIyb2kJToVnUIMajlkyh9lc4fW948DMCuJ4DidTUTjxWBXUOGnSOya72us5x4KTOg0L88YvuFNadNlBw5logp7dlgzZBoIIJABBHZCybALMhdCyFkgCQQshZAAQQQQAFB4hf3OAYlUfuqSV977WYSpp2VNx1J3XBGOSf/AOvnHzYQrxq5oif4s8yE3KCCK6+qX2o8mT5s5rlSbJ8sKSWmy4ejmcRghJITrgkOCRIgoXR2KIiyYIK6O6ABQ1SbobQSCBSmDXZSAkAlLyaJYACGeMDdXY6EFqB1RSSN2bqksBKkrUWkFLIKSdE0S3QScCbG6W1N8iFpLtkpJOyRPQh26Ii4slHdJKQxVec0dH+GFwP/AJjluuymqLKKSAOIDKguPuLRb8j81hKz9nB5MI+pK0XZtUFtfVQF1m92JPecwH8VjkOvA6kemuDat7oW+LoukYTMXRi5B0XH+C6pndN8XILqGDTtdGLHkuR9nezU07rkBS2O0VdRPDh5qdGbpWMU4XTT1I0TUg2SsBmybdIGpyU2VRidV3TCM1kwJstY1uzrJs4kB95YHiLiJlKxznSWWOm7QYmyZe/2TSsTdHbRifmltxH8S4hH2gxfv1Jj49hO9QnqK0dnGJDbMgK4H7y5FDxvTO3nKlxcZ0pt+vS1KOrtrGW3uj9LYuYR8XU7tpj81Ij4rgdp3p+aKA6QKmNGJ2HmueN4ngP865Ps4kgsP1zkqA3vex9UnvWLEN4iid/OuT0WPx39clIRsxIyyIliygx6P2ynRjcZ++Uho0vgvuiOTkSs8MZj9spYxhlwA4lOht2XTmjkm7Kr+1GnmUpuIjqVIMsSEixUIYi3qUsVrTzSGSsiTk12TPpjUr0tqAHw09EMh6KP6W1D0sJNASbWTcxsE16W1N1FUzLumIqOIH2iuPNcd47mtHJ7iup8RVTO7PiXHuOpmOa/xdVtAmfRynEHZqpxKilPVniqHeSYLV1xZwS5YV0SXlQyqiKGUE5ZHZA6G8vkhl8k7ZHZAqGcvkhl8k9l8kMp6IBxGiEnKni1I7s3RYajOVFlUjJ5IZPJFhqMNFitdwxKInxl2x0WXcLBTcNrxEA13I6LOSs1wtRlydx4XryAG5tlt4K4mJvi5Lh/DmLkFvj9xXRcIxHvo2tzC655xPRuy9xOqe9pynZYviOslZE4grWvjfKzQbrPY1hznMcC3kpQNHLq+vqZZyMxsoj7v33Vti1D3NU85dLqLBEHvDQN1aRm0XvB9JI97XW02XX+F6R4DNNliODMMIZH4T1XV8EpO6gbpqVnPo0gi+omZYxcWUiyTC3KwBOLlZtYMqVlRhLbskAjJ5IZPJOIIAaIRWTpF0WXzQA1l8kMqcQQA1ZDKncvkhk8kAM2Wb7UH932fYy7f/Z8p9znBv8AFaghZLthdk7NsY/E2If/AFmLXB/sRM/xZ5vshlS7BAgL6ezyGzAObflZJczooLampd6pultFc7VefsZsdfE+9y1NuagYKyTR78oQFDL959/ihMnURZo5pLgz9435p4URA1v80TqNo3CsWoyXx9UgyC+if7lo2ASe78lJMnQ0XHokfrjsFJDB0SwOVkmhxIzYpn7lONpT95SmBOBNJF9kdlMwcrosoHJSrJqQWIVVRL4GCE25PFNuTRFWIuiR2RpC6FIIIJCEpJSkkpoaBU608buht9FP4MmMXEEQGz2PDv7JI+oChVA/2Fpve8p0t5BDBJGxYvSSvJDRMwOt7JOq55/kzpxcNM9DcFTuLI7He1113AJQGtB6LhHCNU5koAPPkuwcOVDnxMuei5pnpLlHQKN9rWVjG+6ocPmzNGuyt6dwcBqswJ7XXCIC6aYU63UFMBmcXWY4jae6dZamQXWexxtw4WSbA4X2lSTNgls62hXDaqWf0h36+TfqvQfaLTNdDNmHIrhBo8+KmMi/iW+Ixy3wIoqavnbmZK/5qwZQYkAD3r/mtpwxhIe0ZWDKNNlrqXhszszthBanKSRccd9nEqmpxSmJHevFvNR2cQ4nEf22b3rqHFvCrmQud3VrdFyfGqQwSkgWsbEKo0zmzxlBXFljHxbibbeIKTFxriLdysolAErVQj8nOsuT9mxj46rm7k/AqXBx/UD1i8fFYXJ5JTYiUnGP6LWbIvk6HF2gyC13v+alxdoRFv1r1zQQnoj7gpeuP6LXkZF2dUh7Qx+9ep1N2ghzg0SP+a48IXbrd9m3CE+L1Uc8jXd2DoFnOEUaRyzm6On8PY1WYg9rgH5TsVtcPiqpGglTeE+EIqanjjEOw3W2ocDjia0BjQVzyaR0cmMbTT21CAp6jXUreuwhlvVCYfhLOgSGzFiGcfeTjGTg6laqXC2i2gTL8PDRfKD7kgKEPIGqj1NcItzZWddSlly1hWOxx88TZCdwUwJs+ORx38agv4oY02MtlzPivG5aTNy06rmtbxnWOncGykgLSONy6JlljDs9Iv4qi/fKNUcUxkftl5xHGFf+9SHcX13OS6tePIj6rGdux7idrojlluuc8RYyKnM3OST0WMqOJaqbeQhR4sRfI8BzrrSOOjKXkRZPkYXyF3VF3VuSkwNDmB290rIFZKVkTuvL6od15KSQ0GxKBMdvW+iBONEbuvIId15BPZmdUkyNHJANCRH5BDu7HkgZx0TRqECdIeLB0CIsHko7qkjmmnVTwglySJThbkEhzmjewUF9Y7ZMuqXdUCc0WLpWg6AJt1Q32VXGYk+sUgyEc00jN5H8EyapHQqOZrnTRMOcXFJO6bRDk32abh6qlD2gO0XX+DZXPawusTYLhmEzmKVoBsutcEVMhyDNobLDIj0fFm3GmdgomNMQNt1DxekL2uDQNlOwQZ42jqArWTDnyD1dVgdRxnibDHBxdbdVvD+CyVOIsZl0GpXY67haSrJs0a9QrXhvhCGiIfkZnO5IunZDZWcM4J3EbCW7baLZUVGWtHhU2lwwsttop7IGsaBZZTZUWQJGhoSQjrHDOQEy1ywZvEfulZvJNXR3SGKuhdIuizIAcuhdIugDqgBxLTY2TiAAggggAnDRYrtpd/8AhziLfafCP/qsW2WG7az/AO4FW32poh/fC38df5Ikz/FnnlCyOyFl9MeSc9p4WAjTldTAzQWTcI1CkhugXDRKQ06MoGOyeIROGm6kbVEdwsmntun3BNOCoTRGLUjJ5KUWXSe7QZONkfIOiVlHROlp6I8vkmkJIQ0JbRpdGGnogBoUJFJUJumpNQnSNU1KNAh8iGH6lNuTj9CmykZvgNBEjSE2BBBBAgJLuiUitdMBNR/3Jo/3h/IJiBzWTte4kBrgbgdFIqR/sTT/ALw/koZFwQsMn5HTj6Ow8K1JMkZuLEBwI6EXH5rsPC9R+rZr0XBuDasGnpHbZowP7Ph/guwcK1QLG+LpyXPkPRxyuJ1LDZRZXtJKNFksMm09Yq8pJtvESsaKL+KS9k+12iq4JVNifcBMCURdUeMx3zK5a6yrcUbma5SgOQcf0+Zkrbclwisb6Ljb84sC5ejeNKN72vNhqF5/4zpTT4mHHS7lvjJmrVm94BdHPLFFe4c8A2Xb6HCIRA0RtFgNrLy/wbjZw6vjL3ENDwb+4r1XwpiMNdh8NRE67ZGApTQRkVmK8Lw1cLw6MargfaV2f1dNJP6PHfdzdN16zZG1zNhZZni3C6eqgkaWXcAUoSaZM1sqPB80EkE7oZWlr26EFOMZsuu9pnCUBMlTFEGTMN7gb+9csMZY8tcLEFdSlZxvE4jbYxZLDPJOMaLJ0NCBUMtj8k4IgnA3yTsUbnvaxgu5xsEm6LUSbwtgsuL4oynjbdoILvcvUXZzwzT0FDCxkYFgNSsV2McINp6dlRPHd8hzE2+i7xhFDHFG2zbAbLmnO3R0Y40TKCmZGxrWt16qzhht4iEmljbppon3uDQsGzoSGZWhR3tb1S6iTVRZH+aXYBTBvVRpS1ov0RzSaqtxGpa0ZRc9VSRJGxSpj6rnXFuIQwiUvO+yu+I8TMbHWcG6LivaLxIImSNMovy1WsIbESlqrMf2iYuJ53QRE3N9VgjHfdWNTUOqJHSSElx1uojyAuuC1VHnZZbOyM5tk05PveAmnEdVVmIiydgOV10m4Sc1kDZcU9aWtyl1ko134lT59EjMgpZJIuDXG/rJBrvxKrzIsxSHvJlka38SbdXH2lXZkZd5JgnImvrCRoSmzUu6lRS5AuQDbZI793tFEZieZUe6F0CaHe8KLMm0NUCodv5pWpG6ZCWNkNgxV0EYaU5HBI7kqJQui/bhdZ7OWyTPjaNVz/BsImqJWtiidK8jZouV33so4QqYIopqpjWDcNO6wys7fGUu2dK4Tw4mnYSzktnSYXo3wJODUDIIo2NbqBqr+JlmhccnR2lcMMaDq1oTzaNjNRl+Sn2SHmyndjSIZjtpZR6lzIY8zlKqJWRtLnaALPYjXd9LZujRopkykiPUvD5SQiYbJvcpYWRtdDt0LpGZDN5IAVdC6CCAFNSgkNSwgBYTibCXcIANBFcIXCACesL22/8A6CqP/Hi/xBbtywnbf/8A09quvfw/41v4y/yRM8jqLPP9kLI0F9OeWYOI/rQpYUFv7VqlRnXVee3Qk6HCk2S0Vkh1Yw8JshSJAm7KhNWNW8keXyTmVLDECoj5PJDL5KT3fkh3aA1I5aic1POBSXIFqMEWUad2ifnfZQ3uugiTobeU3ulO1RAIM3yAC6WAg0JQCCQrIWSrIZUUMTZCyXZGBqigQzVi1E3/AMX+CgqfX6UbB/vLqDdc+V1I2j0bHgqb/Zo2n7jy0e46/wAV2HhOoaGtBO64ZwpIWSkX0vey63wxU2YzVZTR3YH9p17Bp8wGq0VJJYgLD4DU6DxbrUUc19b3XPJm7RoqeXUKxhl22Wfp5dlYwy7XSJLdslwmqsZoj1KahkJTpII1STspIxfFFIZY3XbsFwXtJw4s7yTJqDcFem8QpBKx1gsVxLwdBikErJGkZmkaBaY3TJkeZYNZGnobrrfZDxsMMq48KxCW1NKbRSPf6junuP0+KocV7LeIKWpkNK2OeMerY2cf4fVZ6r4Z4kpC7Pg9bdvsxlwPyutbTM7PYmGYjHMxo8txzTOJOa7Pz0XmbhbtH4j4aayjxSOokgj0Z3jSJGDpruPetr/2yYRV0tnzuhk2cCx1/oEkgsR2hsYDJp1XBMXY0V8pA+8V0Di7ituKB5pHSy5r2s0rAyU9VJIXugmJJ9grSLoifJCYPJLAUoUVV/8ADy/FqUKGr/8Ah5P7JV2jKiO23Nb3sr4YfiuJCrlZ+qYfDfYqm4W4Ur8VrmRyQOjiuCXEcl6T4B4ZZhtHGGwtawNA2WU50jWKNHwvhTKaGNrW2AC19NH6oA0CiYfThkbbC3RWsDMrBp71yN2zpjEcFgL6BRqiTknZnaWUGe5KRTdDc8uqjSSEpcgJKbDC42C0VENWR53+Ek6LN45VFgPistLWxkxHRYTi+R8cJy9EwOf8cY0II5Mz9gVwTiTEHYlXulcSWg6Dktf2l4w4zvgBs52m657JIurHHizjz5Pgbe6yjyOTkjrlMSEHmFukcTk2ILiSko0SljSE3KO6JBIYLoIIBMAXQR2R266IAbQToYSbDUp+KhqpHAR08ryfZYSlZSIlkZVqzAsVk9TD6g/1CPzU+m4PxuZmb0YReT3AFFoKk/gzeUorLZQcBYvI4B81Mz4lWdL2eEFoqaz3hjf4lG0f2WsOR/BzxrDfZGQBouq03AOFx2Mjqia3JzrD6K6oOEcKiY10eHU5cNi9mc/N11LmvgteNN9nFoaaWUgRxSPvsGsJVpQ8OY1UuHdYdOAebwGD62XbaPBo4wMkETP6LAPyVpDhoIGYE/FJzo0Xi/s5BhnZ5i07g6pnp4WHkCXO+QFvqtxw72a4bG9rqp89QfYJs36a/VbuioI42ghgHvWjwymibk8IJKzllZrHDGJV8O8MUNLkFNRQxWFrtZr89yui4Dh7YmtvGPJQsPijYy4aAruieGkFYuf7NFGi/og1rATupgeALqkbVBgFzZRarHIojYPJIWUmXRoZKmNu5VViOMQxE5X6hZutxiecnKSAq4ufK67nEqG0XqWdbislS8gOOVNRuLtSmIottFJjAA0ClspIcalhJbsnApLCSkEtAAQG6NBACglJoJQKAF3R5k3dC6AHMyGZN3QugB26wvbWf/cKoH+/i/xBbUFYntqP/wCH9WbbSxf4wt/Hf+RGeRXFnAQUpNtclhfTnlmCd+1YpEajOP61qfYQvOJQ+3dKdskt3SjyQaDZaSUMnVPBuiPKqFQ02NONYbpbWpYACjsY2GoiBZHI7VNSPFkxMTLYHkodRKL2COom1VfNJcoM5SHJ5blRijNyhYpmTYlBCyAQSG1ONSWp1osmMGXzR5QjslAIKSE2QypwNujy62QDiQ8TFqRn9NV3JWOLD9TH5PKrRuVzT5mWi54beRVPb0bf6rovDlYQQ0nZc24c1rpB/ur/AFC1uEVBbODeyUlwdGCVcHZMAqTlZqtdh9SbDxBcuwCs0Z4lssNrPENVzSR39m2p6k3GqsYKk6arJU9b4Bqp0NboNVDdE0ayGpOniUyGfMsjFXbap+PEywg3OnmpCjXN8SW2AO3AVHh+MxuIDzZaGlqIZGgtcCrJasbdQNcPCwFMuwtjvXiBVqx7dk61zeoTUidSjdgdO7eBnxaos/CODzuzTYTQyO9p0DSfyWoFidClsYCU9iaMc/gvBG+rhNE33QtH8FHfwZhB/wD7dTj/AOWFvHRC3JNvhHQJ7iaMBJwNhT9RRwj+qmv5B4aNqaL+yuhGEdAh3I6BJzGoWZHCuF6SmtlgjFuYC1FDRiNjSWgAbBSGxW5BPRjrsocrKiqJEEQuLBSi0ABRmSZbJRqWBQa2kCVl9lHfEDunjUsKQZWHYpCsa9FZ0Rml9kJ0SsvdLEreSYrIVRSHu7FqyXFWCek07sjQHBbqR4IVfiDGmG/mqiyWrPIPaF2f4tPjLpIoQWlZj/s6xe/jpwV63xjDWSzOdl3CqzgsfshbxySRk4Jvk8tns4xR38w0e8pqTsyxYjwxRH+svUcmCxeyPko0mCxn7oVe6Qvp4M8uSdmGPXJa6naOjnFNf9mfEN/2+Hj3yO/9K9QyYNGPuhRpsIiv6g+SpZX8j+nieZx2ZY0PXrcPHue4/wDCn4OzDEHOtLiNOB+Fjj/BeiXYXED6gTLsPgGmQfJG4Lx4nCY+yon9pjD8p5Npr/XN/BTYOyzDwz9ZV4g89G5Wj8l2o0zGAAMFvckGJnsgI3ZXpickh7McGAu+OrlPR8hA/u2VlTcAYNBly4cwke25zh8iV0ju2dAkOEY+6EnNlLFFfBio+E8OYPBQ0zP6MTR/BS4cBjYAGRMaBtZq0z5IGjZMOqYm80W2UoRXSKluEkcglNwtoPiAU2etiB3UWoxWBvqvsjkqgDD4m8h8kv0OIfdCrp8ajbfxqDNxDTs9eUN+KVWDkkXroYm/dCM5GN2t0AWOq+L6CNxaaqP+0qufjjD2Ek1Bd/RKqhPLH9nRmysa1PRVUWmq5U7jqlkNoWzPd0Uii4qrKh9o6ZoHU7qZCU4y+TrMFUx1gCr7DZ2FrTtZcxwKpxSqeHEsY07WGq3GDUEzy10ssjj0zaLGUi9TY0tbC1oBdupP2kR+zaSBzVfR0McbRdtz5qYyFvQBYSmVqFNU1M5N3kA8khkJcblSGxNHJONDQo2sqhlsFt9E8I2i1gjJsjL/ACSY0hQaLJVk3mQzoGPApV0xmSsyAHsyVnUbOlZkAP5/JDP5JjN5IZvJAD+fyR5/JR83khm8kAP50M6azIZkAO5/JDP5JrN5IZvJAD4d5LFdtJvwBV6fzsX/ANxq2LSsb2yn/wBwazT+ci/+41beP/tiRP8AFnn/AJp0bJIARr6c8owAJ71qeadUy4WITjDsuF8kIlRnZOtUZm6ea5SWmPt2SmpppSg5BoOuIHJNuKJzk254QJug3nzUSd5ITjzdMSi6dGciNK4uKjlhzbKWWG+yLu0zFqyPk2RObYJ5zbJt+yBUNEBEjO6MAoEKYE61JaE60aoLigBumyUB5IyEqw6IKSE5T0R28ksIWQMrsYFoGf0z+SrW7lWeNfsY/wCmfyVWFzz/ACAssBdlxEfijeP7pP8ABXlBOWyC5Wcw12WviPUkfMEKxM3dyHyKT5KjLV2b/BsQsAA7VbDDMSBYLnULk2HV+XKbrS0OKjIDex96xnCjuxZFJHT6fERkGpU2HEhp4iudwYv+rHi+qkMxj8X1WTidCOhDEhb1ijOJD2j81z/7Y/F9Uf2x+I/NCQqN8MVsdHH5p+n4mxCklD4Kk6bBwuFzr7Y03PzSftge075p0DR2Cj7QquMf7RTRyHq0kKzg7S8Pa3/aaKqHUxZXD8wuGHFr/ed80PtQe0fmihHf6ftM4dLv1jq2DoXwEj+7dToe0PhmU2ZirAfxRvb+bV5z+1Bbcps4kzW5JRRLiem2cZ4C7bGaK/8A/IYP4qRFxNhsn7PEKV/9Gdh/ivLn2jGh9ox9fqihanqqLHKaW/dTRvtvleD+Sc+1o/a+q8nvxBj7ZnE26lJ+02x2ym3xScbFpR6xGLwu2kv7ih9sQ+0V5WHENW0eGtqG+6Uj+KDeJ8UiN2YpWD/57v8ANPUHGj1WMYiOgc4onYvGN7ryy3jDGbW+1qy3nO4/mUpvGmNs2xSf4kH80tBHqP7Wj80PtaPqV5f/AJdcQDbFX/GNh/gj/wC0DiFv/wC/ze+Nv+SNBPg9QDFIr+sfmnG4tCPvfVeW/wDtG4hb/wDuo3e9oQHadxCNM9MfexNwFdHqY4xHbRyjT4oxzDdxXmM9qHEOh/2P/wAon+KJ3ajxCRYNoD74Xf8AqQoCs9GS1sbjcuumH1kXVedv+07iQDRmGn/5Lv8A1JibtN4kOmXDx7onf+pVqB6JkrIuqiS1sXVeeJO0riQ//BD/AOSf/Uo0naVxKfvUrfcy/wCaejHZ6GmxGAes6yiT4lTe2vPFV2icTv8AVr42eTYGfxCrKvjviiVpaMYePdDGPyamoNkvKl2ei6nEowSLEDkSoE2Jtvo5eaa7iziR9/8A21WMv7EmX8rKqkx3HJdJcaxF7enpL/8ANXqZvyYo9QzYswah1x5KsrOJaGEHvq2nituHzNBH1XmKeommJMkr3k7l7i4n5po3IsSbI1F9SejKzjnBIr/+1qR9vYmDj8gqap7S8Ca7KyvLuuWN5/4VwogFH8U9SfqZfB16q7UcPzkRxVbx1sBf5qrqu0zMbwUsn9dwH5LmvxREJpEvyMjNrU9oeJyF3dwRAHqSVWVfGGNTm4lZH/Ras6lJ0Q8s32yxmx3FZvXrJPgbKJJWVUotJUSOHm4lRjqjAQidn+xZJJuST70unjdI8NaEljC42CusGoyXAuZclD4BRc3RLwTDXucLDU810DhzCAA0uZ/zVdw/RMu2w963+B07AGlwt0WGSR6mHEoovOHsOYxrfBZbPDYmRMvl1VHh5axjCNLKzjq2hc0rZ0VRdh46JQf5Km9N6FKFaeqzcRWXHe6JPeHoqoVZ6pXpZ6pUDLPvfeh3oVc2pJO6dbKhoZL7z3od55qL3vkh3qAJgf5lKD/MqK14KU16QEnN5oZvNMZ/JDP5IAfDk4wqMw6p1pQBIugmwboXKrsVjiCJpR3QCdhDdKGySN0oKRilje2P/wDQNb/TiP8A9Rq2V1je2PXgGutyfEf/AKrFt4/+2JnkdRZwIokSC+oPLMM9HGlSC9kGBeenRCQrNYpbJPJIcLoBDVlEhsh6JQeeiYBRgooNh4v0TebUowEAFXQxt1029SHAWTTlPZLQ0TbkkX6pchtZMPcmQ3QHlNHmjefNE3VInsSGapxrEpoBTrWplJDbGp5rRZGGhGBdA0grIWSsvmgRYJlBjQIJuR6DH6pAQscPga3obqrCssdNnRj2hf6qsAXPPliHsPNq6D+mFMqXWmf/AEiodEbVkJ/3g/NSa3SokH4iiJEg453MNw5WNJiLmFtyqQ+9APOyclY4TcejVsxW1vEn2Ytp6yx4kKU2Z42NlOqNV5MkbEYqb+sljFDbdY30mT2koVMntJPGV9TJmw+1D7SH2ofaWRFXJ7SHpcntI9YfUyZrftU9UPtU+0sj6VJ1Q9Kk9pHrD6iTNd9qnqiOKm26yXpUntIGqkPNCxifkyNWcWPtJBxc9VlDUye0k+kS+0noD8mRrPtY+0gcW09ZZLvpfaQ76X2kaC+okao4sb7ofazuqy3fSdUO+k6o0QvqZGo+1Xe0iOKG26y/eye0h3sntI0F75GmOKm/rfVJ+1fxfVZrvXczdH3h6I0F7pGiOKH2kBin4lncyAem4h7pGkGIn2kPtE+0s53rh6psh3svtI1D3SNH9oE/eSH1x9pZ/vpPaQMrz95Goe6RdSV59sqM+uJ+8VVh7uZRZrJ0S8kidJWk/eKZkqXHZyjZkSdUK2+x0yOO5SHFJRISEkC6F0EEhhXQuhZCyVDBdGjR2TSCxKCdDLoCMlBN2N5UtjLlPshJ5KRDDc7IbKUbG6OEmTZaXDGFuW4squljDXA2VrSvDXArOTs6cK1Ndgj2syk891rsOq2My63XOaWrMbg4HRWMGKEWs74ErFqzujM6UzFeQd9U63FT7S50MWk6hOsxaTqFOpe6Oix4nmNs5HxT0eIG/wC0XPqbEnFwOeysYa8m36xQ4js3UFecw8V1LbV3F7hY2jrXHL4lZwVRsBmU6j7NKyq1GqksqtPWWbinOnjUplQbeupaKSL5tQTsU7HISNVURTDKDm1UmKc9VNCLRrynmuVeya9tU+yXbUpASsyVdRxJrultkQBJaT0TgKjtcnMyBWSA7VLB0UXMlZkCH8yAKZzIZkASAUeZRsxS85QA/mWT7Whn7PMV/C2M/wD1WLTZ1RdoMbpuCMZjAv8A7G9/xaMw/JaYXU0yZ/izzldKumM2qXmX1FnlmPcnGAaJD9G3TjOS84kS5NJ15CaVgLaSlNJumglsBuk0A+DpeyRmuUobJNkkig3G4TTk4dk09MmQzKUwTdOzO1UcnVBnJhPcUkO1/NE8omnfT6/696TdFQVkiF7XGwKlNCgNNnA7f6/6/LqReZE8EBUi2qHkEbdkaLEBE7bU2QJsmpZNFPQ0hqZxuPikxya7fBJJudj/AJ/6/h0ukt1sL3cenP8Ay1923mLiZeoxjrrywf8AhX/vH/JQWqXjP/emR39SOx+JLh9HBRGrF8yZmxylOWqiP4x+ak1jrzyH8R/NRYtJWu6FPTm8jj1KFwZyGjuggUFLdiSEo0SCaGHdC6JBUAq6F0EECBdC6CCABdBBBMQV0aCCBtgQQQSEBBBBLoaQEEEEABBCyFkBYEELIWQFgQSkECbEoJSFiqCxFkLJWVDKUDsTZCyXlKGUpAIshZO5ChkKYmxvKhlTuRGIygOWNZUMqkCK/JGIfJKh8kfKl5QnhEeqV3R6/RAU2NtanY2C6NrE8xluSRUYgYwWGifjaGm6Q0J1rSVEmaxiONNk6yUjkmmtJS2Mupbs0SaJDJ3HmU82peBZRmRHTqno6eQlTwbKyQyoebalSIp5LjVMwUr1Np6R19rqWy0mSqSaQuHiVvRPcXAuN1Ao6V1x4Vb0dK67TlUM2imWlG7RqtKc6qHR07rN8KtKeAXGihujVD8btlLjcLBMxxDTRSI4xpopKH4nqbC7QKIyPbRSIBawUgTI37BPsfsorDqE/GdlIElr9k6x2oTDDsnGu8kugJLX6JwPUcFLaUEj2ZKzJpLCAHmlKCQ1LCBASki6WgGhSar4WVFHPTygGOWJzHA7EEWKdQfqnGSi7YmrVHlOaN8cr45Blewlrh0IQV52i0LsO44xaAizXVBlZ/Rf4x/it8FRNK+mxScopnlzVSaMvMLRpDfVCcn/AGRTTeS4yApDqkJT0lWIW3mnAm2pwKW6AcQRBC4SHYh50TEp0Tsh0UeV3JUTMYkKbbzS36psc0+jBvkS8eaQ03Og35p0i+yRl2SqzaDocAtpe3xvf48vptzvq4x5YdOf+v8AX/RJZHpbb+CWGE35X+n+rfVNI0bsmRnMwO6pR05pppIYAjkdp/zSokTI/oo7zmPu+t/8r/Tmjeb89vL/AF9f8klgz5tNrfDbprryv1FtbKWzWMQgLf63tr7+W46ZuXiS0XIA5/6/gR8OVvDIlFrc/wAXXmNdPLaw2ItpkKGLvJAy9r/D/poL8uulvAmymVWJvbJWuc32WtJvfVrQ0/UJkJVQ8zVEszjcySOedLbm6SFk+7MZMUzdLlcSbpDUpMyYlBKshl8lNhsJQSsqMNVCsJBOBmiHdSdE7EnY2gnhA9H6PJ0QFDFkLKT6M/oh6O/oiylFjFihZSfR39EBTP6IsNWRcqFlMFK62yP0U8xdFhpIhWQsrD0Qeyh6IPZScqDSRAshZWHog9n6oeix9ErK0kV9kLKw9Hj6FH3EfsqrEsbfZAyI8inmBnIIdy3ok2P1sg5PwoZPwqcIR0RiHXZFoXqkQRH5IZD0VgIB0+qAhHQpNj9Uiv7vySu7vyU7uB0KWIB0PzRsHqfyV4gd0RiE9FZCHTY/ND0c8m/VGxSxMrhDpsh3J6Kz9Gd7KHoz/ZS3D0laIj0SmxKwbSv9j6pxlI+/qfVPcawsrmwHonG06s2UbvY+qeZRv9k/NS8hawyKkU56JQpjZXAonex9UsUT/YS3LWApDAfJGID5K8ZQuPIBOMw08rJKZSwFE2nPNOspr2V6zD/6KlR4cLDLZS8hUcBnmUh6BPMo3nVoC0ceFm2oAUiLDLHkp3NI4aM3FQyXGgUuKgOn6sLSQ4W020ClxYYARayl5DRYTMMoDp4ApUNAfYC1EWGM00ClQYZHceEKHkLWIzEWHm/qAKfTYcdPAFpIcOj9kKVBh4Fstgp9hagUdLh+UglgVhT0t3gNboFbx0NrbKXHR5SCALpOdlpUQYafKBcKdBCABopcNOegUhsBHJqhsdEZkQsNAno49QpTISANAnWQm40ak3QEdjBbZLa0DkpbYTbZqU2E9GpJgR2hOsGyfbCfwpxkQG9kgbGoxtqpDWXGiXG1vQJ3KCByR2SMAJxgN04I7pbWeSYhIGiUGpwR6JYYOiAG2tulgWSgLI7IAJKQslWSAJBKQspfIHGv0gMMMVfh2MRts2WM08zuV2kuaT5kEj+quYE2XoztVwf7a4ExGBjQ6aBvpMQ53ZqQPe3MPivN19V9B/HZd8NP4PO8iNSsoH/symwjk/ZkIm7BIwbsGXyQy+SUgixJACVYoDdOckhjaSlHdJOyBCXbKLJupD9ior91RnJiHbJsblOOTY5quzJjgCNoF0Q2RtNkFRHmCydsmWlONO6C4scUepeCMtxrsnJToo0oa95za/G3+v8AV7WNpkzWCsaBz8rW8yL/AJcr9OZ0IcWyhHfn15e+/wDHfzv97IURyyB3Tpv1+eg5bi+48TzRb6aDYaC22u+W1vw22YTFGwhrXxxve9trWtre/I9Te5IPncHUlr0ssynnlI0aw65tjyG+97c+V/FuHbcho0bN2t8dANAByGu4FskbFH5MO7q2bM4NJsRY7nlodPI6nQCwQyZOio33QQQWTMA2i5spTaSQi9kjDYHVOIQQtbcukA+ZXRf5OuboYm6KJT1NIYnM5+2ikKdZRSX2W8bgNv5oJQwRo/mmqfabLxX+jDsoCfuJ5uHnTwLZfY34AljCeWRJ5Sl4n9GObQ/gTnoNvuLXjCR7KV9kj2UewteKvkx4oz7P1RiiN9lr/sryCI4VYbBJZR/TRMmKM9EfoZ6Ban7MPshA4aR90IeQFgoy3ofkEPQz0C032f8AgCH2f+AIWQSwmb9EPkleiFaEUBv6oSxQG3qBDmV6jO+iFD0Q9FpPQD7IQNAfYCHMPUZw0ptsE0aU9FpjRH2AmjQn2An7BaMzfo3kh6MfZWi9APsBD0A+yEewn12Z30Y+yh6MfZWi9APshAUB9gI9gLEZ9tKfZS20v4VoW0GnqBLbh59gJOY/UZ0Unkj9EPRaX7OPshD7NPsBJzKWJmZFIfZTjaP8IWmbhX4QnWYVr6oR7B+oyzaQ+ynmUZ9lalmFGw0CfZhfkFLyDWEygoT0ShQnote3CvIJxuF67BT7BrCZBlAdNE6ygPRa9mFaDwhPMwrX1Qj2lLGkZCPDzpopMeHHTRa2PDDp4ApMeF7eEKfaWsZj2YanRhl/+i2TcK/CE63CvwhJ5StEYtuFG6fjwjXX8lsmYXr6oUiPC+eVqXsDRGPiwiO3qqVHhEYA8K1rMN/C1SmYcLDwtUvINRMjHhTeikx4W0W8IWrbh34Qn20FgPAFLyD1RlosMbp4QpMeHNuPCtJHQX+4E+yg28IS3BGcZhzbDwhPMw5tx4VoWUVvuBOso+rAltYzPsw9o+6FJZQNsPCFdtpG+yEttKy3qhKwKiOk2FhZOim93yVsIhbRoRuhA5BFiTsrW0+nJLbBY8lYNjGmiWIx0RsMgiLyCWIvcpXdDold2OgQmK7GAzyCMM8gpDWD2UYYPZRYroYDPIJbGajRqfaweyEpjBpoi7FYhjBbZqcDLcgnGsFtkeUdEdB2NhvklADRLsEYGqACA0SwEANE40IAashZOZfNDL5pgJshZOIJdgISso6IwlBACQBYgi915g7SeHncM8XVVBG3LSP/AF1J07pxNh8NR8F6hssl2ncGwcXYM2JpbHiFNeSkkcPCTpdjvwnT3EA9Qevws/qm76ZhnxuUeDyQ4omuRuakNFidV6iR5djiUkBKSHYtGkJSoYtJlsiSX7KKCxqXmor9U9NumSqMZCLIBtkuyFk1IVBJANktJR2S2ON3T8ewTDNwn4+SG6NIiZL7hRpHFt3C5tsRoR9P9eamvZ00vooxaLHnz587/wCR0/5Jdm8QonB7mgWOboNfK3yA3+VgWS4225331O53vqeW5131vYZgyP6MAbh1r35X66dLW945HQ5i/fUADfS+2x3udddNfns+6NQMjyfevfQEgkk3Pxve/wAQdznCrcck/Xxwta1rWMB0HM/8rbae+5Js43sZA7McuRt7AgHQbWOwsBp7tLgB2elkdLNJI46vcT7lEjKQSII09Q0lVX1sNHRwPnnmdkjYwXJKy/shJvg2XYzgr8U4pNSWgx0LO8N/aNw3+K7Q/BweVlP7L+CWcK8NR007Gmun/WVLhycfu/Ban7PjP3F5+XMpS4PW8bG8ceTCHB/wj5Jt2D/h+i3zqFv7tNmgH7tZ+w3swbsJHsBJOEj2At27Dx7ASTh49gI3YGH+yPwBEcJ/AFuvs4ewEZw4W/ZhNZGIwRwn8ARfZP4At0cOF/2YRfZwP82EewRhHYV+AJD8K09ULdPw0ewkOw0H7iHkaCjAvwrX1AkOwr8AW9dhg9hIdhg/dprIFGD+y/wBD7N/AFufswewk/ZY9hP2A0Yr7N/AgcN/Atv9mD2EPswewj2D1MMcL/AEg4Xr6i3hwseykjChf1EewTijC/Zf4UPsv8C3gwsW9RGMLF/UR7BaowQwvX1Poltwv8H0W9GFC3qD5JX2UP3f0R7B6owrcJ/AE8zCdvAFtm4YB/Np1mGjTwBL2BSRiW4Rf7o+SW3CB7AW5bhgt6iW3DB7ISeRjaMO3CdvAnWYTr6oW1GGtH3AljD2+wFPsbCkYxuFW+4EtuF/gC2Qw9vsBLGHs9gJ7BZkWYWLDwhONwwX9ULWNoG+yEttA32AltQWZVmF6DwJ+PDLH1AtQKUgWDQlNpjfUBJysTZm48O/3YTzMP8A92FoRTjoEGweQS2GULaC382E6KEfuwrzuR0CHdeQSuwKhtFHb1U42jj6fRWggtyHyTjYh5Jtg3RVtpI/ZS20rOitBD5BKbEOgS7GmVggHRONgA5BWHdeQR915BAN0Qe602S2xKX3fuR90jskid0ld0pPdIxH7kDsjCO3JKEfkpYi52CUIvJAkRBGPZQyeSm92eiPuvIIuhkLu/JKyfhUsR+SPuvJNqwIWT8KMR35KZ3XuQ7r3JCIzYx0ShEPZUhrPIJYZbkE0hPgiCPXZLEfkng0X2CXl0TAZDPJDJ5JzKhlQA3b8KFvwpy3khbyQAlBKsiQAEEEE26AIbpQskpFz1SAcQRIrhAC7oXTebyQzeSAPELtk20JTkhq95s8UMJQ3SUobpAOckoJPJKCbdFCkh7dEoboO2SEyK9mqbDLlSX7ptBLQgs20RFmicajGpTboKGCw9E2WlS3AJlwCEyaEs3Cfj5Jpm4TzNgmNcDpGibc1o1At89dU8zZEdACOoHzNlcTRDbbtNiLjmOun00917c76kbb9NjqNNf8yPK9/NOtaC+VvJsZcPeLJDTmY4nk4D+6Emiyy4e4J4s4zoak4BhL54YHiOaZzwxocRcNBda5tuOWl97myHYd2i88Kp2++pC9H9gdPBTdkWD9xEyMyuqZJMo9Z3fyNuf6rWj3ABa+TdeVl8mSkzph46krZ5TwrsD4xqZGitmoaOM7u7zP9NF1/s27K8D4LBqwXV2KPFnVD9meTRyXRnbJpwC55Z5yVG0PHhB2RTGDuEXdDkE+d0SwNxrukXdX3ClADolAAckARPR2HdH6Mzopdh0QsOiYPkh+jtQ9HCmWHRHYJN0MhejBF6KFYFo6IrDohMCtdSglJNICrSw6IWHRAFT6IOiL0MK2sOiFh0QBUehDoh6EPJW9h0QsOiLAp/Qgh6EFbWHRCw6IsCr9DCL0IdFZ2HQIWHQIsCt9CH+ggKMf6CsrDoELDoEWBXilHRK9FHRWFh0SrDoiwsrvRh0QFMByU+w6IWHRAEMU4HJH3H4VLsOiFh0QBF7gdEO4HsqSggCP3LeiPuR0Uiw6IWHRMBjuB0+qV3I6J+wSkARu5HRK7gdE+jQBH7oeyh3Q9lSEY3QAx3Q9lDuh0UkAW2QsOiAI4i6i6MRgck8ggBrJ5IBluSesEYCAGsh6IBnknrIJWA2GeSV3fkl2SrJAM935I2s12TtkANU7sAmt02S8vkjGycSugGsoQyp1BMBrKlZUobo0N0AjKhlSuaNMTdCGtRWSwjVCGbI0pBACUEEEAFZCyNBACbJNk4klABNQcgEHIAQm04m0kwAiujRJgBBBBAH/2Q=="
              alt="Entrega de llaves"
              style={{width:"100%",height:260,objectFit:"cover",objectPosition:"center 30%",display:"block"}}
            />
            {/* Warm tint overlay to blend with app palette */}
            <div style={{
              position:"absolute",inset:0,
              background:"linear-gradient(to bottom, rgba(240,237,232,0) 30%, rgba(240,237,232,0.55) 100%)",
              pointerEvents:"none"
            }}/>
          </div>
        </div>
      </div>

      <div style={{width:"100%",padding:"0 28px",opacity:vis?1:0,animation:vis?"fadeUp 0.7s 0.45s ease both":"none"}}>
        <p style={{textAlign:"center",color:C.textSoft,fontSize:13,lineHeight:1.75,margin:"0 0 14px"}}>
          Gestioná el uso de unidades de flota.<br/>Seleccioná tu país y comenzá.
        </p>
        <div style={{display:"flex",gap:8,justifyContent:"center",marginBottom:14,flexWrap:"wrap"}}>
          {COUNTRIES.map(c=>{
            const active=selCountry===c;
            return <button key={c} onClick={()=>setSel(c)} style={{padding:"7px 16px",
              background:active?C.primary:C.cardBg,border:`1.5px solid ${active?C.primary:C.border}`,
              borderRadius:20,color:active?"#fff":C.textMed,fontSize:12,fontWeight:700,
              letterSpacing:"0.07em",cursor:"pointer",transition:"all 0.18s",
              boxShadow:active?`0 3px 12px rgba(74,111,165,0.35)`:"0 1px 3px rgba(0,0,0,0.06)"}}>{c}</button>;
          })}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:4}}>
          <button onClick={()=>onStart(selCountry)} style={{
            padding:"10px 10px",
            background:`linear-gradient(135deg,${C.primary},${C.primaryDk})`,
            border:"none",borderRadius:14,color:"#fff",fontSize:13,fontWeight:800,
            letterSpacing:"0.03em",cursor:"pointer",transition:"all 0.2s",
            boxShadow:"0 4px 14px rgba(74,111,165,0.35)",
            display:"flex",flexDirection:"column",alignItems:"center",gap:6,
            fontFamily:"'Inter',system-ui,sans-serif"}}
            onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"}
            onMouseLeave={e=>e.currentTarget.style.transform="translateY(0)"}>
            <span style={{fontSize:18}}>🚗</span>
            <span>Solicitar Vehículo</span>
          </button>
          <button onClick={()=>onReturn()} style={{
            padding:"10px 10px",
            background:`linear-gradient(135deg,${C.accent},${C.accentDk})`,
            border:"none",borderRadius:14,color:"#fff",fontSize:13,fontWeight:800,
            letterSpacing:"0.03em",cursor:"pointer",transition:"all 0.2s",
            boxShadow:"0 4px 14px rgba(184,92,69,0.3)",
            display:"flex",flexDirection:"column",alignItems:"center",gap:6,
            fontFamily:"'Inter',system-ui,sans-serif"}}
            onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"}
            onMouseLeave={e=>e.currentTarget.style.transform="translateY(0)"}>
            <span style={{fontSize:18}}>🔑</span>
            <span>Revisar / Devolver</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// SCREEN 2 — REQUEST FORM
// ═══════════════════════════════════════════════════════════════════════════════
function RequestScreen({ country, onBack, onSubmit, user }) {
  const now = todayDate();
  const [motivo,   setMotivo]   = useState("");
  const [km,       setKm]       = useState("");
  const [tipo,     setTipo]     = useState("Sedan");
  const [fechaUso, setFechaUso] = useState(now);
  const [fechaDev, setFechaDev] = useState(()=>{ const d=new Date(now); d.setDate(d.getDate()+1); return d; });
  const [horaUso,  setHoraUso]  = useState("08");
  const [minUso,   setMinUso]   = useState("00");
  const [horaDev,  setHoraDev]  = useState("16");
  const [minDev,   setMinDev]   = useState("00");
  const [errors,   setErrors]   = useState({});
  const [dirty,    setDirty]    = useState(false);
  const [confirm,  setConfirm]  = useState(false);

  const hours = Array.from({length:24},(_,i)=>String(i).padStart(2,"0"));
  const mins  = ["00","15","30","45"];

  const validate = () => {
    const e={};
    if(!motivo.trim())                      e.motivo="El motivo es obligatorio";
    if(!km||isNaN(Number(km))||Number(km)<=0) e.km="Ingresá km válidos (mayor a 0)";
    return e;
  };

  const clr = key => { if(dirty) setErrors(p=>{ const n={...p}; delete n[key]; return n; }); };
  const fIn  = e => { e.target.style.borderColor=C.primary; e.target.style.background=C.inputBgBlue; };
  const fOut = e => { e.target.style.borderColor=C.border;  e.target.style.background=C.inputBg; };

  const submit = () => {
    setDirty(true);
    const e=validate();
    setErrors(e);
    if(Object.keys(e).length===0) setConfirm(true);
  };

  const ConfirmModal = () => (
    <div style={{position:"absolute",inset:0,zIndex:200,background:"rgba(44,44,53,0.35)",
      backdropFilter:"blur(4px)",display:"flex",alignItems:"center",justifyContent:"center",
      padding:24,animation:"fadeIn 0.2s ease both"}}>
      <div style={{width:"100%",maxWidth:360,background:C.cardBg,border:`1px solid ${C.borderBlue}`,
        borderRadius:18,padding:"28px 24px",boxShadow:"0 24px 64px rgba(74,111,165,0.2)",
        animation:"slideUp 0.28s ease both",textAlign:"center"}}>
        <div style={{width:56,height:56,borderRadius:"50%",margin:"0 auto 16px",background:C.primaryPale,
          border:`1.5px solid ${C.borderBlue}`,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <svg viewBox="0 0 24 24" fill="none" style={{width:26,height:26}}>
            <path d="M20 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2z" stroke={C.primary} strokeWidth="1.8"/>
            <path d="M2 8h20M8 2v4M16 2v4" stroke={C.primary} strokeWidth="1.8" strokeLinecap="round"/>
            <path d="M7 13h4M7 16h6" stroke={C.primaryLt} strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
        </div>
        <h3 style={{color:C.text,fontSize:17,fontWeight:700,margin:"0 0 7px",fontFamily:"'Libre Baskerville',Georgia,serif"}}>
          Confirmar Solicitud
        </h3>
        <p style={{color:C.textSoft,fontSize:13,lineHeight:1.6,margin:"0 0 5px"}}>
          Estás por enviar una solicitud de vehículo para
        </p>
        <div style={{display:"inline-block",background:C.primaryPale,border:`1px solid ${C.borderBlue}`,
          borderRadius:7,padding:"3px 13px",marginBottom:18}}>
          <span style={{color:C.primaryText,fontWeight:700,fontSize:14}}>{country}</span>
        </div>
        <div style={{background:C.inputBg,border:`1px solid ${C.border}`,borderRadius:10,
          padding:"11px 13px",marginBottom:20,textAlign:"left"}}>
          {[
            ["Solicitante", user.nombre],
            ["Uso",         `${fmtDate(fechaUso)} ${horaUso}:${minUso} hs`],
            ["Devolución",  `${fmtDate(fechaDev)} ${horaDev}:${minDev} hs`],
            ["Vehículo",    tipo],
            ["Km estimados",km],
          ].map(([k,v])=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",
              padding:"4px 0",borderBottom:`1px solid ${C.border}`}}>
              <span style={{color:C.textSoft,fontSize:12}}>{k}</span>
              <span style={{color:C.text,fontSize:12,fontWeight:600}}>{v}</span>
            </div>
          ))}
        </div>
        <div style={{display:"flex",gap:10}}>
          <button onClick={()=>setConfirm(false)} style={S.btnGhost}>Volver</button>
          <button onClick={()=>{setConfirm(false);onSubmit();}} style={{...S.btnBlue,flex:2}}>
            Confirmar y Enviar
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={S.wrap}>
      {confirm && <ConfirmModal/>}
      <div style={S.bgC1}/><div style={S.bgC2}/>
      <div style={S.card}>
        <div style={{...S.hdrBlue,padding:"15px 24px"}}>
          <div style={S.hGlow}/>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div>
              <div style={{color:"rgba(255,255,255,0.6)",fontSize:10,fontWeight:700,
                letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:2}}>Solicitar Vehículo</div>
              <h2 style={{color:"#fde68a",fontSize:20,fontWeight:800,margin:0,fontFamily:"'Libre Baskerville',Georgia,serif"}}>
                {country}
              </h2>
            </div>
            <div style={{display:"flex",gap:8,alignItems:"center"}}>
              <div style={S.statusPending}>
                <span style={{width:5,height:5,borderRadius:"50%",background:C.warn,
                  display:"inline-block",animation:"pulse-dot 1.5s infinite"}}/>
                Pendiente
              </div>
              <button onClick={onBack} style={{background:"rgba(255,255,255,0.15)",border:"none",
                borderRadius:7,color:"#fff",cursor:"pointer",fontSize:16,padding:"4px 8px",lineHeight:1}}>✕</button>
            </div>
          </div>
        </div>

        <div style={{...S.body,maxHeight:"74vh",overflowY:"auto",
          scrollbarWidth:"thin",scrollbarColor:`${C.borderMed} transparent`}}>
          {/* User — dynamic */}
          <div style={S.userBox}>
            <div style={S.userAvatar}><PersonIcon s={17}/></div>
            <div>
              <p style={{color:C.primaryText,fontSize:14,fontWeight:700,margin:0}}>{user.nombre}</p>
              <p style={{color:C.textSoft,fontSize:12,margin:"2px 0 0"}}>{user.email}</p>
            </div>
          </div>

          {/* Fecha pedido + km */}
          <div style={S.row}>
            <div style={S.col}>
              <label style={S.label}>Fecha del Pedido</label>
              <div style={S.inputBlue}>{fmtDate(now)}</div>
            </div>
            <div style={{width:100}}>
              <label style={dirty&&errors.km ? S.labelError : S.labelBlue}>Km Estim.</label>
              <input style={dirty&&errors.km ? S.inputError : S.input}
                type="number" min="1" value={km} placeholder="0"
                onChange={e=>{setKm(e.target.value);clr("km");}}
                onFocus={fIn} onBlur={fOut}/>
              <ErrorMsg msg={dirty?errors.km:null}/>
            </div>
          </div>

          {/* Fecha uso */}
          <div style={{marginBottom:14}}>
            <label style={S.labelBlue}>Fecha de Uso del Vehículo</label>
            <div style={{display:"flex",gap:8,alignItems:"stretch"}}>
              <div style={{flex:1}}>
                <CalendarPicker value={fechaUso} minDate={now}
                  onChange={d=>{ setFechaUso(d); if(fechaDev<=d){const nd=new Date(d);nd.setDate(nd.getDate()+1);setFechaDev(nd);} }}/>
              </div>
              {[{v:horaUso,set:setHoraUso,arr:hours},{v:minUso,set:setMinUso,arr:mins}].map((item,i)=>(
                <div key={i} style={{...S.selWrap,width:60}}>
                  <select style={{...S.sel,padding:"9px 26px 9px 9px"}} value={item.v}
                    onChange={e=>item.set(e.target.value)}>
                    {item.arr.map(h=><option key={h}>{h}</option>)}
                  </select>
                  <span style={S.selArr}><ChevronDown/></span>
                </div>
              ))}
            </div>
          </div>

          {/* Motivo */}
          <div style={{marginBottom:14}}>
            <label style={dirty&&errors.motivo ? S.labelError : S.labelBlue}>Motivo de Uso</label>
            <textarea style={dirty&&errors.motivo ? S.textareaError : S.textarea}
              placeholder="Describa el motivo del viaje..."
              value={motivo} onChange={e=>{setMotivo(e.target.value);clr("motivo");}}/>
            <ErrorMsg msg={dirty?errors.motivo:null}/>
          </div>

          {/* Fecha devolución */}
          <div style={{marginBottom:14}}>
            <label style={S.labelBlue}>Fecha de Devolución Estimada</label>
            <div style={{display:"flex",gap:8,alignItems:"stretch"}}>
              <div style={{flex:1}}>
                <CalendarPicker value={fechaDev} minDate={fechaUso||now} onChange={setFechaDev}/>
              </div>
              {[{v:horaDev,set:setHoraDev,arr:hours},{v:minDev,set:setMinDev,arr:mins}].map((item,i)=>(
                <div key={i} style={{...S.selWrap,width:60}}>
                  <select style={{...S.sel,padding:"9px 26px 9px 9px"}} value={item.v}
                    onChange={e=>item.set(e.target.value)}>
                    {item.arr.map(h=><option key={h}>{h}</option>)}
                  </select>
                  <span style={S.selArr}><ChevronDown/></span>
                </div>
              ))}
            </div>
          </div>

          {/* Tipo + licencia */}
          <div style={S.row}>
            <div style={S.col}>
              <label style={S.labelBlue}>Tipo de Vehículo</label>
              <div style={S.selWrap}>
                <select style={S.sel} value={tipo} onChange={e=>setTipo(e.target.value)}>
                  {VEHICLE_TYPES.map(v=><option key={v}>{v}</option>)}
                </select>
                <span style={S.selArr}><ChevronDown/></span>
              </div>
            </div>
            <div style={S.col}>
              <label style={S.labelBlue}># Licencia</label>
              <input style={S.inputBlue} readOnly value={user.licencia}/>
            </div>
          </div>

          <div style={{marginBottom:16}}>
            <label style={S.labelBlue}>Vto. Licencia de Conducir</label>
            <input style={S.inputBlue} readOnly value={user.vtoLic}/>
          </div>

          <div style={S.divider}/>
          <div style={S.secTitle}>Información de Aprobación</div>

          {[
            {lbl:"Supervisor / Aprobador",        val:user.supervisor, clr:C.text},
            {lbl:"Correo Supervisor / Aprobador", val:user.emailSup,   clr:C.primary},
          ].map((f,i)=>(
            <div key={i} style={{marginBottom:i===0?12:20}}>
              <label style={S.labelBlue}>{f.lbl}</label>
              <div style={{position:"relative"}}>
                <input style={{...S.inputBlue,paddingRight:38,color:f.clr}} readOnly value={f.val}/>
                <span style={{position:"absolute",right:11,top:"50%",transform:"translateY(-50%)",color:C.primaryLt}}>
                  <PersonIcon/>
                </span>
              </div>
            </div>
          ))}

          <div style={{display:"flex",gap:10}}>
            <button style={S.btnGhost} onClick={onBack}>Cancelar</button>
            <button style={{...S.btnBlue,flex:2}} onClick={submit}>Enviar Solicitud</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// SCREEN 3 — RETURN
// ═══════════════════════════════════════════════════════════════════════════════
function ReturnScreen({ onBack, onSubmit, user }) {
  const now = todayDate();
  const [obs,      setObs]      = useState("");
  const [fechaDev, setFechaDev] = useState(now);
  const [horaDev,  setHoraDev]  = useState("14");
  const [minDev,   setMinDev]   = useState("30");
  const [checks,   setChecks]   = useState({tanque:false,lavado:false,danios:false});
  const [errors,   setErrors]   = useState({});
  const [dirty,    setDirty]    = useState(false);
  const toggle = k => { setChecks(c=>({...c,[k]:!c[k]})); if(dirty) setErrors(p=>({...p,checks:null})); };

  const hours = Array.from({length:24},(_,i)=>String(i).padStart(2,"0"));
  const mins  = ["00","15","30","45"];

  const handleSubmit = () => {
    setDirty(true);
    const e={};
    if(!(checks.tanque&&checks.lavado&&checks.danios)) e.checks="Confirmá el estado completo de la unidad";
    setErrors(e);
    if(Object.keys(e).length===0) onSubmit();
  };

  const CheckItem = ({k,label}) => (
    <div onClick={()=>toggle(k)} style={{display:"flex",alignItems:"center",gap:11,
      background:checks[k]?C.successPale:(dirty&&errors.checks)?C.errorPale:C.inputBg,
      border:`1.5px solid ${checks[k]?"rgba(74,140,106,0.4)":(dirty&&errors.checks)?C.errorBorder:C.border}`,
      borderRadius:9,padding:"10px 13px",cursor:"pointer",marginBottom:7,transition:"all 0.18s"}}>
      <div style={{width:20,height:20,borderRadius:5,flexShrink:0,
        background:checks[k]?C.success:"#fff",
        border:`1.5px solid ${checks[k]?C.success:C.borderMed}`,
        display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.18s"}}>
        {checks[k]&&<span style={{color:"#fff",fontSize:12,lineHeight:1}}>✓</span>}
      </div>
      <span style={{color:checks[k]?C.success:C.textMed,fontSize:14,fontWeight:checks[k]?600:400}}>{label}</span>
    </div>
  );

  return (
    <div style={S.wrap}>
      <div style={S.bgC1}/><div style={S.bgC2}/>
      <div style={S.card}>
        <div style={{...S.hdrRed,padding:"15px 24px"}}>
          <div style={S.hGlow}/>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div>
              <div style={{color:"rgba(255,255,255,0.6)",fontSize:10,fontWeight:700,
                letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:2}}>Devolución de Vehículo</div>
              <h2 style={{color:"#fde8e0",fontSize:20,fontWeight:800,margin:0,fontFamily:"'Libre Baskerville',Georgia,serif"}}>
                Revisar Unidad
              </h2>
            </div>
            <button onClick={onBack} style={{background:"rgba(255,255,255,0.15)",border:"none",
              borderRadius:7,color:"#fff",cursor:"pointer",fontSize:16,padding:"4px 8px",lineHeight:1}}>✕</button>
          </div>
        </div>

        <div style={{...S.body,maxHeight:"74vh",overflowY:"auto"}}>
          <div style={{...S.userBox,background:C.accentPale,borderColor:"rgba(184,92,69,0.25)"}}>
            <div style={{...S.userAvatar,background:`linear-gradient(135deg,${C.accent},${C.accentLt})`}}>
              <PersonIcon s={17}/>
            </div>
            <div>
              <p style={{color:C.accentText,fontSize:14,fontWeight:700,margin:0}}>{user.nombre}</p>
              <p style={{color:C.textSoft,fontSize:12,margin:"2px 0 0"}}>{user.email}</p>
            </div>
          </div>

          <div style={{marginBottom:14}}>
            <label style={{...S.labelBlue,color:C.accent}}>Fecha de Devolución Real</label>
            <div style={{display:"flex",gap:8,alignItems:"stretch"}}>
              <div style={{flex:1}}>
                <CalendarPicker value={fechaDev} onChange={setFechaDev}/>
              </div>
              {[{v:horaDev,set:setHoraDev,arr:hours},{v:minDev,set:setMinDev,arr:mins}].map((item,i)=>(
                <div key={i} style={{...S.selWrap,width:60}}>
                  <select style={{...S.sel,padding:"9px 26px 9px 9px"}} value={item.v}
                    onChange={e=>item.set(e.target.value)}>
                    {item.arr.map(h=><option key={h}>{h}</option>)}
                  </select>
                  <span style={S.selArr}><ChevronDown/></span>
                </div>
              ))}
            </div>
          </div>

          <div style={{marginBottom:14}}>
            <div style={{...S.secTitle,color:C.accentText}}>Estado de la Unidad</div>
            <CheckItem k="tanque" label="Tanque lleno"/>
            <CheckItem k="lavado" label="Vehículo lavado"/>
            <CheckItem k="danios" label="Sin daños / novedades"/>
            {dirty&&errors.checks && <ErrorMsg msg={errors.checks}/>}
          </div>

          <div style={{marginBottom:20}}>
            <label style={S.label}>Observaciones (opcional)</label>
            <textarea style={S.textarea} placeholder="Detallar novedades, daños o comentarios..."
              value={obs} onChange={e=>setObs(e.target.value)}/>
          </div>

          <div style={{display:"flex",gap:10}}>
            <button style={S.btnGhost} onClick={onBack}>Cancelar</button>
            <button style={{...S.btnRed,flex:2}} onClick={handleSubmit}>Confirmar Devolución</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Car Key SVG ──────────────────────────────────────────────────────────────
const CarKeySVG = ({isReturn}) => {
  const p=isReturn?C.accent:C.primary, lp=isReturn?C.accentLt:C.primaryLt, bg=isReturn?C.accentPale:C.primaryPale;
  return (
    <svg viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg"
      style={{width:120,height:120,filter:`drop-shadow(0 10px 24px ${isReturn?"rgba(184,92,69,0.2)":"rgba(74,111,165,0.25)"})`}}>
      <circle cx="80" cy="80" r="72" fill={bg}/>
      <circle cx="80" cy="80" r="72" stroke={lp} strokeWidth="1" opacity=".5"/>
      <circle cx="60" cy="54" r="20" stroke={p} strokeWidth="3.5" fill="none"/>
      <circle cx="60" cy="54" r="12" stroke={lp} strokeWidth="1.5" fill="none" opacity=".6"/>
      <circle cx="60" cy="54" r="5" fill={p}/>
      <rect x="76" y="51" width="52" height="7" rx="3.5" fill={p}/>
      <rect x="98" y="58" width="6" height="10" rx="2" fill={lp}/>
      <rect x="110" y="58" width="6" height="14" rx="2" fill={lp}/>
      <rect x="122" y="58" width="5" height="8" rx="2" fill={lp}/>
      <rect x="50" y="88" width="60" height="38" rx="10"
        fill={isReturn?"rgba(184,92,69,0.15)":"rgba(74,111,165,0.12)"} stroke={lp} strokeWidth="1.5"/>
      <rect x="58" y="96" width="18" height="10" rx="5" fill={p}/>
      <rect x="84" y="96" width="18" height="10" rx="5" fill={bg} stroke={lp} strokeWidth="1"/>
      <path d="M65 101 a3 3 0 0 1 6 0v1h-6z" fill="rgba(255,255,255,0.8)" fillRule="evenodd"/>
      <rect x="65.5" y="101.5" width="5" height="3.5" rx="1" fill="rgba(255,255,255,0.7)"/>
      <circle cx="80" cy="114" r="3" fill={lp} opacity=".7"/>
      {!isReturn ? (
        <g><circle cx="118" cy="42" r="14" fill={C.success}/>
          <path d="M112 42l4 4 8-8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></g>
      ) : (
        <g><circle cx="118" cy="42" r="14" fill={C.accent}/>
          <path d="M113 42h8M117 38l4 4-4 4" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></g>
      )}
    </svg>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SCREEN 4 — SUCCESS
// ═══════════════════════════════════════════════════════════════════════════════
function SuccessScreen({ type, onHome }) {
  const isReturn = type==="return";
  return (
    <div style={S.wrap}>
      <div style={S.bgC1}/><div style={S.bgC2}/>
      <div style={S.card}>
        <div style={{...S.body,textAlign:"center",padding:"40px 26px 34px",
          background:isReturn?`linear-gradient(180deg,${C.accentPale} 0%,${C.cardBg} 45%)`
            :`linear-gradient(180deg,${C.primaryPale} 0%,${C.cardBg} 45%)`}}>
          <div style={{display:"flex",justifyContent:"center",marginBottom:18,position:"relative"}}>
            <div style={{position:"absolute",width:136,height:136,borderRadius:"50%",
              border:`1px solid ${isReturn?"rgba(184,92,69,0.15)":"rgba(74,111,165,0.15)"}`,
              top:"50%",left:"50%",transform:"translate(-50%,-50%)",
              animation:"pulse-ring 3.5s ease-out infinite"}}/>
            <CarKeySVG isReturn={isReturn}/>
          </div>
          <h2 style={{fontSize:21,fontWeight:800,margin:"0 0 8px",fontFamily:"'Libre Baskerville',Georgia,serif",
            color:isReturn?C.accentText:C.primaryText}}>
            {isReturn?"Devolución Exitosa":"Solicitud Enviada"}
          </h2>
          <p style={{color:C.textSoft,fontSize:13,lineHeight:1.7,margin:0}}>
            {isReturn
              ?"El proceso se completó correctamente. Se ha efectuado con éxito la devolución del vehículo asignado."
              :"Tu solicitud fue enviada correctamente y está pendiente de aprobación por tu supervisor."}
          </p>
          {isReturn && (
            <div style={{display:"flex",alignItems:"flex-start",gap:9,background:C.warnPale,
              border:`1px solid rgba(192,138,42,0.25)`,borderRadius:10,padding:"11px 13px",
              marginTop:16,textAlign:"left"}}>
              <span style={{fontSize:17,flexShrink:0}}>⚠️</span>
              <p style={{color:C.warn,fontSize:13,lineHeight:1.55,margin:0}}>
                No olvide entregar las llaves en la <strong>División Flota</strong>
              </p>
            </div>
          )}
          <div style={{height:1,background:C.border,margin:"22px 0"}}/>
          <button style={{...(isReturn?S.btnRed:S.btnBlue),
            display:"flex",alignItems:"center",justifyContent:"center",gap:8}} onClick={onHome}>
            <HomeIcon/> Volver al Inicio
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ROOT
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  // En producción, `user` se obtiene del proveedor de identidad corporativo (SSO).
  // Aquí se usa la sesión mockeada como placeholder.
  const user = CORPORATE_SESSION;

  const [screen,  setScreen]  = useState("splash");
  const [country, setCountry] = useState("ARGENTINA");
  const goRequest = c => { setCountry(c); setScreen("request"); };

  return (
    <>
      <GlobalStyles/>
      {/* Outer centering shell */}
      <div style={{minHeight:"100vh",width:"100%",background:"#D5CFBE",
        display:"flex",justifyContent:"center",alignItems:"flex-start"}}>
        <div style={{width:"100%",maxWidth:430,minHeight:"100vh",
          background:C.pageBg,position:"relative",overflow:"hidden",
          boxShadow:"0 0 80px rgba(0,0,0,0.22)"}}>
          {screen==="splash"     && <SplashScreen onStart={goRequest} onReturn={()=>setScreen("return")} user={user}/>}
          {screen==="request"    && <RequestScreen country={country} onBack={()=>setScreen("splash")} onSubmit={()=>setScreen("ok-request")} user={user}/>}
          {screen==="return"     && <ReturnScreen  onBack={()=>setScreen("splash")} onSubmit={()=>setScreen("ok-return")} user={user}/>}
          {screen==="ok-request" && <SuccessScreen type="request" onHome={()=>setScreen("splash")}/>}
          {screen==="ok-return"  && <SuccessScreen type="return"  onHome={()=>setScreen("splash")}/>}
        </div>
      </div>
    </>
  );
}
