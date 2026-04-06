import { useState, useEffect } from "react";

const REVISION_DAYS = [1, 3, 7, 10];

const SUBJECTS = {
  Biology:   { color: "#2d6a4f", bg: "#d8f3dc", border: "#95d5b2", icon: "🧬" },
  Chemistry: { color: "#9b2226", bg: "#fde8d8", border: "#f4a261", icon: "⚗️" },
  Physics:   { color: "#1d3d6e", bg: "#d6e4f0", border: "#90b8d8", icon: "⚛️" },
  Other:     { color: "#6b4226", bg: "#f0e6d8", border: "#c8a882", icon: "📖" },
};

const KEYWORDS = {
  Biology: ["bio","cell","genetics","dna","rna","evolution","reproduction","ecology","plant","animal","human","molecular","organism","photosynthesis","respiration","biotechnology","morphology","anatomy","physiology","botany","zoology","growth","hormone","auxin","gibberellin","cytokinin","ethylene","transpiration","digestion","circulation","nervous","endocrine","immune","excretion","locomotion","microbe","fungi","bacteria","virus"],
  Physics: ["physics","newton","motion","force","energy","wave","optic","electric","magnetic","thermodynamic","mechanic","circuit","current","nucleus","semiconductor","emi","electromagnetic","ac","dc","capacitor","resistor","inductor","fluid","pressure","gravity","projectile","rotation","oscillation","sound","light","laser","photoelectric","atomic","nuclear","communication","com"],
  Chemistry: ["chem","organic","inorganic","physical","reaction","acid","base","bond","equilibrium","electrochemistry","polymer","element","compound","solution","coordination","aldehyde","ketone","alcohol","amine","carboxylic","halide","aromatic","aliphatic","isomer","periodic","mole","stoichiometry","thermochem","kinetics","solid","liquid","gas","ionic","covalent","metallic"],
};

function detectSubject(title) {
  const t = title.toLowerCase();
  for (const [subj, keys] of Object.entries(KEYWORDS)) {
    if (keys.some(k => t.includes(k))) return subj;
  }
  return "Other";
}

function addDays(dateStr, n) {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().split("T")[0];
}

function todayStr() { return new Date().toISOString().split("T")[0]; }

function getMonthDates(year, month) {
  const days = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: days }, (_, i) =>
    new Date(year, month, i + 1).toISOString().split("T")[0]
  );
}

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const RBADGE = {
  1:  { bg: "#d8f3dc", color: "#2d6a4f" },
  3:  { bg: "#fff3cd", color: "#856404" },
  7:  { bg: "#fde8d8", color: "#9b2226" },
  10: { bg: "#f8d7da", color: "#721c24" },
};

const cream = "#fdf6ed";
const paper = "#f5ece0";
const brown = "#5c3d1e";
const brownLight = "#8b6340";
const brownBorder = "#d4b896";

