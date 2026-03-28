import { useState } from "react";

const teal = "#0d9488";
const tealLight = "#f0fdfa";
const tealBorder = "#5dcaa5";

/* ─── DATA ─────────────────────────────────────────── */
const clinics = [
  { id:1, name:"City Health Medical Centre", addr:"34 Wellesley St, Auckland CBD", dist:"0.4km", status:"open", statusLabel:"Accepting", fee:19.50, fullFee:75.00, hours:"Mon–Fri", langs:["English","Mandarin","Hindi"], rating:4.2, phone:"09 303 4500", afterHours:"0800 611 116", parking:"Nearby (paid)", services:"GP, Nurse, Imm.", satHours:"9:00am – 12:00pm" },
  { id:2, name:"Shortland Street Doctors", addr:"12 Shortland St, Auckland CBD", dist:"0.7km", status:"wait", statusLabel:"Waitlist", fee:22.00, fullFee:80.00, hours:"Mon–Sat", langs:["English","Tagalog"], rating:4.0, phone:"09 307 1100", afterHours:"0800 611 116", parking:"Street only", services:"GP, Nurse" },
  { id:3, name:"Newton Road Medical", addr:"88 Newton Rd, Grey Lynn", dist:"1.2km", status:"open", statusLabel:"Accepting", fee:17.00, fullFee:70.00, hours:"Mon–Fri", langs:["English","Mandarin"], rating:3.9, phone:"09 376 5500", afterHours:"0800 611 116", parking:"Free on-site", services:"GP, Nurse, Imm." },
];

const apptTypes = [
  { id:"std", name:"Standard Consultation", desc:"General health concerns, check-ups, referrals", fee:19.50, duration:15, recommended:true, category:"General" },
  { id:"lng", name:"Long Consultation", desc:"Complex issues, multiple concerns, mental health", fee:35.00, duration:30, category:"General" },
  { id:"nrs", name:"Nurse Consultation", desc:"Immunisations, wound care, blood pressure checks", fee:12.00, duration:15, category:"Nurse Services" },
];

const timeSlots = [
  { time:"9:00am", taken:false },
  { time:"9:30am", taken:false },
  { time:"10:00am", taken:false },
  { time:"10:30am", taken:true },
  { time:"11:00am", taken:false },
  { time:"2:00pm", taken:false },
];

const filters = ["All","Accepting patients","Mandarin","Hindi","Under 2km"];

const pastAppts = [
  { clinic:"City Health Medical Centre", type:"Standard Consultation", date:"Mon 2 Mar 2026", time:"10:00am", fee:"$19.50", status:"completed" },
];

/* ─── COMPONENTS ────────────────────────────────────── */

function StatusBar({ light = false }) {
  return (
    <div style={{ background: light ? "#fff" : teal, padding:"10px 20px 6px", display:"flex", justifyContent:"space-between", borderBottom: light ? "1px solid #f1f5f9" : "none" }}>
      <span style={{ color: light ? "#1e293b" : "#fff", fontSize:11, fontWeight:700 }}>9:41</span>
      <span style={{ color: light ? "#1e293b" : "#fff", fontSize:11, fontWeight:700 }}>●●● 100%</span>
    </div>
  );
}

function BottomNav({ active, onNav }) {
  const items = [
    { key:"home", icon:"⌂", label:"Home" },
    { key:"search", icon:"⊕", label:"Search" },
    { key:"appointments", icon:"◷", label:"Appts" },
    { key:"profile", icon:"◉", label:"Profile" },
  ];
  return (
    <div style={{ background:"#fff", borderTop:"1px solid #e2e8f0", display:"flex", justifyContent:"space-around", padding:"10px 0 6px", flexShrink:0 }}>
      {items.map(it => (
        <div key={it.key} onClick={() => onNav(it.key)} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:3, fontSize:10, color: active===it.key ? teal : "#94a3b8", cursor:"pointer" }}>
          <span style={{ fontSize:18 }}>{it.icon}</span>
          <span style={{ fontWeight: active===it.key ? 700 : 400 }}>{it.label}</span>
          {active===it.key && <div style={{ width:5, height:5, borderRadius:"50%", background:teal }} />}
        </div>
      ))}
    </div>
  );
}

function Badge({ type, children }) {
  const styles = {
    open: { background:"#dcfce7", color:"#166534" },
    wait: { background:"#fef9c3", color:"#854d0e" },
    upcoming: { background:"#dbeafe", color:"#1d4ed8" },
    completed: { background:"#dcfce7", color:"#166534" },
    cancelled: { background:"#fee2e2", color:"#991b1b" },
  };
  const s = styles[type] || styles.open;
  return (
    <span style={{ ...s, borderRadius:20, padding:"4px 10px", fontSize:11, fontWeight:700 }}>{children}</span>
  );
}

function StepBar({ step }) {
  const labels = ["Clinic","Type","Confirm"];
  return (
    <div style={{ background:"#fff", padding:"12px 16px", borderBottom:"1px solid #f1f5f9" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8, marginBottom:6 }}>
        {[1,2,3].map((n,i) => (
          <div key={n} style={{ display:"contents" }}>
            <div style={{
              width:28, height:28, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:12, fontWeight:700,
              background: step>n ? teal : step===n ? teal : "#e2e8f0",
              color: step>=n ? "#fff" : "#94a3b8",
              boxShadow: step===n ? `0 0 0 3px #a7f3d0` : "none",
              transition:"all .3s"
            }}>
              {step>n ? "✓" : n}
            </div>
            {i<2 && <div style={{ flex:1, height:2, maxWidth:40, background: step>n+1 ? teal : step===n+1 ? teal : "#e2e8f0", transition:"background .3s" }} />}
          </div>
        ))}
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", fontSize:10, padding:"0 4px" }}>
        {labels.map((l,i) => (
          <span key={l} style={{ color: step===i+1 ? teal : "#94a3b8", fontWeight: step===i+1 ? 700 : 400 }}>{l}</span>
        ))}
      </div>
    </div>
  );
}

/* ─── SCREEN 1: Find a GP ─── */
function Screen1({ onSelectClinic, onNav, navActive, activeFilter, setActiveFilter }) {
  const [search, setSearch] = useState("");

  const filtered = clinics.filter(c => {
    if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.addr.toLowerCase().includes(search.toLowerCase())) return false;
    if (activeFilter === "Accepting patients") return c.status === "open";
    if (activeFilter === "Under 2km") return parseFloat(c.dist) < 2;
    if (activeFilter !== "All") return c.langs.includes(activeFilter);
    return true;
  });

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      <StatusBar />
      <div style={{ background:teal, padding:"8px 16px 16px", color:"#fff" }}>
        <div style={{ fontSize:18, fontWeight:700, marginBottom:2 }}>Find a GP</div>
        <div style={{ fontSize:12, opacity:.85, marginBottom:12 }}>Auckland — {filtered.length} clinics near you</div>
        <div style={{ background:"#fff", borderRadius:12, padding:"10px 14px", display:"flex", alignItems:"center", gap:8 }}>
          <span style={{ color:teal, fontSize:18 }}>⌕</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by suburb or clinic name..." style={{ border:"none", outline:"none", fontSize:14, flex:1, color:"#1e293b", background:"transparent", fontFamily:"inherit" }} />
        </div>
      </div>
      <div style={{ display:"flex", gap:8, padding:"12px 16px", overflowX:"auto", flexShrink:0, scrollbarWidth:"none" }}>
        {filters.map(f => (
          <div key={f} onClick={() => setActiveFilter(f)} style={{
            background: activeFilter===f ? teal : "#e1f5ee",
            color: activeFilter===f ? "#fff" : "#0f6e56",
            borderRadius:20, padding:"6px 12px", fontSize:12, fontWeight:500, whiteSpace:"nowrap",
            border: `1px solid ${activeFilter===f ? teal : tealBorder}`, cursor:"pointer", transition:"all .2s"
          }}>{f}</div>
        ))}
      </div>
      <div style={{ fontSize:12, color:"#64748b", padding:"0 16px 8px", fontWeight:500 }}>
        {activeFilter !== "All" && !["Accepting patients","Under 2km"].includes(activeFilter)
          ? <span>Showing clinics that speak <strong style={{color:teal}}>{activeFilter}</strong> · <span onClick={()=>setActiveFilter("All")} style={{color:"#e11d48",cursor:"pointer",textDecoration:"underline"}}>Clear filter</span></span>
          : `Showing ${filtered.length} results near Auckland CBD`
        }
      </div>
      <div style={{ flex:1, overflowY:"auto", paddingBottom:8 }}>
        {filtered.map(c => (
          <div key={c.id} style={{ background:"#fff", borderRadius:16, margin:"0 16px 12px", padding:14, border:"1px solid #e2e8f0" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
              <div>
                <div style={{ fontSize:15, fontWeight:700, color:"#1e293b", marginBottom:2 }}>{c.name}</div>
                <div style={{ fontSize:12, color:"#64748b" }}>{c.addr} · {c.dist}</div>
              </div>
              <Badge type={c.status}>{c.status==="open"?"✓ Accepting":"⏳ Waitlist"}</Badge>
            </div>
            <div style={{ display:"flex", gap:16, marginBottom:8 }}>
              <span style={{ fontSize:12, color:"#475569" }}>Fees from <strong style={{ color:"#1e293b" }}>${c.fee.toFixed(2)}</strong></span>
              <span style={{ fontSize:12, color:"#475569" }}>Open <strong style={{ color:"#1e293b" }}>{c.hours}</strong></span>
            </div>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:10 }}>
              {c.langs.map(l => <span key={l} style={{ background:"#e1f5ee", color:"#0f6e56", borderRadius:6, padding:"3px 8px", fontSize:11 }}>{l}</span>)}
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", paddingTop:10, borderTop:"1px solid #f1f5f9" }}>
              <div>
                <div style={{ fontSize:13, color:"#1e293b", fontWeight:600 }}>From ${c.fee.toFixed(2)} enrolled</div>
                <div style={{ fontSize:11, color:"#64748b" }}>${c.fullFee.toFixed(2)} without enrolment</div>
              </div>
              <button onClick={() => onSelectClinic(c)} style={{ background:teal, color:"#fff", border:"none", borderRadius:8, padding:"7px 14px", fontSize:12, fontWeight:600, cursor:"pointer" }}>View Clinic</button>
            </div>
          </div>
        ))}
      </div>
      <BottomNav active={navActive} onNav={onNav} />
    </div>
  );
}