// ── POPUP ──
function DayModal({ date, items, done, onToggle, onClose }) {
  const d = new Date(date + "T00:00:00");
  const isToday = date === todayStr();
  const studyItems = items.filter(i => i.isStudy);
  const revItems = items.filter(i => !i.isStudy);

  return (
    <div onClick={onClose} style={{
      position:"fixed", inset:0, zIndex:300,
      background:"rgba(92,61,30,0.4)", backdropFilter:"blur(4px)",
      display:"flex", alignItems:"center", justifyContent:"center",
      padding:20, animation:"fadeOverlay .15s ease",
    }}>
      <div onClick={e=>e.stopPropagation()} style={{
        background:cream, border:`1.5px solid ${brownBorder}`,
        borderRadius:18, width:"100%", maxWidth:400, maxHeight:"78vh",
        overflow:"hidden", display:"flex", flexDirection:"column",
        boxShadow:"0 24px 64px rgba(92,61,30,0.3)",
        animation:"popUp .22s cubic-bezier(.34,1.56,.64,1)",
      }}>
        {/* Header */}
        <div style={{ background:paper, borderBottom:`1px solid ${brownBorder}`, padding:"14px 18px", display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <div>
            <div style={{ fontSize:11, color:brownLight, fontWeight:700, letterSpacing:1.5 }}>
              {d.toLocaleDateString("en-IN",{weekday:"long"}).toUpperCase()}
              {isToday && <span style={{ background:brown, color:cream, borderRadius:4, padding:"1px 7px", fontSize:9, marginLeft:6, fontWeight:800 }}>TODAY</span>}
            </div>
            <div style={{ fontSize:22, fontWeight:800, color:brown, letterSpacing:-0.5, marginTop:2 }}>
              {d.toLocaleDateString("en-IN",{day:"numeric", month:"long"})}
            </div>
            <div style={{ fontSize:11, color:brownLight, marginTop:3 }}>
              {items.length} task{items.length!==1?"s":""} · {revItems.filter(i=>done[i.rev?.id]).length}/{revItems.length} revisions done
            </div>
          </div>
          <button onClick={onClose} style={{ background:"none", border:`1px solid ${brownBorder}`, color:brown, borderRadius:8, width:32, height:32, cursor:"pointer", fontSize:18, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontWeight:300 }}>×</button>
        </div>

        {/* Body */}
        <div style={{ overflowY:"auto", padding:"14px 18px", flex:1, display:"flex", flexDirection:"column", gap:10 }}>

          {/* Study today */}
          {studyItems.length > 0 && (
            <div>
              <div style={{ fontSize:10, fontWeight:800, color:brownLight, letterSpacing:1.5, marginBottom:8 }}>📚 STUDY TODAY</div>
              {studyItems.map(({task},i) => {
                const S = SUBJECTS[task.subject];
                return (
                  <div key={i} style={{ background:S.bg, border:`1px solid ${S.border}`, borderLeft:`4px solid ${S.color}`, borderRadius:10, padding:"10px 13px", marginBottom:7 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                      <span style={{ fontSize:18 }}>{S.icon}</span>
                      <div>
                        <div style={{ fontSize:14, fontWeight:700, color:S.color }}>{task.title}</div>
                        <div style={{ fontSize:10, color:brownLight, marginTop:1 }}>{task.subject} · New study</div>
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
                      {task.revisions.map(rev => (
                        <span key={rev.id} style={{ fontSize:9, background:paper, border:`1px solid ${brownBorder}`, color:brownLight, borderRadius:4, padding:"2px 6px", fontWeight:700 }}>
                          R+{rev.day} · {new Date(rev.date+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"})}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Revisions due */}
          {revItems.length > 0 && (
            <div>
              <div style={{ fontSize:10, fontWeight:800, color:brownLight, letterSpacing:1.5, marginBottom:8 }}>🔁 REVISIONS DUE</div>
              {revItems.map(({task,rev},i) => {
                const S = SUBJECTS[task.subject];
                const isDone = done[rev.id];
                const RB = RBADGE[rev.day];
                return (
                  <div key={i} onClick={()=>onToggle(rev.id)} style={{
                    background:isDone?"#efe3d2":S.bg,
                    border:`1px solid ${isDone?brownBorder:S.border}`,
                    borderLeft:`4px solid ${isDone?brownBorder:S.color}`,
                    borderRadius:10, padding:"10px 13px", marginBottom:7,
                    cursor:"pointer", display:"flex", alignItems:"center", gap:12,
                    opacity:isDone?0.7:1, transition:"all .15s",
                  }}>
                    <div style={{
                      width:22, height:22, borderRadius:6, flexShrink:0,
                      border:`2px solid ${isDone?S.color:S.border}`,
                      background:isDone?S.color:"transparent",
                      display:"flex", alignItems:"center", justifyContent:"center",
                      fontSize:12, color:cream, fontWeight:900, transition:"all .15s",
                    }}>{isDone?"✓":""}</div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:13, fontWeight:700, color:isDone?brownLight:S.color, textDecoration:isDone?"line-through":"none" }}>
                        {task.title}
                      </div>
                      <div style={{ fontSize:10, color:brownLight, marginTop:2 }}>
                        {S.icon} {task.subject} · Studied {new Date(task.studyDate+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"})}
                      </div>
                    </div>
                    <div style={{ background:RB.bg, color:RB.color, border:`1px solid ${RB.color}44`, borderRadius:8, padding:"5px 11px", fontSize:12, fontWeight:800, flexShrink:0, textAlign:"center", lineHeight:1.2 }}>
                      R+{rev.day}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {items.length === 0 && (
            <div style={{ color:brownBorder, fontSize:13, textAlign:"center", padding:"30px 0" }}>Nothing scheduled this day</div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── MAIN ──
export default function App() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("neet_v4") || "[]"); } catch { return []; }
  });
  const [done, setDone] = useState(() => {
    try { return JSON.parse(localStorage.getItem("neet_done_v4") || "{}"); } catch { return {}; }
  });
  const [input, setInput] = useState("");
  const [studyDate, setStudyDate] = useState(todayStr());
  const [showAdd, setShowAdd] = useState(false);
  const [popup, setPopup] = useState(null);

  useEffect(() => { localStorage.setItem("neet_v4", JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem("neet_done_v4", JSON.stringify(done)); }, [done]);

  function addTasks() {
    const lines = input.split(/[\n,]/).map(s => s.trim()).filter(Boolean);
    if (!lines.length) return;
    const newTasks = lines.map(title => ({
      id: `${Date.now()}-${Math.random()}`,
      title, subject: detectSubject(title), studyDate,
      revisions: REVISION_DAYS.map(d => ({
        day: d, date: addDays(studyDate, d),
        id: `r-${Date.now()}-${d}-${Math.random()}`,
      })),
    }));
    setTasks(prev => [...prev, ...newTasks]);
    setInput(""); setShowAdd(false);
  }

  function toggleDone(id) { setDone(prev => ({ ...prev, [id]: !prev[id] })); }
  function deleteTask(id) { if (window.confirm("Delete?")) setTasks(prev => prev.filter(t => t.id !== id)); }

  const dateMap = {};
  tasks.forEach(task => {
    if (!dateMap[task.studyDate]) dateMap[task.studyDate] = [];
    dateMap[task.studyDate].push({ task, rev: null, isStudy: true });
    task.revisions.forEach(rev => {
      if (!dateMap[rev.date]) dateMap[rev.date] = [];
      dateMap[rev.date].push({ task, rev, isStudy: false });
    });
  });

  const monthDates = getMonthDates(year, month);
  const firstDow = new Date(year, month, 1).getDay();
  const today = todayStr();
  const cells = [...Array(firstDow).fill(null), ...monthDates];
  while (cells.length % 7 !== 0) cells.push(null);

  const totalRevs = tasks.reduce((a, t) => a + t.revisions.length, 0);
  const doneCount = Object.values(done).filter(Boolean).length;

  function prevMonth() { if (month===0){setYear(y=>y-1);setMonth(11);}else setMonth(m=>m-1); }
  function nextMonth() { if (month===11){setYear(y=>y+1);setMonth(0);}else setMonth(m=>m+1); }

  return (
    <div style={{ fontFamily:"'DM Sans','Georgia',sans-serif", background:cream, minHeight:"100vh", color:brown }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700;800&family=Lora:wght@500;700&display=swap" rel="stylesheet" />
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:5px;height:5px}::-webkit-scrollbar-track{background:#f5ece0}::-webkit-scrollbar-thumb{background:#d4b896;border-radius:4px}
        @keyframes fadeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeOverlay{from{opacity:0}to{opacity:1}}
        @keyframes popUp{from{opacity:0;transform:scale(.9) translateY(12px)}to{opacity:1;transform:scale(1) translateY(0)}}
        .cell{transition:all .12s;cursor:pointer;}
        .cell:hover{background:#e8d5be !important;border-color:#c8a87a !important;transform:scale(1.01);}
        .empty-cell{cursor:default;}
      `}</style>

      {/* HEADER */}
      <div style={{ background:paper, borderBottom:`1px solid ${brownBorder}`, padding:"13px 18px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100, gap:10, flexWrap:"wrap" }}>
        <div>
          <div style={{ fontFamily:"'Lora',serif", fontSize:19, fontWeight:700, color:brown }}>NEET Revision Planner</div>
          <div style={{ fontSize:10, color:brownLight, letterSpacing:1.5, marginTop:1 }}>CLICK ANY DAY · 1·3·7·10 SPACED REPETITION</div>
        </div>
        <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
          {Object.entries(SUBJECTS).map(([s,v]) => (
            <div key={s} style={{ display:"flex", alignItems:"center", gap:4 }}>
              <div style={{ width:9, height:9, borderRadius:2, background:v.bg, border:`1.5px solid ${v.border}` }} />
              <span style={{ fontSize:10, color:brownLight, fontWeight:600 }}>{v.icon} {s}</span>
            </div>
          ))}
        </div>
        <button onClick={()=>setShowAdd(p=>!p)} style={{ background:showAdd?paper:brown, color:showAdd?brown:cream, border:`1.5px solid ${brown}`, borderRadius:8, padding:"8px 16px", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", transition:"all .15s" }}>
          {showAdd?"✕ Close":"+ Add Topics"}
        </button>
      </div>

      {/* ADD PANEL */}
      {showAdd && (
        <div style={{ background:paper, borderBottom:`1px solid ${brownBorder}`, padding:"14px 18px", display:"flex", gap:12, flexWrap:"wrap", alignItems:"flex-start" }}>
          <div style={{ flex:1, minWidth:200 }}>
            <div style={{ fontSize:10, color:brownLight, fontWeight:700, letterSpacing:1.5, marginBottom:5 }}>TOPICS (comma or new line)</div>
            <textarea value={input} onChange={e=>setInput(e.target.value)} rows={3}
              placeholder={"e.g. Genetics\nAC Circuits, Coordination Compounds"}
              style={{ width:"100%", background:cream, border:`1.5px solid ${brownBorder}`, borderRadius:8, color:brown, fontSize:13, padding:"9px 11px", resize:"none", fontFamily:"inherit", lineHeight:1.7 }} />
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:7, minWidth:145 }}>
            <div style={{ fontSize:10, color:brownLight, fontWeight:700, letterSpacing:1.5 }}>STUDY DATE</div>
            <input type="date" value={studyDate} onChange={e=>setStudyDate(e.target.value)}
              style={{ background:cream, border:`1.5px solid ${brownBorder}`, borderRadius:7, color:brown, fontSize:12, padding:"7px 9px", fontFamily:"inherit" }} />
            <button onClick={addTasks} disabled={!input.trim()} style={{ background:input.trim()?brown:brownBorder, color:cream, border:"none", borderRadius:8, padding:"9px 0", fontWeight:700, fontSize:13, cursor:input.trim()?"pointer":"default", fontFamily:"inherit" }}>
              + Add
            </button>
          </div>
          {input.trim() && (
            <div style={{ minWidth:150 }}>
              <div style={{ fontSize:10, color:brownLight, fontWeight:700, letterSpacing:1.5, marginBottom:6 }}>PREVIEW</div>
              {input.split(/[\n,]/).map(s=>s.trim()).filter(Boolean).map((t,i) => {
                const S = SUBJECTS[detectSubject(t)];
                return <div key={i} style={{ display:"flex", alignItems:"center", gap:5, marginBottom:4 }}><span>{S.icon}</span><span style={{ fontSize:12, color:S.color, fontWeight:600 }}>{t}</span></div>;
              })}
            </div>
          )}
        </div>
      )}

      {/* STATS */}
      <div style={{ background:"#efe3d2", borderBottom:`1px solid ${brownBorder}`, padding:"9px 18px", display:"flex", gap:24, alignItems:"center", overflowX:"auto" }}>
        {[{l:"Topics",v:tasks.length},{l:"Revisions",v:totalRevs},{l:"Done",v:doneCount},{l:"Pending",v:totalRevs-doneCount},{l:"Progress",v:totalRevs?`${Math.round((doneCount/totalRevs)*100)}%`:"0%"}].map(({l,v})=>(
          <div key={l} style={{ display:"flex", alignItems:"baseline", gap:5, whiteSpace:"nowrap" }}>
            <span style={{ fontSize:17, fontWeight:800, color:brown }}>{v}</span>
            <span style={{ fontSize:10, color:brownLight, fontWeight:700, letterSpacing:1 }}>{l.toUpperCase()}</span>
          </div>
        ))}
        <div style={{ flex:1, minWidth:60 }}>
          <div style={{ height:3, background:brownBorder, borderRadius:4, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${totalRevs?(doneCount/totalRevs)*100:0}%`, background:brown, transition:"width .5s", borderRadius:4 }} />
          </div>
        </div>
      </div>

      {/* MONTH NAV */}
      <div style={{ padding:"12px 18px 6px", display:"flex", alignItems:"center", gap:8 }}>
        <button onClick={prevMonth} style={{ background:paper, border:`1px solid ${brownBorder}`, color:brown, borderRadius:7, padding:"4px 12px", cursor:"pointer", fontSize:15, fontWeight:700, fontFamily:"inherit" }}>‹</button>
        <div style={{ fontFamily:"'Lora',serif", fontSize:18, fontWeight:700, color:brown }}>{MONTHS[month]} <span style={{ color:brownLight, fontWeight:400 }}>{year}</span></div>
        <button onClick={nextMonth} style={{ background:paper, border:`1px solid ${brownBorder}`, color:brown, borderRadius:7, padding:"4px 12px", cursor:"pointer", fontSize:15, fontWeight:700, fontFamily:"inherit" }}>›</button>
        <button onClick={()=>{setYear(now.getFullYear());setMonth(now.getMonth());}} style={{ background:"none", border:`1px solid ${brownBorder}`, color:brownLight, borderRadius:7, padding:"4px 10px", cursor:"pointer", fontSize:11, fontWeight:700, letterSpacing:1, fontFamily:"inherit" }}>TODAY</button>
      </div>

      {/* CALENDAR */}
      <div style={{ padding:"0 12px 16px", overflowX:"auto" }}>
        <div style={{ minWidth:560 }}>
          {/* Day headers */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:3, marginBottom:3 }}>
            {DAYS.map(d=><div key={d} style={{ textAlign:"center", fontSize:10, fontWeight:700, color:brownLight, padding:"5px 0", letterSpacing:1 }}>{d.toUpperCase()}</div>)}
          </div>
          {/* Cells */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:3 }}>
            {cells.map((date,idx) => {
              if (!date) return <div key={`e${idx}`} className="empty-cell" style={{ minHeight:90, background:"#efe3d2", borderRadius:8, opacity:.4 }} />;
              const isToday = date===today;
              const isPast = date<today;
              const items = dateMap[date]||[];
              const hasItems = items.length>0;
              const revTotal = items.filter(i=>!i.isStudy).length;
              const revDone = items.filter(i=>!i.isStudy&&done[i.rev?.id]).length;

              // Group by subject for compact display
              const grouped = {};
              items.forEach(item => {
                const s = item.task.subject;
                if (!grouped[s]) grouped[s] = { color: SUBJECTS[s].color, bg: SUBJECTS[s].bg, border: SUBJECTS[s].border, icon: SUBJECTS[s].icon, count: 0, hasStudy: false };
                grouped[s].count++;
                if (item.isStudy) grouped[s].hasStudy = true;
              });

              return (
                <div key={date} className={hasItems?"cell":"empty-cell"}
                  onClick={()=>hasItems&&setPopup(date)}
                  style={{
                    minHeight:90, background:isToday?"#e8d5be":paper,
                    border:`1.5px solid ${isToday?brown:brownBorder}`,
                    borderRadius:8, padding:"5px 5px 4px",
                    animation:`fadeIn .22s ease ${(idx%7)*0.02}s both`,
                    cursor:hasItems?"pointer":"default",
                  }}
                >
                  {/* Date number row */}
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:5 }}>
                    <span style={{ fontSize:11, fontWeight:isToday?900:500, color:isToday?cream:isPast?brownBorder:brown, background:isToday?brown:"transparent", borderRadius:4, padding:isToday?"1px 5px":"0", lineHeight:1.4 }}>
                      {parseInt(date.split("-")[2])}
                    </span>
                    {revTotal>0&&<span style={{ fontSize:9, color:revDone===revTotal?"#2d6a4f":brownLight, fontWeight:700 }}>{revDone}/{revTotal}</span>}
                  </div>

                  {/* Subject color blocks */}
                  <div style={{ display:"flex", flexDirection:"column", gap:2 }}>
                    {Object.entries(grouped).map(([subj,g])=>(
                      <div key={subj} style={{ background:g.bg, border:`1px solid ${g.border}`, borderLeft:`3px solid ${g.color}`, borderRadius:4, padding:"2px 5px", display:"flex", alignItems:"center", gap:3 }}>
                        {g.hasStudy&&<span style={{ fontSize:8, background:g.color, color:cream, borderRadius:2, padding:"0 3px", fontWeight:900, flexShrink:0 }}>S</span>}
                        <span style={{ fontSize:9, fontWeight:700, color:g.color, flex:1, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{g.icon} {subj}</span>
                        {g.count>1&&<span style={{ fontSize:8, color:brownLight, flexShrink:0 }}>×{g.count}</span>}
                      </div>
                    ))}
                  </div>

                  {hasItems&&<div style={{ fontSize:8, color:brownBorder, textAlign:"center", marginTop:4, letterSpacing:0.3 }}>tap to open</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* TOPIC LIST */}
      <div style={{ padding:"4px 18px 60px" }}>
        <div style={{ fontSize:11, color:brownLight, fontWeight:700, letterSpacing:2, marginBottom:10 }}>ALL TOPICS</div>
        {tasks.length===0&&<div style={{ color:brownBorder, fontSize:13 }}>Add your first topic using the button above ↑</div>}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))", gap:9 }}>
          {[...tasks].reverse().map(task=>{
            const S=SUBJECTS[task.subject];
            const taskDone=task.revisions.filter(r=>done[r.id]).length;
            return (
              <div key={task.id} style={{ background:S.bg, border:`1px solid ${S.border}`, borderLeft:`4px solid ${S.color}`, borderRadius:10, padding:"11px 13px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:7 }}>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:700, color:S.color }}>{S.icon} {task.title}</div>
                    <div style={{ fontSize:10, color:brownLight, marginTop:1 }}>{task.subject} · {new Date(task.studyDate+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</div>
                  </div>
                  <button onClick={()=>deleteTask(task.id)} style={{ background:"none", border:"none", color:brownBorder, cursor:"pointer", fontSize:13, padding:"0 0 0 6px" }}>✕</button>
                </div>
                <div style={{ display:"flex", gap:4 }}>
                  {task.revisions.map(rev=>{
                    const isDone=done[rev.id];
                    const RB=RBADGE[rev.day];
                    return (
                      <div key={rev.id} onClick={()=>toggleDone(rev.id)} style={{ flex:1, background:isDone?"#e8d5be":RB.bg, border:`1px solid ${isDone?brownBorder:S.border}`, borderRadius:6, padding:"3px 0", textAlign:"center", cursor:"pointer", transition:"all .12s" }}>
                        <div style={{ fontSize:9, fontWeight:800, color:isDone?brownLight:RB.color }}>R+{rev.day}</div>
                        <div style={{ fontSize:8, color:brownLight, marginTop:1 }}>{new Date(rev.date+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</div>
                        {isDone&&<div style={{ fontSize:9, color:S.color }}>✓</div>}
                      </div>
                    );
                  })}
                </div>
                <div style={{ marginTop:7, height:2, background:brownBorder, borderRadius:4, overflow:"hidden" }}>
                  <div style={{ height:"100%", width:`${(taskDone/task.revisions.length)*100}%`, background:S.color, transition:"width .4s", borderRadius:4 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* POPUP */}
      {popup && <DayModal date={popup} items={dateMap[popup]||[]} done={done} onToggle={toggleDone} onClose={()=>setPopup(null)} />}
    </div>
  );
}