/* ─── SCREEN 2: Clinic Profile ─── */
function Screen2({ clinic, onBack, onBook, onFilterByLang }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      <StatusBar light />
      <div style={{ background:"#fff", padding:"10px 16px", display:"flex", alignItems:"center", borderBottom:"1px solid #f1f5f9", flexShrink:0 }}>
        <span onClick={onBack} style={{ fontSize:22, color:teal, marginRight:8, cursor:"pointer", lineHeight:1 }}>←</span>
        <span style={{ fontSize:15, fontWeight:600, color:"#1e293b" }}>Clinic Profile</span>
      </div>
      <div style={{ flex:1, overflowY:"auto" }}>
        <div style={{ background:teal, height:110, display:"flex", alignItems:"center", justifyContent:"center", fontSize:48 }}>🏥</div>
        <div style={{ background:"#fff", padding:"14px 16px", borderBottom:"1px solid #f1f5f9" }}>
          <div style={{ fontSize:18, fontWeight:700, color:"#1e293b", marginBottom:4 }}>{clinic.name}</div>
          <div style={{ fontSize:13, color:"#64748b", marginBottom:8 }}>{clinic.addr} · {clinic.dist} away</div>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            <Badge type="open">✓ Accepting New Patients</Badge>
            <span style={{ fontSize:13, color:"#f59e0b" }}>{"★".repeat(Math.floor(clinic.rating))}{"☆".repeat(5-Math.floor(clinic.rating))} {clinic.rating}</span>
          </div>
        </div>
        <Section title="Fees">
          <div style={{ background:tealLight, border:`1px solid ${tealBorder}`, borderRadius:12, padding:12, marginBottom:10 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
              <span style={{ fontSize:12, color:"#64748b" }}>With PHO enrolment</span>
              <span style={{ fontSize:16, fontWeight:700, color:teal }}>${clinic.fee.toFixed(2)}</span>
            </div>
            <hr style={{ border:"none", borderTop:"1px dashed "+tealBorder, margin:"8px 0" }} />
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <span style={{ fontSize:12, color:"#64748b" }}>Without enrolment</span>
              <span style={{ fontSize:14, fontWeight:700, color:"#e11d48" }}>${clinic.fullFee.toFixed(2)}</span>
            </div>
          </div>
          <div style={{ background:"#fef9c3", borderRadius:8, padding:"8px 10px", fontSize:11, color:"#854d0e" }}>
            ⓘ PHO enrolment reduces your consultation fee significantly. You can enrol when booking.
          </div>
        </Section>
        <Section title="Clinic Info">
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
            {[["Phone",clinic.phone],["After hours",clinic.afterHours],["Parking",clinic.parking],["Services",clinic.services]].map(([l,v])=>(
              <div key={l} style={{ background:"#f8fafc", borderRadius:8, padding:10 }}>
                <div style={{ fontSize:11, color:"#94a3b8", marginBottom:3 }}>{l}</div>
                <div style={{ fontSize:13, fontWeight:600, color:"#1e293b" }}>{v}</div>
              </div>
            ))}
          </div>
        </Section>
        <Section title="Languages Spoken">
          <div style={{ fontSize:12, color:"#64748b", marginBottom:8 }}>Tap a language to find other clinics that speak it</div>
          <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
            {clinic.langs.map(l => (
              <span key={l} onClick={() => onFilterByLang(l)} style={{
                background:"#e1f5ee", color:"#0f6e56", borderRadius:6, padding:"6px 14px",
                fontSize:12, fontWeight:500, cursor:"pointer", border:`1px solid ${tealBorder}`,
                transition:"all .2s", userSelect:"none", display:"flex", alignItems:"center", gap:4
              }}>
                {l} <span style={{ fontSize:10, opacity:.7 }}>→</span>
              </span>
            ))}
          </div>
        </Section>
        <Section title="Opening Hours">
          {[["Mon – Fri","8:00am – 5:30pm"],["Saturday",clinic.satHours||"Closed"],["Sunday","Closed"]].map(([d,h])=>(
            <div key={d} style={{ display:"flex", justifyContent:"space-between", fontSize:13, padding:"4px 0", borderBottom:"1px solid #f8fafc" }}>
              <span style={{ color:"#64748b" }}>{d}</span><span style={{ color:"#1e293b", fontWeight:500 }}>{h}</span>
            </div>
          ))}
        </Section>
        <div style={{ height:80 }} />
      </div>
      <div style={{ background:"#fff", padding:"12px 16px", borderTop:"1px solid #e2e8f0", display:"flex", gap:10, flexShrink:0 }}>
        <button style={{ width:48, height:48, background:"#f1f5f9", border:"1px solid #e2e8f0", borderRadius:12, fontSize:20, cursor:"pointer" }}>♡</button>
        <button onClick={onBook} style={{ flex:1, background:teal, color:"#fff", border:"none", borderRadius:12, padding:14, fontSize:15, fontWeight:700, cursor:"pointer" }}>Book an Appointment</button>
      </div>
    </div>
  );
}

/* ─── SCREEN 3: Appointment Type ─── */
function Screen3({ clinic, onBack, onNext }) {
  const [selected, setSelected] = useState("std");
  const grouped = ["General","Nurse Services"];
  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      <StatusBar light />
      <div style={{ background:"#fff", padding:"10px 16px", display:"flex", alignItems:"center", borderBottom:"1px solid #f1f5f9", flexShrink:0 }}>
        <span onClick={onBack} style={{ fontSize:22, color:teal, marginRight:8, cursor:"pointer" }}>←</span>
        <span style={{ fontSize:15, fontWeight:600, color:"#1e293b" }}>Book Appointment</span>
      </div>
      <StepBar step={2} />
      <div style={{ padding:"14px 16px 4px" }}>
        <div style={{ fontSize:17, fontWeight:700, color:"#1e293b", marginBottom:2 }}>Select Appointment Type</div>
        <div style={{ fontSize:13, color:"#64748b" }}>{clinic.name}</div>
      </div>
      <div style={{ flex:1, overflowY:"auto", paddingBottom:8 }}>
        {grouped.map(cat => (
          <div key={cat}>
            <div style={{ padding:"12px 16px 4px", fontSize:12, color:"#94a3b8", fontWeight:500, textTransform:"uppercase", letterSpacing:".05em" }}>{cat}</div>
            {apptTypes.filter(t=>t.category===cat).map(t => (
              <div key={t.id} onClick={() => setSelected(t.id)} style={{
                background: selected===t.id ? tealLight : "#fff",
                border: `2px solid ${selected===t.id ? teal : "#e2e8f0"}`,
                borderRadius:16, margin:"0 16px 12px", padding:16, cursor:"pointer", transition:"all .2s"
              }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6 }}>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:15, fontWeight:700, color:"#1e293b", marginBottom:2 }}>{t.name}</div>
                    <div style={{ fontSize:12, color:"#64748b" }}>{t.desc}</div>
                    {t.recommended && <span style={{ background:"#dcfce7", color:"#166534", borderRadius:6, padding:"3px 8px", fontSize:11, fontWeight:600, display:"inline-block", marginTop:6 }}>★ Recommended for first visit</span>}
                  </div>
                  <div style={{ textAlign:"right", marginLeft:12 }}>
                    <div style={{ fontSize:18, fontWeight:700, color:teal }}>${t.fee.toFixed(2)}</div>
                    <div style={{ fontSize:11, color:"#94a3b8" }}>{t.duration} min</div>
                  </div>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:10 }}>
                  <div style={{ width:20, height:20, borderRadius:"50%", border:`2px solid ${selected===t.id ? teal : "#cbd5e1"}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    {selected===t.id && <div style={{ width:10, height:10, borderRadius:"50%", background:teal }} />}
                  </div>
                  {selected===t.id && <span style={{ fontSize:12, color:teal, fontWeight:500 }}>Selected</span>}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div style={{ padding:"0 16px 16px", flexShrink:0 }}>
        <button onClick={() => onNext(apptTypes.find(t=>t.id===selected))} style={{ width:"100%", background:teal, color:"#fff", border:"none", borderRadius:12, padding:16, fontSize:15, fontWeight:700, cursor:"pointer" }}>
          Continue to Booking Details →
        </button>
      </div>
    </div>
  );
}

/* ─── SCREEN 4: Booking Confirmation ─── */
function Screen4({ clinic, apptType, onBack, onConfirm }) {
  const [selectedSlot, setSelectedSlot] = useState("9:30am");
  const [preferredDate, setPreferredDate] = useState("2026-03-19");
  const [alternateDate, setAlternateDate] = useState("2026-03-20");

  function formatDate(val) {
    if (!val) return "";
    const d = new Date(val + "T00:00:00");
    return d.toLocaleDateString("en-NZ", { weekday:"short", day:"numeric", month:"short", year:"numeric" });
  }

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      <StatusBar light />
      <div style={{ background:"#fff", padding:"10px 16px", display:"flex", alignItems:"center", borderBottom:"1px solid #f1f5f9", flexShrink:0 }}>
        <span onClick={onBack} style={{ fontSize:22, color:teal, marginRight:8, cursor:"pointer" }}>←</span>
        <span style={{ fontSize:15, fontWeight:600, color:"#1e293b" }}>Book Appointment</span>
      </div>
      <StepBar step={3} />
      <div style={{ flex:1, overflowY:"auto", paddingBottom:8 }}>
        <div style={{ background:tealLight, border:`1px solid ${tealBorder}`, borderRadius:12, margin:"12px 16px", padding:12 }}>
          {[["Clinic", clinic.name],["Type", apptType.name],["Duration", `${apptType.duration} minutes`]].map(([l,v])=>(
            <div key={l} style={{ display:"flex", justifyContent:"space-between", fontSize:13, padding:"3px 0" }}>
              <span style={{ color:"#64748b" }}>{l}</span>
              <span style={{ fontWeight:600, color:"#1e293b" }}>{v}</span>
            </div>
          ))}
          <hr style={{ border:"none", borderTop:"1px dashed "+tealBorder, margin:"8px 0" }} />
          <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, padding:"3px 0" }}>
            <span style={{ color:"#64748b" }}>Fee (enrolled)</span>
            <span style={{ fontWeight:700, color:teal, fontSize:15 }}>${apptType.fee.toFixed(2)}</span>
          </div>
        </div>

        <div style={{ background:"#fff", margin:"8px 0", padding:"14px 16px" }}>
          <div style={{ fontSize:13, fontWeight:700, color:"#1e293b", marginBottom:10 }}>Your Details</div>
          {[["Full name","Priya Sharma"],["Date of birth","15 / 03 / 2003"],["Phone number","+64 21 123 4567"],["Email","priya.sharma@student.aic.ac.nz"]].map(([l,v])=>(
            <div key={l} style={{ marginBottom:12 }}>
              <div style={{ fontSize:12, color:"#64748b", marginBottom:4, fontWeight:500 }}>{l}</div>
              <div style={{ border:"1px solid #e2e8f0", borderRadius:8, padding:"10px 12px", fontSize:14, color:"#1e293b", background:"#f8fafc" }}>{v}</div>
            </div>
          ))}
        </div>

        <div style={{ background:"#fff", margin:"8px 0", padding:"14px 16px" }}>
          <div style={{ fontSize:13, fontWeight:700, color:"#1e293b", marginBottom:10 }}>Select Date & Time</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:12 }}>
            <div>
              <div style={{ fontSize:12, color:"#64748b", marginBottom:4, fontWeight:500 }}>Preferred date</div>
              <input type="date" value={preferredDate} onChange={e => setPreferredDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                style={{ width:"100%", border:`1px solid ${tealBorder}`, borderRadius:8, padding:"9px 10px", fontSize:12, color:"#1e293b", background:"#fff", fontFamily:"inherit", boxSizing:"border-box", cursor:"pointer" }} />
              {preferredDate && <div style={{ fontSize:11, color:teal, marginTop:3, fontWeight:500 }}>{formatDate(preferredDate)}</div>}
            </div>
            <div>
              <div style={{ fontSize:12, color:"#64748b", marginBottom:4, fontWeight:500 }}>Alternate date</div>
              <input type="date" value={alternateDate} onChange={e => setAlternateDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                style={{ width:"100%", border:"1px solid #e2e8f0", borderRadius:8, padding:"9px 10px", fontSize:12, color:"#1e293b", background:"#fff", fontFamily:"inherit", boxSizing:"border-box", cursor:"pointer" }} />
              {alternateDate && <div style={{ fontSize:11, color:"#64748b", marginTop:3 }}>{formatDate(alternateDate)}</div>}
            </div>
          </div>
          <div style={{ fontSize:12, color:"#64748b", fontWeight:500, marginBottom:6 }}>Available times</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:6 }}>
            {timeSlots.map(s => (
              <div key={s.time} onClick={() => !s.taken && setSelectedSlot(s.time)} style={{
                border: `1px solid ${s.taken ? "#e2e8f0" : selectedSlot===s.time ? teal : "#e2e8f0"}`,
                borderRadius:8, padding:"8px 4px", textAlign:"center", fontSize:12, fontWeight:500,
                background: s.taken ? "#f8fafc" : selectedSlot===s.time ? teal : "#fff",
                color: s.taken ? "#cbd5e1" : selectedSlot===s.time ? "#fff" : "#475569",
                cursor: s.taken ? "not-allowed" : "pointer", transition:"all .2s"
              }}>{s.time}</div>
            ))}
          </div>
        </div>

        <div style={{ background:"#fef9c3", borderRadius:10, padding:"10px 12px", margin:"0 16px", fontSize:12, color:"#854d0e", display:"flex", gap:8, alignItems:"flex-start" }}>
          <span style={{ fontSize:16 }}>ⓘ</span>
          <span>Enrolling with this clinic means you pay subsidised rates (${apptType.fee.toFixed(2)}) for all future visits instead of ${clinic.fullFee.toFixed(2)}. <u style={{ cursor:"pointer" }}>Learn more about PHO enrolment</u></span>
        </div>
        <div style={{ height:16 }} />
      </div>
      <div style={{ padding:"0 16px 16px", flexShrink:0 }}>
        <button onClick={() => onConfirm(selectedSlot, preferredDate)} style={{ width:"100%", background:teal, color:"#fff", border:"none", borderRadius:12, padding:16, fontSize:15, fontWeight:700, cursor:"pointer" }}>
          Confirm Booking
        </button>
      </div>
    </div>
  );
}

/* ─── SUCCESS SCREEN ─── */
function SuccessScreen({ clinic, apptType, slot, date, onDone, onHome }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%", background:tealLight }}>
      {/* Back arrow → Home */}
      <div style={{ padding:"14px 16px 0", flexShrink:0 }}>
        <span onClick={onHome} style={{ fontSize:22, color:teal, cursor:"pointer", fontWeight:700 }}>←</span>
      </div>
      <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"0 24px 24px" }}>
        <div style={{ fontSize:72, marginBottom:16, animation:"pop .5s ease" }}>✅</div>
        <div style={{ fontSize:22, fontWeight:800, color:"#1e293b", marginBottom:8, textAlign:"center" }}>Booking Confirmed!</div>
        <div style={{ fontSize:14, color:"#64748b", textAlign:"center", marginBottom:24 }}>Your appointment has been booked successfully.</div>
        <div style={{ background:"#fff", borderRadius:16, padding:20, width:"100%", border:`1px solid ${tealBorder}`, marginBottom:24 }}>
          {[["Clinic",clinic.name],["Type",apptType.name],["Date", date],["Time",slot],["Fee",`$${apptType.fee.toFixed(2)}`]].map(([l,v])=>(
            <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderBottom:"1px solid #f1f5f9", fontSize:14 }}>
              <span style={{ color:"#64748b" }}>{l}</span>
              <span style={{ fontWeight:600, color: l==="Fee" ? teal : "#1e293b" }}>{v}</span>
            </div>
          ))}
        </div>
        <button onClick={onDone} style={{ width:"100%", background:teal, color:"#fff", border:"none", borderRadius:12, padding:16, fontSize:15, fontWeight:700, cursor:"pointer" }}>
          View My Appointments →
        </button>
        <button onClick={onHome} style={{ width:"100%", background:"transparent", color:teal, border:`1px solid ${teal}`, borderRadius:12, padding:14, fontSize:14, fontWeight:600, cursor:"pointer", marginTop:10 }}>
          ⌂ Back to Home
        </button>
      </div>
    </div>
  );
}

/* ─── SCREEN 5: My Appointments ─── */
function Screen5({ upcomingAppt, onBook, onNav, navActive }) {
  const [tab, setTab] = useState("upcoming");
  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      <StatusBar />
      <div style={{ background:teal, padding:"8px 16px 16px", color:"#fff", flexShrink:0 }}>
        <div style={{ fontSize:18, fontWeight:700, marginBottom:2 }}>My Appointments</div>
        <div style={{ fontSize:12, opacity:.85 }}>Hi Priya — here are your bookings</div>
      </div>
      <div style={{ background:"#fff", display:"flex", borderBottom:"2px solid #e2e8f0", flexShrink:0 }}>
        {[["upcoming","Upcoming (1)"],["past","Past (2)"],["cancelled","Cancelled"]].map(([k,l])=>(
          <div key={k} onClick={()=>setTab(k)} style={{
            flex:1, padding:"12px 8px", textAlign:"center", fontSize:13, fontWeight:500,
            color: tab===k ? teal : "#94a3b8", cursor:"pointer",
            borderBottom: tab===k ? `2px solid ${teal}` : "none", marginBottom:-2
          }}>{l}</div>
        ))}
      </div>
      <div style={{ flex:1, overflowY:"auto", paddingBottom:8 }}>
        <div style={{ height:8 }} />
        <div style={{ background:tealLight, border:`1px solid ${tealBorder}`, borderRadius:12, margin:"0 16px 12px", padding:14 }}>
          <div style={{ fontSize:13, fontWeight:700, color:teal, marginBottom:4 }}>✓ Enrolled at City Health Medical Centre</div>
          <div style={{ fontSize:12, color:"#475569" }}>You pay subsidised rates ($19.50) at this clinic</div>
        </div>

        {(tab==="upcoming" || tab==="past") && upcomingAppt && tab==="upcoming" && (
          <ApptCard
            clinic={upcomingAppt.clinic}
            type={upcomingAppt.type}
            date={upcomingAppt.date}
            time={upcomingAppt.time}
            fee={upcomingAppt.fee}
            status="upcoming"
            actions={["Reschedule","Cancel","Get Directions"]}
          />
        )}

        {tab==="past" && (
          <>
            <div style={{ padding:"4px 16px 6px", fontSize:12, color:"#94a3b8", fontWeight:500, textTransform:"uppercase", letterSpacing:".05em" }}>Past Appointments</div>
            {pastAppts.map((a,i)=>(
              <ApptCard key={i} {...a} actions={["Book Follow-up"]} />
            ))}
          </>
        )}

        {tab==="cancelled" && (
          <div style={{ textAlign:"center", padding:40, color:"#94a3b8", fontSize:14 }}>No cancelled appointments</div>
        )}

        {tab==="upcoming" && !upcomingAppt && (
          <div style={{ textAlign:"center", padding:40, color:"#94a3b8", fontSize:14 }}>No upcoming appointments.<br />Book one below!</div>
        )}
      </div>
      <div style={{ padding:"0 16px 8px", flexShrink:0 }}>
        <button onClick={onBook} style={{ width:"100%", background:teal, color:"#fff", border:"none", borderRadius:12, padding:14, fontSize:14, fontWeight:700, cursor:"pointer" }}>
          + Book Another Appointment
        </button>
      </div>
      <BottomNav active={navActive} onNav={onNav} />
    </div>
  );
}

function ApptCard({ clinic, type, date, time, fee, status, actions, onReschedule }) {
  const [currentDate, setCurrentDate] = useState(date);
  const [currentTime, setCurrentTime] = useState(time);
  const [showReschedule, setShowReschedule] = useState(false);
  const [tempDate, setTempDate] = useState("");
  const [tempTime, setTempTime] = useState(time);

  function formatDisplay(val) {
    if (!val) return currentDate;
    const d = new Date(val + "T00:00:00");
    return d.toLocaleDateString("en-NZ", { weekday:"short", day:"numeric", month:"short", year:"numeric" });
  }

  function confirmReschedule() {
    if (tempDate) setCurrentDate(formatDisplay(tempDate));
    setCurrentTime(tempTime);
    setShowReschedule(false);
    if (onReschedule) onReschedule(formatDisplay(tempDate), tempTime);
  }

  return (
    <div style={{ background:"#fff", borderRadius:16, margin:"0 16px 12px", padding:16, border:"1px solid #e2e8f0", opacity: status==="completed" ? .8 : 1 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
        <div>
          <div style={{ fontSize:15, fontWeight:700, color:"#1e293b", marginBottom:2 }}>{clinic}</div>
          <div style={{ fontSize:12, color:"#64748b" }}>{type} · {type.includes("Long") ? "30" : "15"} min</div>
        </div>
        <Badge type={status}>{status.charAt(0).toUpperCase()+status.slice(1)}</Badge>
      </div>

      <div style={{ display:"flex", gap:16, borderTop:"1px solid #f1f5f9", paddingTop:10, marginBottom:10 }}>
        {/* Clickable date */}
        <div onClick={() => status==="upcoming" && setShowReschedule(v=>!v)}
          style={{ fontSize:12, color:"#475569", cursor: status==="upcoming" ? "pointer" : "default" }}>
          Date
          <div style={{
            fontWeight:600, color: status==="upcoming" ? teal : "#1e293b", fontSize:13,
            textDecoration: status==="upcoming" ? "underline dotted" : "none",
            display:"flex", alignItems:"center", gap:4
          }}>
            {currentDate}
            {status==="upcoming" && <span style={{ fontSize:10 }}>✏️</span>}
          </div>
          {status==="upcoming" && <div style={{ fontSize:10, color:teal }}>tap to change</div>}
        </div>
        <div style={{ fontSize:12, color:"#475569" }}>Time<div style={{ fontWeight:600, color:"#1e293b", fontSize:13 }}>{currentTime}</div></div>
        <div style={{ fontSize:12, color:"#475569" }}>Fee<div style={{ fontWeight:600, color:teal, fontSize:13 }}>{fee}</div></div>
      </div>

      {/* Inline calendar picker */}
      {showReschedule && (
        <div style={{ background:tealLight, border:`1px solid ${tealBorder}`, borderRadius:12, padding:14, marginBottom:12 }}>
          <div style={{ fontSize:13, fontWeight:700, color:"#1e293b", marginBottom:10 }}>📅 Pick a new date & time</div>
          <div style={{ marginBottom:10 }}>
            <div style={{ fontSize:12, color:"#64748b", marginBottom:4, fontWeight:500 }}>New date</div>
            <input type="date" value={tempDate} onChange={e => setTempDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              style={{ width:"100%", border:`1px solid ${tealBorder}`, borderRadius:8, padding:"9px 12px", fontSize:13, color:"#1e293b", background:"#fff", fontFamily:"inherit", boxSizing:"border-box" }} />
          </div>
          <div style={{ marginBottom:12 }}>
            <div style={{ fontSize:12, color:"#64748b", marginBottom:6, fontWeight:500 }}>New time</div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:6 }}>
              {timeSlots.filter(s=>!s.taken).map(s => (
                <div key={s.time} onClick={() => setTempTime(s.time)} style={{
                  border:`1px solid ${tempTime===s.time ? teal : "#e2e8f0"}`,
                  borderRadius:8, padding:"7px 4px", textAlign:"center", fontSize:12, fontWeight:500,
                  background: tempTime===s.time ? teal : "#fff",
                  color: tempTime===s.time ? "#fff" : "#475569", cursor:"pointer", transition:"all .2s"
                }}>{s.time}</div>
              ))}
            </div>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={() => setShowReschedule(false)} style={{ flex:1, borderRadius:8, padding:9, fontSize:12, fontWeight:600, cursor:"pointer", border:"1px solid #e2e8f0", background:"#f8fafc", color:"#475569" }}>Cancel</button>
            <button onClick={confirmReschedule} disabled={!tempDate} style={{ flex:2, borderRadius:8, padding:9, fontSize:12, fontWeight:700, cursor: tempDate ? "pointer" : "not-allowed", border:"none", background: tempDate ? teal : "#94a3b8", color:"#fff" }}>✓ Confirm New Time</button>
          </div>
        </div>
      )}

      <div style={{ display:"flex", gap:8 }}>
        {actions.map(a => (
          <button key={a} onClick={a==="Reschedule" ? ()=>setShowReschedule(v=>!v) : undefined} style={{
            flex:1, borderRadius:8, padding:8, fontSize:12, fontWeight:600, cursor:"pointer",
            border: a==="Get Directions"||a==="Book Follow-up" ? "none" : "1px solid #e2e8f0",
            background: a==="Get Directions"||a==="Book Follow-up" ? teal : "#f8fafc",
            color: a==="Get Directions"||a==="Book Follow-up" ? "#fff" : "#475569"
          }}>{a}</button>
        ))}
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ background:"#fff", marginTop:8, padding:"14px 16px" }}>
      <div style={{ fontSize:13, fontWeight:700, color:"#1e293b", marginBottom:10, textTransform:"uppercase", letterSpacing:".05em" }}>{title}</div>
      {children}
    </div>
  );
}

/* ─── PROFILE SCREEN (stub) ─── */
function ProfileScreen({ onNav, navActive }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      <StatusBar />
      <div style={{ background:teal, padding:"8px 16px 20px", color:"#fff" }}>
        <div style={{ fontSize:18, fontWeight:700 }}>My Profile</div>
      </div>
      <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:12, padding:24 }}>
        <div style={{ width:72, height:72, borderRadius:"50%", background:tealLight, border:`2px solid ${tealBorder}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:32 }}>👤</div>
        <div style={{ fontSize:18, fontWeight:700, color:"#1e293b" }}>Priya Sharma</div>
        <div style={{ fontSize:13, color:"#64748b" }}>priya.sharma@student.aic.ac.nz</div>
        <div style={{ background:tealLight, border:`1px solid ${tealBorder}`, borderRadius:12, padding:14, width:"100%", marginTop:8 }}>
          <div style={{ fontSize:13, fontWeight:700, color:teal, marginBottom:4 }}>✓ PHO Enrolled</div>
          <div style={{ fontSize:12, color:"#475569" }}>City Health Medical Centre</div>
        </div>
        {[["NHI Number","ZAB1234"],["Date of birth","15 Mar 2003"],["Phone","+64 21 123 4567"]].map(([l,v])=>(
          <div key={l} style={{ width:"100%", background:"#fff", border:"1px solid #e2e8f0", borderRadius:12, padding:"12px 16px", display:"flex", justifyContent:"space-between" }}>
            <span style={{ fontSize:13, color:"#64748b" }}>{l}</span>
            <span style={{ fontSize:13, fontWeight:600, color:"#1e293b" }}>{v}</span>
          </div>
        ))}
      </div>
      <BottomNav active={navActive} onNav={onNav} />
    </div>
  );
}

/* ─── ROOT APP ─────────────────────────────────────── */
export default function App() {
  const [screen, setScreen] = useState("home");
  const [selectedClinic, setSelectedClinic] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [confirmedAppt, setConfirmedAppt] = useState(null);
  const [navActive, setNavActive] = useState("home");
  const [langFilter, setLangFilter] = useState("All");

  function handleNav(key) {
    setNavActive(key);
    if (key === "home") setScreen("home");
    else if (key === "search") setScreen("home");
    else if (key === "appointments") setScreen("appointments");
    else if (key === "profile") setScreen("profile");
  }

  function renderScreen() {
    switch(screen) {
      case "home": return (
        <Screen1
          onSelectClinic={c => { setSelectedClinic(c); setScreen("clinic"); }}
          onNav={handleNav}
          navActive={navActive}
          activeFilter={langFilter}
          setActiveFilter={setLangFilter}
        />
      );
      case "clinic": return (
        <Screen2
          clinic={selectedClinic}
          onBack={() => setScreen("home")}
          onBook={() => setScreen("appttype")}
          onFilterByLang={lang => { setLangFilter(lang); setScreen("home"); }}
        />
      );
      case "appttype": return (
        <Screen3
          clinic={selectedClinic}
          onBack={() => setScreen("clinic")}
          onNext={t => { setSelectedType(t); setScreen("confirm"); }}
        />
      );
      case "confirm": return (
        <Screen4
          clinic={selectedClinic}
          apptType={selectedType}
          onBack={() => setScreen("appttype")}
          onConfirm={(slot, prefDate) => {
            const d = new Date(prefDate + "T00:00:00");
            const dateLabel = d.toLocaleDateString("en-NZ", { weekday:"short", day:"numeric", month:"short", year:"numeric" });
            setConfirmedAppt({ clinic: selectedClinic.name, type: selectedType.name, date: dateLabel, time: slot, fee:`$${selectedType.fee.toFixed(2)}`, status:"upcoming" });
            setScreen("success");
          }}
        />
      );
      case "success": return (
        <SuccessScreen
          clinic={selectedClinic}
          apptType={selectedType}
          slot={confirmedAppt?.time}
          date={confirmedAppt?.date}
          onDone={() => { setNavActive("appointments"); setScreen("appointments"); }}
          onHome={() => { setNavActive("home"); setScreen("home"); }}
        />
      );
      case "appointments": return (
        <Screen5
          upcomingAppt={confirmedAppt}
          onBook={() => { setNavActive("home"); setScreen("home"); }}
          onNav={handleNav}
          navActive={navActive}
        />
      );
      case "profile": return <ProfileScreen onNav={handleNav} navActive={navActive} />;
      default: return null;
    }
  }

  return (
    <div style={{ minHeight:"100vh", background:"#e2e8f0", display:"flex", alignItems:"center", justifyContent:"center", padding:20, fontFamily:"system-ui, -apple-system, sans-serif" }}>
      <style>{`
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { display: none; }
        @keyframes pop { 0%{transform:scale(0)} 80%{transform:scale(1.15)} 100%{transform:scale(1)} }
        button { font-family: inherit; }
        input { font-family: inherit; }
      `}</style>
      <div style={{
        width:375, height:780, background:"#f8fafc", borderRadius:40,
        border:"8px solid #1e293b", overflow:"hidden",
        display:"flex", flexDirection:"column",
        boxShadow:"0 30px 80px rgba(0,0,0,.25), 0 0 0 1px rgba(0,0,0,.1)"
      }}>
        {renderScreen()}
      </div>
    </div>
  );
}