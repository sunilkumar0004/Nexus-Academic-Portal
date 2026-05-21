"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const API = "http://localhost:8000/api";

const FALLBACK = {
  profile: { name:"Sunil Kumar", reg_no:"RA2211003010042", dept:"CSE", year:"3rd Year", semester:"6th Semester", section:"A", cgpa:8.7, attendance:88, credits_earned:112, credits_total:140, employability_score:82 },
  subjects: [
    {code:"CS3001",name:"Machine Learning",credits:4,grade:"O",marks:95,status:"Completed"},
    {code:"CS3002",name:"Computer Networks",credits:4,grade:"A+",marks:89,status:"Completed"},
    {code:"CS3003",name:"Operating Systems",credits:3,grade:"A",marks:84,status:"Completed"},
    {code:"CS3004",name:"Database Systems",credits:3,grade:"A+",marks:91,status:"Completed"},
    {code:"CS3005",name:"Software Engineering",credits:3,grade:"O",marks:93,status:"Completed"},
    {code:"CS3006",name:"Cloud Computing",credits:3,grade:"-",marks:72,status:"In Progress"},
  ],
  skills: [
    {name:"Python",level:88},{name:"React/Next.js",level:75},{name:"Machine Learning",level:70},
    {name:"SQL/NoSQL",level:80},{name:"Java",level:65},{name:"Docker/Cloud",level:58},
  ],
  career: { score:82, companies:[
    {name:"Google",role:"SWE Intern",match:91,emoji:"🏢"},
    {name:"Microsoft",role:"Cloud Engineer",match:87,emoji:"💼"},
    {name:"Amazon",role:"SDE-I",match:83,emoji:"📦"},
    {name:"OpenAI",role:"ML Engineer",match:78,emoji:"🤖"},
  ]},
  cgpa: [
    {semester:"S1",cgpa:7.2},{semester:"S2",cgpa:7.8},{semester:"S3",cgpa:8.1},
    {semester:"S4",cgpa:8.4},{semester:"S5",cgpa:8.6},{semester:"S6",cgpa:8.7},
  ],
  notifications: [
    {id:1,title:"End Semester Exam",body:"CS3006 exam scheduled May 22nd.",time:"2h ago",read:false},
    {id:2,title:"Grade Released",body:"CS3001 ML grade updated to O (95).",time:"1d ago",read:false},
    {id:3,title:"Attendance Warning",body:"Cloud Computing below 80%.",time:"2d ago",read:false},
    {id:4,title:"Hackathon Open",body:"SRM HackFest 2026 registrations open.",time:"3d ago",read:true},
    {id:5,title:"Fee Reminder",body:"Semester fee due by May 30th.",time:"4d ago",read:true},
  ],
};

export default function Dashboard() {
  const router = useRouter();
  const [nav, setNav] = useState("dashboard");
  const [profile, setProfile] = useState<any>(null);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [career, setCareer] = useState<any>(null);
  const [cgpaH, setCgpaH] = useState<any[]>([]);
  const [notifs, setNotifs] = useState<any[]>([]);
  const [ready, setReady] = useState(false);

  // Add:
  const [selectedSem, setSelectedSem] = useState(6);
  const [editingRow, setEditingRow] = useState<number | null>(null);
  const [allSubjects, setAllSubjects] = useState<Record<number, any[]>>({
    1: [ {code:"CS1001",name:"Programming in C",credits:4,grade:"A+",marks:88,status:"Completed"}, {code:"MA1001",name:"Calculus",credits:4,grade:"O",marks:92,status:"Completed"} ],
    2: [ {code:"CS1002",name:"Data Structures",credits:4,grade:"O",marks:95,status:"Completed"}, {code:"PH1001",name:"Physics",credits:3,grade:"A",marks:81,status:"Completed"} ],
    3: [ {code:"CS2001",name:"Algorithms",credits:4,grade:"A+",marks:89,status:"Completed"}, {code:"CS2002",name:"Computer Organization",credits:3,grade:"A",marks:83,status:"Completed"} ],
    4: [ {code:"CS2003",name:"Theory of Computation",credits:3,grade:"A+",marks:87,status:"Completed"}, {code:"CS2004",name:"Microprocessors",credits:3,grade:"B+",marks:76,status:"Completed"} ],
    5: [ {code:"CS3007",name:"Compiler Design",credits:4,grade:"A+",marks:88,status:"Completed"}, {code:"CS3008",name:"Artificial Intelligence",credits:3,grade:"O",marks:91,status:"Completed"} ],
    6: FALLBACK.subjects,
    7: [ {code:"CS4001",name:"Cryptography",credits:3,grade:"-",marks:0,status:"In Progress"}, {code:"CS4002",name:"Data Science",credits:3,grade:"-",marks:0,status:"In Progress"} ],
    8: [ {code:"CS4003",name:"Project Work",credits:6,grade:"-",marks:0,status:"Pending"} ]
  });

  const handleSubjectChange = (sem: number, idx: number, field: string, value: any) => {
    setAllSubjects(prev => {
      const semSubjs = [...(prev[sem] || [])];
      if(idx > -1 && idx < semSubjs.length) {
        semSubjs[idx] = { ...semSubjs[idx], [field]: value };
        if (field === 'marks') {
          const m = parseInt(value) || 0;
          semSubjs[idx].grade = m >= 90 ? "O" : m >= 80 ? "A+" : m >= 70 ? "A" : m >= 60 ? "B+" : m >= 50 ? "B" : "F";
          semSubjs[idx].status = m > 0 ? "Completed" : "In Progress";
        }
      }
      return { ...prev, [sem]: semSubjs };
    });
  };

  const handleAddSubject = (sem: number) => {
    setAllSubjects(prev => {
      const semSubjs = [...(prev[sem] || [])];
      if (semSubjs.length >= 10) return prev;
      
      const newCode = `SUB${sem}${semSubjs.length + 1}${Math.floor(Math.random()*100)}`;
      const newSubject = { code: newCode, name: "New Subject", credits: 3, grade: "-", marks: 0, status: "In Progress" };
      
      setEditingRow(semSubjs.length);
      return { ...prev, [sem]: [...semSubjs, newSubject] };
    });
  };

  const handleDeleteSubject = (sem: number, idx: number) => {
    setAllSubjects(prev => {
      const semSubjs = [...(prev[sem] || [])];
      semSubjs.splice(idx, 1);
      return { ...prev, [sem]: semSubjs };
    });
    if (editingRow === idx) setEditingRow(null);
    else if (editingRow !== null && editingRow > idx) setEditingRow(editingRow - 1);
  };

  // Calculator State
  const [calcInputs, setCalcInputs] = useState({ cgpas: [7.2, 7.8, 8.1, 8.4, 8.6, 8.7, 0, 0], attendance: 88, internships: 1, extracurriculars: 2, technicalSkills: 80, targetSem: 6 });
  const [calcResult, setCalcResult] = useState<any>(null);
  const [calcLoading, setCalcLoading] = useState(false);

  // Chat State
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<{role:string, text:string}[]>([
    { role: 'ai', text: "Hello! I'm Nexus AI. I have analyzed your profile. How can I help you today?" }
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  // CV State
  const [cvData, setCvData] = useState<any>(null);
  const [cvUploading, setCvUploading] = useState(false);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;
    const msg = chatInput;
    setChatInput("");
    setChatMessages(prev => [...prev, {role:'user', text: msg}]);
    setChatLoading(true);
    try {
      const res = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: msg,
          context: {
            name: profile?.name,
            cgpa: parseFloat((calcInputs.cgpas.slice(0, calcInputs.targetSem).reduce((a, b) => a + b, 0) / calcInputs.targetSem).toFixed(2)),
            attendance: calcInputs.attendance,
            skills: skills
          }
        })
      });
      const data = await res.json();
      if (data.success) {
        setChatMessages(prev => [...prev, {role:'ai', text: data.reply}]);
      } else {
        setChatMessages(prev => [...prev, {role:'ai', text: "Sorry, I encountered an error."}]);
      }
    } catch (err) {
      setChatMessages(prev => [...prev, {role:'ai', text: "Sorry, I encountered a network error."}]);
    }
    setChatLoading(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setCvUploading(true);
    setChatMessages(prev => [...prev, {role:'user', text: `Uploaded CV: **${file.name}**`}]);
    
    try {
      const formData = new FormData();
      formData.append('cv', file);
      const res = await fetch(`${API}/upload-cv`, {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        setCvData(data);
        setChatMessages(prev => [...prev, {role:'ai', text: `I have successfully analyzed your CV! 📄\n\nYour estimated **ATS Score is ${data.ats_score}%**.\nBased on your profile, you are highly eligible for roles at **${data.eligibility.map((e:any)=>e.name).join(', ')}**.\n\n**Feedback:** ${data.feedback}` }]);
      } else if (data.is_resume === false) {
        setChatMessages(prev => [...prev, {role:'ai', text: data.error || "The uploaded document does not appear to be a CV. Please upload your actual resume."}]);
      } else {
        setChatMessages(prev => [...prev, {role:'ai', text: data.error || "Sorry, I encountered an error analyzing your CV."}]);
      }
    } catch (err) {
      setChatMessages(prev => [...prev, {role:'ai', text: "Sorry, I encountered a network error while uploading."}]);
    }
    setCvUploading(false);
  };

  const runPrediction = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setCalcLoading(true);
    try {
      const res = await fetch(`${API}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({...calcInputs, cgpa: parseFloat((calcInputs.cgpas.slice(0, calcInputs.targetSem).reduce((a, b) => a + b, 0) / calcInputs.targetSem).toFixed(2))})
      });
      const data = await res.json();
      if (data.success) {
        setCalcResult(data);
      }
    } catch (err) {
      console.error(err);
    }
    setCalcLoading(false);
  };

  useEffect(() => {
    Promise.all([
      fetch(`${API}/student/profile`).then(r => r.json()),
      fetch(`${API}/student/subjects`).then(r => r.json()),
      fetch(`${API}/student/skills`).then(r => r.json()),
      fetch(`${API}/student/career`).then(r => r.json()),
      fetch(`${API}/student/cgpa-history`).then(r => r.json()),
      fetch(`${API}/student/notifications`).then(r => r.json()),
    ]).then(([p, s, sk, c, ch, n]) => {
      let profileData = p.success ? p.data : FALLBACK.profile;
      try {
        const storedStudentStr = localStorage.getItem("nexus_student");
        if (storedStudentStr) {
          const storedStudent = JSON.parse(storedStudentStr);
          if (storedStudent && storedStudent.name) {
            profileData = { ...profileData, name: storedStudent.name, reg_no: storedStudent.reg_no };
          }
        }
      } catch (e) {}

      setProfile(profileData);
      const currentSubjs = s.success ? s.data : FALLBACK.subjects;
      setSubjects(currentSubjs);
      setAllSubjects(prev => ({ ...prev, 6: currentSubjs }));
      setSkills(sk.success ? sk.data : FALLBACK.skills);
      setCareer(c.success ? c : FALLBACK.career);
      setCgpaH(ch.success ? ch.data : FALLBACK.cgpa);
      setNotifs(n.success ? n.data : FALLBACK.notifications);
    }).catch(() => {
      let profileData = FALLBACK.profile;
      try {
        const storedStudentStr = localStorage.getItem("nexus_student");
        if (storedStudentStr) {
          const storedStudent = JSON.parse(storedStudentStr);
          if (storedStudent && storedStudent.name) {
            profileData = { ...profileData, name: storedStudent.name, reg_no: storedStudent.reg_no };
          }
        }
      } catch (e) {}
      
      setProfile(profileData); setSubjects(FALLBACK.subjects);
      setAllSubjects(prev => ({ ...prev, 6: FALLBACK.subjects }));
      setSkills(FALLBACK.skills); setCareer(FALLBACK.career);
      setCgpaH(FALLBACK.cgpa); setNotifs(FALLBACK.notifications);
    }).finally(() => setReady(true));
  }, []);

  const gc = (g: string) => g === "O" ? "#22d3ee" : g === "A+" ? "#4ade80" : g === "A" ? "#a78bfa" : "#fbbf24";
  const gb = (g: string) => g === "O" ? "rgba(34,211,238,0.12)" : g === "A+" ? "rgba(74,222,128,0.12)" : "rgba(139,92,246,0.12)";
  const gb2 = (g: string) => g === "O" ? "rgba(34,211,238,0.3)" : g === "A+" ? "rgba(74,222,128,0.3)" : "rgba(139,92,246,0.3)";
  const maxCgpa = Math.max(...calcInputs.cgpas.slice(0, calcInputs.targetSem), 1);

  if (!ready) return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"linear-gradient(135deg, #000000 0%, #2e1065 50%, #000000 100%)", flexDirection:"column", gap:16 }}>
      <div style={{ width:48, height:48, border:"3px solid rgba(255,255,255,0.2)", borderTopColor:"#fff", borderRadius:"50%", animation:"spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <p style={{ color:"white", fontFamily:"monospace", letterSpacing:4, fontSize:12 }}>LOADING NEXUS...</p>
    </div>
  );

  const navItems = [
    { id:"dashboard", label:"Dashboard", icon:"⬡" },
    { id:"assistant", label:"Nexus AI", icon:"🤖" },
    { id:"credential", label:"Credential Calc", icon:"🧮" },
    { id:"academics",  label:"Academics",  icon:"📊" },
    { id:"skills",     label:"Skills",     icon:"🧠" },
    { id:"attendance", label:"Attendance", icon:"📅" },
    { id:"achievements",label:"Achievements",icon:"🏆" },
    { id:"notifications",label:"Notifications",icon:"🔔" },
  ];

  const currentCgpa = parseFloat((calcInputs.cgpas.slice(0, calcInputs.targetSem).reduce((a, b) => a + b, 0) / calcInputs.targetSem).toFixed(2));
  const kpi = [
    { label:"CGPA", value: currentCgpa.toFixed(2), sub:"out of 10.0", color: currentCgpa >= 8.5 ? "#22d3ee" : currentCgpa >= 7.5 ? "#4ade80" : "#fbbf24", icon:"🎓" },
    { label:"Attendance", value: calcInputs.attendance + "%", sub:"this semester", color: calcInputs.attendance >= 75 ? "#4ade80" : "#ef4444", icon:"📅" },
    { label:"Credits", value: `${Math.floor((currentCgpa / 10) * (profile?.credits_total || 140))}/${profile?.credits_total || 140}`, sub:"earned", color:"#a78bfa", icon:"✦" },
    { label:"Employability", value: (calcResult?.score || profile?.employability_score) + "%", sub:"AI potential", color: (calcResult?.score || profile?.employability_score) >= 80 ? "#22d3ee" : (calcResult?.score || profile?.employability_score) >= 60 ? "#fbbf24" : "#ef4444", icon:"🚀" },
  ];

  const S: any = {
    wrap:  { display:"flex", height:"100vh", background:"linear-gradient(135deg, #000000 0%, #2e1065 50%, #000000 100%)", position:"relative" as any, overflow:"hidden" },
    aside: { width:260, flexShrink:0, background:"rgba(255,255,255,0.03)", backdropFilter:"blur(20px)", borderRight:"1px solid rgba(255,255,255,0.1)", display:"flex", flexDirection:"column" as any, padding:"32px 14px", position:"sticky" as any, top:0, height:"100vh", zIndex:20 },
    logo:  { display:"flex", alignItems:"center", gap:12, padding:"0 8px", marginBottom:44 },
    logoBox: { width:38, height:38, borderRadius:10, background:"linear-gradient(135deg,#ef476f,#118ab2)", display:"flex", alignItems:"center", justifyContent:"center" },
    main:  { flex:1, overflowY:"auto" as any, padding:"44px 52px", position:"relative" as any, zIndex:10 },
    card:  { background:"rgba(255,255,255,0.05)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:24, boxShadow:"0 8px 32px rgba(0,0,0,0.2)" },
  };

  const renderSubjectTable = () => (
    <div style={{ ...S.card, padding:"36px", marginBottom:28 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:32 }}>
        <div>
          <div style={{ fontFamily:"Orbitron,sans-serif", fontSize:14, fontWeight:700, color:"white", marginBottom:5 }}>Semester Subjects</div>
          <div style={{ fontSize:12, color:"#64748b" }}>Academic Performance</div>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          { (allSubjects[selectedSem] || []).length < 10 && (
            <button onClick={() => handleAddSubject(selectedSem)} style={{ padding: "8px 16px", borderRadius: 8, background: "rgba(34,211,238,0.1)", border: "1px solid rgba(34,211,238,0.3)", color: "#22d3ee", fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }} onMouseOver={e=>e.currentTarget.style.background="rgba(34,211,238,0.2)"} onMouseOut={e=>e.currentTarget.style.background="rgba(34,211,238,0.1)"}>+ Add Subject</button>
          )}
          <select value={selectedSem} onChange={e => { setSelectedSem(parseInt(e.target.value)); setEditingRow(null); }} style={{ background: "rgba(15,23,42,0.8)", border: "1px solid rgba(139,92,246,0.5)", color: "#a78bfa", borderRadius: 8, padding: "8px 16px", outline: "none", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
            {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
          </select>
        </div>
      </div>
      <table style={{ width:"100%", borderCollapse:"collapse" }}>
        <thead>
          <tr>
            {["Code","Subject Name","Credits","Marks","Grade","Status","Action"].map(h => (
              <th key={h} style={{ textAlign: h==="Action"?"right":"left", padding:"14px 18px", fontSize:11, color:"rgba(34,211,238,0.65)", letterSpacing:2, textTransform:"uppercase", fontFamily:"Orbitron,sans-serif", borderBottom:"1px solid rgba(34,211,238,0.1)", fontWeight:600, background:"rgba(34,211,238,0.03)" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(allSubjects[selectedSem] || []).map((s: any, idx: number) => {
            const isEditing = editingRow === idx;
            return (
              <tr key={idx} style={{ borderBottom:"1px solid rgba(30,41,59,0.5)" }}>
                <td style={{ padding:"16px 18px", fontSize:12, color:"rgba(34,211,238,0.7)", fontFamily:"monospace", fontWeight:600 }}>
                  {isEditing ? <input value={s.code} onChange={e => handleSubjectChange(selectedSem, idx, 'code', e.target.value)} style={{ background:"rgba(2,6,23,0.8)", border:"1px solid #22d3ee", color:"white", padding:"6px 10px", borderRadius:6, width:"100px", outline:"none" }} /> : s.code}
                </td>
                <td style={{ padding:"16px 18px", fontSize:14, color:"#e2e8f0", fontWeight:500 }}>
                  {isEditing ? <input value={s.name} onChange={e => handleSubjectChange(selectedSem, idx, 'name', e.target.value)} style={{ background:"rgba(2,6,23,0.8)", border:"1px solid #22d3ee", color:"white", padding:"6px 10px", borderRadius:6, width:"100%", outline:"none" }} /> : s.name}
                </td>
                <td style={{ padding:"16px 18px", fontSize:14, color:"#94a3b8" }}>
                  {isEditing ? <input type="number" value={s.credits} onChange={e => handleSubjectChange(selectedSem, idx, 'credits', parseInt(e.target.value)||0)} style={{ background:"rgba(2,6,23,0.8)", border:"1px solid #22d3ee", color:"white", padding:"6px 10px", borderRadius:6, width:60, outline:"none" }} /> : s.credits}
                </td>
                <td style={{ padding:"16px 18px" }}>
                  {isEditing ? <input type="number" value={s.marks} onChange={e => handleSubjectChange(selectedSem, idx, 'marks', parseInt(e.target.value)||0)} style={{ background:"rgba(2,6,23,0.8)", border:"1px solid #22d3ee", color:"white", padding:"6px 10px", borderRadius:6, width:70, outline:"none" }} /> : <span style={{ fontSize:16, fontWeight:700, color:s.marks>=90?"#22d3ee":s.marks>=80?"#4ade80":"#fbbf24" }}>{s.marks}</span>}
                </td>
                <td style={{ padding:"16px 18px" }}>
                  <span style={{ display:"inline-flex", alignItems:"center", padding:"5px 14px", borderRadius:100, fontSize:12, fontWeight:700, background:gb(s.grade), color:gc(s.grade), border:`1px solid ${gb2(s.grade)}` }}>{s.grade}</span>
                </td>
                <td style={{ padding:"16px 18px" }}>
                  <span style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"5px 14px", borderRadius:100, fontSize:12, fontWeight:600, background:s.status==="Completed"?"rgba(74,222,128,0.1)":"rgba(251,191,36,0.1)", color:s.status==="Completed"?"#4ade80":"#fbbf24", border:`1px solid ${s.status==="Completed"?"rgba(74,222,128,0.3)":"rgba(251,191,36,0.3)"}` }}>
                    {s.status === "Completed" ? "✓ Completed" : "⏳ In Progress"}
                  </span>
                </td>
                <td style={{ padding:"16px 18px", textAlign:"right", whiteSpace:"nowrap" }}>
                  {isEditing ? (
                    <>
                      <button onClick={() => setEditingRow(null)} style={{ background:"#4ade80", color:"#0f172a", border:"none", padding:"6px 14px", borderRadius:6, cursor:"pointer", fontWeight:700, fontSize:12, transition:"all 0.2s", marginRight:8 }}>Save</button>
                      <button onClick={() => handleDeleteSubject(selectedSem, idx)} style={{ background:"rgba(248,113,113,0.1)", color:"#f87171", border:"1px solid rgba(248,113,113,0.3)", padding:"6px 10px", borderRadius:6, cursor:"pointer", fontWeight:600, fontSize:12, transition:"all 0.2s" }} onMouseOver={e=>e.currentTarget.style.background="rgba(248,113,113,0.2)"} onMouseOut={e=>e.currentTarget.style.background="rgba(248,113,113,0.1)"}>✕</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => setEditingRow(idx)} style={{ background:"rgba(34,211,238,0.1)", color:"#22d3ee", border:"1px solid rgba(34,211,238,0.3)", padding:"6px 14px", borderRadius:6, cursor:"pointer", fontWeight:600, fontSize:12, transition:"all 0.2s", marginRight:8 }} onMouseOver={e=>e.currentTarget.style.background="rgba(34,211,238,0.2)"} onMouseOut={e=>e.currentTarget.style.background="rgba(34,211,238,0.1)"}>Edit</button>
                      <button onClick={() => handleDeleteSubject(selectedSem, idx)} style={{ background:"rgba(248,113,113,0.1)", color:"#f87171", border:"1px solid rgba(248,113,113,0.3)", padding:"6px 10px", borderRadius:6, cursor:"pointer", fontWeight:600, fontSize:12, transition:"all 0.2s" }} onMouseOver={e=>e.currentTarget.style.background="rgba(248,113,113,0.2)"} onMouseOut={e=>e.currentTarget.style.background="rgba(248,113,113,0.1)"}>✕</button>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  return (
    <div style={S.wrap}>


      {/* SIDEBAR */}
      <aside style={S.aside}>
        <div style={{ display:"flex", alignItems:"center", padding:"0 8px", marginBottom:44 }}>
          <div style={{ position:"relative", width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center", marginRight:14 }}>
            <div style={{ position:"absolute", inset:0, background:"linear-gradient(135deg, #22d3ee, #8b5cf6)", borderRadius:12, opacity:0.8, filter:"blur(8px)" }} />
            <div style={{ position:"relative", width:"100%", height:"100%", background:"linear-gradient(135deg, #0f172a, #1e293b)", borderRadius:12, border:"1px solid rgba(34,211,238,0.6)", display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden" }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 4L20 20M4 20L20 4" stroke="url(#paint0_linear)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="12" r="5" fill="#0f172a" stroke="#22d3ee" strokeWidth="2.5"/>
                <defs>
                  <linearGradient id="paint0_linear" x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#22d3ee"/>
                    <stop offset="1" stopColor="#8b5cf6"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
          <div>
            <div style={{ fontFamily:"Orbitron,sans-serif", fontWeight:900, color:"white", fontSize:20, letterSpacing:3, display:"flex", alignItems:"center" }}>
              NE<span style={{ color:"#22d3ee", fontSize:28, margin:"0 1px", textShadow:"0 0 14px rgba(34,211,238,0.8)" }}>X</span>US
            </div>
            <div style={{ fontSize:10, color:"#a78bfa", letterSpacing:4, textTransform:"uppercase", fontWeight:700, marginTop:2 }}>Academic AI</div>
          </div>
        </div>

        <nav style={{ flex:1, display:"flex", flexDirection:"column", gap:4 }}>
          {navItems.map(item => (
            <div key={item.id} onClick={() => setNav(item.id)} onMouseEnter={() => setNav(item.id)} style={{
              display:"flex", alignItems:"center", gap:12, padding:"14px 16px",
              borderRadius:12, cursor:"pointer", fontSize:14, fontWeight:500,
              transition:"all 0.2s",
              color: nav === item.id ? "#22d3ee" : "rgba(148,163,184,0.8)",
              background: nav === item.id ? "rgba(34,211,238,0.1)" : "transparent",
              boxShadow: nav === item.id ? "inset 3px 0 0 #22d3ee" : "none",
            }}>
              <span style={{ fontSize:16 }}>{item.icon}</span>
              <span>{item.label}</span>
              {item.id === "notifications" && notifs.filter((n:any) => !n.read).length > 0 && (
                <span style={{ marginLeft:"auto", background:"#ef4444", color:"white", fontSize:10, borderRadius:"50%", width:20, height:20, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700 }}>
                  {notifs.filter((n:any) => !n.read).length}
                </span>
              )}
            </div>
          ))}
        </nav>

        {/* User card in sidebar */}
        <div style={{ marginTop:16, display:"flex", flexDirection:"column", gap:10 }}>
          <div style={{ padding:"16px", borderRadius:14, background:"rgba(34,211,238,0.05)", border:"1px solid rgba(34,211,238,0.12)" }}>
            <div style={{ fontSize:11, color:"#22d3ee", letterSpacing:2, textTransform:"uppercase", marginBottom:8, fontWeight:600 }}>Active Session</div>
            <div style={{ fontSize:13, color:"white", fontWeight:600 }}>{profile?.name}</div>
            <div style={{ fontSize:11, color:"#64748b", marginTop:3 }}>{profile?.reg_no}</div>
          </div>
          <button onClick={() => router.push("/")} style={{ display:"flex", alignItems:"center", gap:10, padding:"13px 16px", borderRadius:12, border:"none", background:"rgba(248,113,113,0.08)", color:"#f87171", cursor:"pointer", fontSize:14, fontWeight:500, width:"100%" }}>
            <svg style={{ width:18, height:18 }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
            </svg>
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main style={S.main}>

        {nav === "assistant" ? (
          <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
            <div style={{ marginBottom:30, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <h1 style={{ fontFamily:"Orbitron,sans-serif", fontSize:30, fontWeight:900, color:"white", marginBottom:8 }}>Nexus AI Assistant</h1>
                <p style={{ fontSize:14, color:"#64748b" }}>Ask me anything about your CGPA, attendance, skills, or career prospects.</p>
              </div>
              <button onClick={() => setChatMessages([{ role: 'ai', text: "Hello! I'm Nexus AI. I have analyzed your profile. How can I help you today?" }])} style={{ padding: "8px 16px", background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.3)", borderRadius: 8, color: "#f87171", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, transition: "background 0.2s" }} onMouseOver={(e) => e.currentTarget.style.background = "rgba(248,113,113,0.2)"} onMouseOut={(e) => e.currentTarget.style.background = "rgba(248,113,113,0.1)"}>
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                Clear Chat
              </button>
            </div>
            
            <div style={{ ...S.card, flex:1, display:"flex", flexDirection:"column", overflow:"hidden", minHeight:400 }}>
              <div style={{ flex:1, padding:"30px", overflowY:"auto", display:"flex", flexDirection:"column", gap:20 }}>
                {chatMessages.map((msg, i) => (
                  <div key={i} style={{ display:"flex", justifyContent: msg.role==="user" ? "flex-end" : "flex-start" }}>
                    <div style={{ display:"flex", alignItems:"flex-end", gap:10, maxWidth:"70%" }}>
                      {msg.role === "ai" && <div style={{ width:32, height:32, borderRadius:10, background:"linear-gradient(135deg,#22d3ee,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>🤖</div>}
                      <div style={{ padding:"14px 20px", borderRadius: msg.role==="user" ? "20px 20px 4px 20px" : "20px 20px 20px 4px", background: msg.role==="user" ? "linear-gradient(135deg,rgba(34,211,238,0.2),rgba(59,130,246,0.2))" : "rgba(30,41,59,0.7)", border: msg.role==="user" ? "1px solid rgba(34,211,238,0.3)" : "1px solid rgba(51,65,85,0.5)", color: msg.role==="user" ? "#e0f2fe" : "#cbd5e1", fontSize:14, lineHeight:1.5 }}>
                        {msg.text.split('**').map((part, idx) => idx % 2 === 1 ? <strong key={idx} style={{color:"white"}}>{part}</strong> : part)}
                      </div>
                      {msg.role === "user" && <div style={{ width:32, height:32, borderRadius:10, background:"rgba(30,41,59,0.8)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, flexShrink:0, fontWeight:700, color:"#22d3ee" }}>{profile?.name?.charAt(0) || "U"}</div>}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div style={{ display:"flex", justifyContent:"flex-start" }}>
                    <div style={{ display:"flex", alignItems:"flex-end", gap:10, maxWidth:"70%" }}>
                      <div style={{ width:32, height:32, borderRadius:10, background:"linear-gradient(135deg,#22d3ee,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>🤖</div>
                      <div style={{ padding:"14px 20px", borderRadius:"20px 20px 20px 4px", background:"rgba(30,41,59,0.7)", border:"1px solid rgba(51,65,85,0.5)", display:"flex", alignItems:"center", gap:6 }}>
                        <span style={{ display:"inline-block", width:6, height:6, background:"#22d3ee", borderRadius:"50%", animation:"pulse 1s infinite alternate" }} />
                        <span style={{ display:"inline-block", width:6, height:6, background:"#22d3ee", borderRadius:"50%", animation:"pulse 1s infinite alternate 0.2s" }} />
                        <span style={{ display:"inline-block", width:6, height:6, background:"#22d3ee", borderRadius:"50%", animation:"pulse 1s infinite alternate 0.4s" }} />
                        <style>{`@keyframes pulse { 0% { opacity: 0.3; transform: scale(0.8); } 100% { opacity: 1; transform: scale(1.2); } }`}</style>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <form onSubmit={sendMessage} style={{ padding:"20px", background:"rgba(15,23,42,0.8)", borderTop:"1px solid rgba(51,65,85,0.5)", display:"flex", gap:12 }}>
                <label style={{ cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", width: 54, height: 54, background: "rgba(2,6,23,0.6)", border: "1px solid rgba(51,65,85,0.6)", borderRadius: 12, color: "#22d3ee", transition: "all 0.2s" }} title="Upload CV">
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileUpload} style={{ display: "none" }} disabled={cvUploading} />
                  {cvUploading ? (
                    <div style={{ width:20, height:20, border:"2px solid rgba(34,211,238,0.2)", borderTopColor:"#22d3ee", borderRadius:"50%", animation:"spin 0.8s linear infinite" }} />
                  ) : (
                    <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                  )}
                </label>
                <input type="text" value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Ask about your academic potential or upload CV..." style={{ flex:1, padding:"16px 20px", background:"rgba(2,6,23,0.6)", border:"1px solid rgba(51,65,85,0.6)", borderRadius:12, color:"white", fontSize:15, outline:"none" }} />
                <button type="submit" disabled={chatLoading} style={{ padding:"0 24px", background:"linear-gradient(135deg,#22d3ee,#3b82f6)", border:"none", borderRadius:12, color:"white", fontWeight:700, cursor:"pointer", transition:"opacity 0.2s", opacity: chatLoading ? 0.6 : 1, display:"flex", alignItems:"center", gap:8 }}>
                  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" /></svg>
                  Send
                </button>
              </form>
            </div>
          </div>
        ) : nav === "credential" ? (
          <div>
            <div style={{ marginBottom:40 }}>
              <h1 style={{ fontFamily:"Orbitron,sans-serif", fontSize:30, fontWeight:900, color:"white", marginBottom:8 }}>Credential & Potential Calculator</h1>
              <p style={{ fontSize:14, color:"#64748b" }}>Calculate your dynamic employability score based on academics, activities, and drives.</p>
            </div>
            
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:30 }}>
              {/* Form */}
              <div style={{ ...S.card, padding:"32px" }}>
                <form onSubmit={runPrediction} style={{ display:"flex", flexDirection:"column", gap:20 }}>
                  <div>
                    <div style={{ display:"flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                      <label style={{ fontSize:12, color:"#22d3ee", fontWeight:700, letterSpacing:2, textTransform:"uppercase" }}>Semester CGPAs (Sem 1 to {calcInputs.targetSem})</label>
                      <select value={calcInputs.targetSem} onChange={e => setCalcInputs({...calcInputs, targetSem: parseInt(e.target.value)})} style={{ background: "rgba(15,23,42,0.8)", border: "1px solid rgba(51,65,85,0.5)", color: "white", borderRadius: 6, padding: "4px 8px", outline: "none", fontSize: 12 }}>
                        {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Up to Sem {s}</option>)}
                      </select>
                    </div>
                    <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:10 }}>
                      {calcInputs.cgpas.slice(0, calcInputs.targetSem).map((val, idx) => (
                        <input key={idx} type="number" step="0.1" placeholder={`Sem ${idx+1}`} value={val || ""} onChange={e => {
                          const newCgpas = [...calcInputs.cgpas];
                          newCgpas[idx] = parseFloat(e.target.value) || 0;
                          setCalcInputs({...calcInputs, cgpas: newCgpas});
                        }} style={{ width:"100%", padding:"10px", background:"rgba(15,23,42,0.6)", border:"1px solid rgba(51,65,85,0.5)", borderRadius:8, color:"white", fontSize:14, outline:"none", textAlign:"center" }} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={{ display:"block", fontSize:12, color:"#22d3ee", fontWeight:700, letterSpacing:2, textTransform:"uppercase", marginBottom:8 }}>Attendance %</label>
                    <input type="number" value={calcInputs.attendance} onChange={e => setCalcInputs({...calcInputs, attendance: parseFloat(e.target.value) || 0})} style={{ width:"100%", padding:"12px 16px", background:"rgba(15,23,42,0.6)", border:"1px solid rgba(51,65,85,0.5)", borderRadius:8, color:"white", fontSize:16, outline:"none" }} />
                  </div>
                  <div>
                    <label style={{ display:"block", fontSize:12, color:"#22d3ee", fontWeight:700, letterSpacing:2, textTransform:"uppercase", marginBottom:8 }}>Internships / Drives</label>
                    <input type="number" value={calcInputs.internships} onChange={e => setCalcInputs({...calcInputs, internships: parseFloat(e.target.value) || 0})} style={{ width:"100%", padding:"12px 16px", background:"rgba(15,23,42,0.6)", border:"1px solid rgba(51,65,85,0.5)", borderRadius:8, color:"white", fontSize:16, outline:"none" }} />
                  </div>
                  <div>
                    <label style={{ display:"block", fontSize:12, color:"#22d3ee", fontWeight:700, letterSpacing:2, textTransform:"uppercase", marginBottom:8 }}>Extracurriculars / Activities</label>
                    <input type="number" value={calcInputs.extracurriculars} onChange={e => setCalcInputs({...calcInputs, extracurriculars: parseFloat(e.target.value) || 0})} style={{ width:"100%", padding:"12px 16px", background:"rgba(15,23,42,0.6)", border:"1px solid rgba(51,65,85,0.5)", borderRadius:8, color:"white", fontSize:16, outline:"none" }} />
                  </div>
                  <div>
                    <label style={{ display:"block", fontSize:12, color:"#22d3ee", fontWeight:700, letterSpacing:2, textTransform:"uppercase", marginBottom:8 }}>Technical Skills Score (0 - 100)</label>
                    <input type="number" value={calcInputs.technicalSkills} onChange={e => setCalcInputs({...calcInputs, technicalSkills: parseFloat(e.target.value) || 0})} style={{ width:"100%", padding:"12px 16px", background:"rgba(15,23,42,0.6)", border:"1px solid rgba(51,65,85,0.5)", borderRadius:8, color:"white", fontSize:16, outline:"none" }} />
                  </div>
                  <button type="submit" disabled={calcLoading} style={{ marginTop:10, padding:"16px", background:"linear-gradient(135deg,#22d3ee,#3b82f6)", border:"none", borderRadius:8, color:"white", fontWeight:700, fontSize:16, cursor:"pointer", transition:"opacity 0.2s", opacity: calcLoading ? 0.7 : 1 }}>
                    {calcLoading ? "Analyzing..." : "Calculate Credential"}
                  </button>
                </form>
              </div>

              {/* Result */}
              <div style={{ ...S.card, padding:"32px", display:"flex", flexDirection:"column" }}>
                {calcResult ? (
                  <>
                    <div style={{ textAlign:"center", marginBottom:30 }}>
                      <div style={{ fontSize:14, color:"#64748b", textTransform:"uppercase", letterSpacing:2, fontWeight:700, marginBottom:10 }}>Calculated Potential Score</div>
                      <div style={{ fontFamily:"Orbitron,sans-serif", fontSize:64, fontWeight:900, color: calcResult.employment_potential_score >= 75 ? "#4ade80" : calcResult.employment_potential_score >= 50 ? "#fbbf24" : "#f87171", textShadow:`0 0 30px ${calcResult.employment_potential_score >= 75 ? "#4ade80" : calcResult.employment_potential_score >= 50 ? "#fbbf24" : "#f87171"}50`, lineHeight:1 }}>
                        {calcResult.employment_potential_score}
                      </div>
                      <div style={{ fontSize:14, color:"#94a3b8", marginTop:10 }}>out of 100</div>
                    </div>

                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, color:"white", fontWeight:700, marginBottom:16, borderBottom:"1px solid rgba(51,65,85,0.5)", paddingBottom:10 }}>Recommended Career Paths</div>
                      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                        {calcResult.recommended_companies.map((c: any, i: number) => (
                          <div key={i} style={{ display:"flex", alignItems:"center", gap:14, padding:"16px", borderRadius:12, background:"rgba(15,23,42,0.4)", border:"1px solid rgba(51,65,85,0.3)" }}>
                            <div style={{ fontSize:24 }}>{c.logo}</div>
                            <div>
                              <div style={{ fontSize:14, fontWeight:700, color:"white" }}>{c.name}</div>
                              <div style={{ fontSize:12, color:"#94a3b8", marginTop:2 }}>{c.role}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", color:"#64748b", textAlign:"center" }}>
                    <div style={{ fontSize:48, marginBottom:16 }}>🧮</div>
                    <p>Adjust your metrics and hit calculate to generate your AI-driven potential score.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : nav === "skills" ? (
          <div>
            <div style={{ marginBottom:40 }}>
              <h1 style={{ fontFamily:"Orbitron,sans-serif", fontSize:30, fontWeight:900, color:"white", marginBottom:8 }}>Technical Skills Matrix</h1>
              <p style={{ fontSize:14, color:"#64748b" }}>Deep dive into your technical proficiencies and AI-assessed skill levels.</p>
            </div>
            <div style={{ ...S.card, padding:"36px" }}>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(2, 1fr)", gap:40 }}>
                {(cvData?.skills?.length > 0 ? cvData.skills : skills).map((s: any) => (
                  <div key={s.name}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:12 }}>
                      <span style={{ fontSize:15, color:"#cbd5e1", fontWeight:600 }}>{s.name}</span>
                      <span style={{ fontSize:14, color:"#22d3ee", fontWeight:700 }}>{s.level}%</span>
                    </div>
                    <div style={{ background:"rgba(30,41,59,0.8)", borderRadius:100, height:12, overflow:"hidden" }}>
                      <div style={{ height:"100%", width:`${s.level}%`, background:"linear-gradient(90deg,#22d3ee,#8b5cf6)", borderRadius:100, transition:"width 1.5s ease" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : nav === "achievements" ? (
          <div>
            <div style={{ marginBottom:40 }}>
              <h1 style={{ fontFamily:"Orbitron,sans-serif", fontSize:30, fontWeight:900, color:"white", marginBottom:8 }}>Achievements & Certifications</h1>
              <p style={{ fontSize:14, color:"#64748b" }}>Your academic and extracurricular accomplishments.</p>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:24 }}>
              {(cvData?.achievements?.length > 0 ? cvData.achievements : [
                { title:"Hackathon Winner", date:"March 2026", desc:"1st place at Nexus Global Hackathon.", icon:"🏆", color:"#fbbf24" },
                { title:"AWS Certified", date:"Jan 2026", desc:"Solutions Architect Associate.", icon:"☁️", color:"#f97316" },
                { title:"Dean's List", date:"Fall 2025", desc:"Top 5% of the CSE department.", icon:"⭐", color:"#22d3ee" }
              ]).map((a: any, i: number) => {
                const colors = ["#fbbf24", "#f97316", "#22d3ee", "#4ade80", "#a78bfa"];
                const color = a.color || colors[i % colors.length];
                return (
                <div key={i} style={{ ...S.card, padding:"30px 26px" }}>
                  <div style={{ fontSize:32, marginBottom:16 }}>{a.icon || "🌟"}</div>
                  <div style={{ fontSize:16, fontWeight:700, color:"white", marginBottom:6 }}>{a.title}</div>
                  <div style={{ fontSize:12, color:color, fontWeight:600, marginBottom:12 }}>{a.date}</div>
                  <div style={{ fontSize:13, color:"#94a3b8" }}>{a.desc}</div>
                </div>
                );
              })}
            </div>
          </div>
        ) : nav === "academics" ? (
          <div>
            <div style={{ marginBottom:40 }}>
              <h1 style={{ fontFamily:"Orbitron,sans-serif", fontSize:30, fontWeight:900, color:"white", marginBottom:8 }}>Academic Profile</h1>
              <p style={{ fontSize:14, color:"#64748b" }}>Comprehensive view of your subjects, grades, and academic standing.</p>
            </div>
            {renderSubjectTable()}
          </div>
        ) : nav === "attendance" ? (
          <div>
            <div style={{ marginBottom:40 }}>
              <h1 style={{ fontFamily:"Orbitron,sans-serif", fontSize:30, fontWeight:900, color:"white", marginBottom:8 }}>Attendance Tracking</h1>
              <p style={{ fontSize:14, color:"#64748b" }}>Monitor your presence (Linked dynamically to your Credential Calculator).</p>
            </div>
            <div style={{ ...S.card, padding:"40px", textAlign:"center" }}>
              <div style={{ position:"relative", width:200, height:200, margin:"0 auto 30px" }}>
                <svg viewBox="0 0 36 36" style={{ width:"100%", height:"100%", transform:"rotate(-90deg)" }}>
                  <path strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="rgba(30,41,59,0.8)" strokeWidth="3" />
                  <path strokeDasharray={`${calcInputs.attendance || 0}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke={calcInputs.attendance >= 75 ? "#4ade80" : "#ef4444"} strokeWidth="3" strokeLinecap="round" style={{ transition:"stroke-dasharray 1.5s ease" }} />
                </svg>
                <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
                  <span style={{ fontSize:42, fontWeight:900, color:calcInputs.attendance >= 75 ? "#4ade80" : "#ef4444", fontFamily:"Orbitron,sans-serif", lineHeight:1 }}>{calcInputs.attendance}%</span>
                  <span style={{ fontSize:11, color:"#94a3b8", textTransform:"uppercase", letterSpacing:2, marginTop:4 }}>Overall</span>
                </div>
              </div>
              <p style={{ fontSize:16, color:"white", fontWeight:600 }}>
                {calcInputs.attendance >= 75 ? "You are safely above the minimum attendance limit." : "Warning! Your attendance is below the 75% threshold."}
              </p>
              <p style={{ fontSize:13, color:"#64748b", marginTop:8 }}>
                {calcInputs.attendance >= 75 ? "Keep up the consistency!" : "Please attend more classes to avoid penalties."}
              </p>
            </div>
          </div>
        ) : nav === "notifications" ? (
          <div>
            <div style={{ marginBottom:40 }}>
              <h1 style={{ fontFamily:"Orbitron,sans-serif", fontSize:30, fontWeight:900, color:"white", marginBottom:8 }}>System Notifications</h1>
              <p style={{ fontSize:14, color:"#64748b" }}>Alerts, updates, and reminders.</p>
            </div>
            <div style={{ ...S.card, padding:"36px" }}>
              <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
                {notifs.map((n:any) => (
                  <div key={n.id} style={{ padding:"20px", borderRadius:"14px", background:n.read?"transparent":"rgba(34,211,238,0.06)", border:`1px solid ${n.read?"rgba(30,41,59,0.5)":"rgba(34,211,238,0.3)"}`, transition:"all 0.2s" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                      <span style={{ fontSize:15, fontWeight:700, color:n.read?"#cbd5e1":"white", display:"flex", alignItems:"center", gap:8 }}>
                        {!n.read && <span style={{ width:8, height:8, borderRadius:"50%", background:"#22d3ee", boxShadow:"0 0 10px #22d3ee" }} />}
                        {n.title}
                      </span>
                      <span style={{ fontSize:12, color:"#64748b", fontWeight:600 }}>{n.time}</span>
                    </div>
                    <div style={{ fontSize:14, color:"#94a3b8", lineHeight:1.5 }}>{n.body}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Page Header */}
            <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:52 }}>
              <div>
            <p style={{ fontSize:11, color:"#64748b", letterSpacing:4, textTransform:"uppercase", marginBottom:10, fontWeight:600 }}>Welcome back</p>
            <h1 style={{ fontFamily:"Orbitron,sans-serif", fontSize:30, fontWeight:900, color:"white", marginBottom:8, lineHeight:1.2 }}>{profile?.name}</h1>
            <p style={{ fontSize:13, color:"rgba(34,211,238,0.7)", letterSpacing:0.5 }}>{profile?.reg_no} &nbsp;·&nbsp; {profile?.dept}</p>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:11, color:"#64748b", letterSpacing:2, textTransform:"uppercase", marginBottom:6 }}>{profile?.semester}</div>
            <div style={{ fontSize:14, color:"#cbd5e1", fontWeight:600, marginBottom:10 }}>{profile?.year} &nbsp;·&nbsp; Section {profile?.section || "A"}</div>
            <div style={{ display:"inline-flex", alignItems:"center", gap:7, padding:"7px 16px", borderRadius:100, background:"rgba(74,222,128,0.08)", border:"1px solid rgba(74,222,128,0.25)" }}>
              <span style={{ width:7, height:7, background:"#4ade80", borderRadius:"50%", boxShadow:"0 0 8px #4ade80", display:"inline-block" }} />
              <span style={{ fontSize:11, color:"#4ade80", fontWeight:600, letterSpacing:1 }}>Session Active</span>
            </div>
          </div>
        </div>

        {/* KPI CARDS */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:20, marginBottom:44 }}>
          {kpi.map(s => (
            <div key={s.label} style={{ ...S.card, padding:"30px 26px", transition:"all 0.3s" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:22 }}>
                <span style={{ fontSize:11, color:"#64748b", letterSpacing:2, textTransform:"uppercase", fontWeight:600 }}>{s.label}</span>
                <span style={{ fontSize:24 }}>{s.icon}</span>
              </div>
              <div style={{ fontFamily:"Orbitron,sans-serif", fontSize:38, fontWeight:900, color:s.color, textShadow:`0 0 24px ${s.color}50`, lineHeight:1, marginBottom:10 }}>{s.value}</div>
              <div style={{ fontSize:12, color:"#475569" }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* CV ANALYSIS ROW (if available) */}
        {cvData && (
          <div style={{ ...S.card, padding:"36px", marginBottom:44, background: "linear-gradient(135deg, rgba(34,211,238,0.05), rgba(139,92,246,0.05))", border: "1px solid rgba(34,211,238,0.3)" }}>
            <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:24 }}>
              <div>
                <div style={{ fontFamily:"Orbitron,sans-serif", fontSize:20, fontWeight:700, color:"white", marginBottom:5, display: "flex", alignItems: "center", gap: 10 }}>
                  📄 Resume / CV Analysis
                  <span style={{ padding:"4px 12px", borderRadius:100, background:"rgba(34,211,238,0.1)", fontSize:11, color:"#22d3ee", fontWeight:700, textTransform:"uppercase", letterSpacing:1 }}>Nexus AI Processed</span>
                </div>
                <div style={{ fontSize:13, color:"#94a3b8" }}>Based on your recently uploaded document</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:11, color:"#64748b", letterSpacing:2, textTransform:"uppercase", marginBottom:6 }}>ATS Score</div>
                <div style={{ fontFamily:"Orbitron,sans-serif", fontSize:32, fontWeight:900, color:cvData.ats_score >= 80 ? "#4ade80" : cvData.ats_score >= 60 ? "#fbbf24" : "#f87171", textShadow:`0 0 20px ${cvData.ats_score >= 80 ? "#4ade80" : cvData.ats_score >= 60 ? "#fbbf24" : "#f87171"}50` }}>
                  {cvData.ats_score}%
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30 }}>
              <div>
                <div style={{ fontSize:12, color:"#64748b", letterSpacing:1, textTransform:"uppercase", fontWeight:700, marginBottom:12 }}>Eligible MNCs</div>
                <div style={{ display:"flex", gap:12, flexWrap: "wrap" }}>
                  {cvData.eligibility.map((c: any, i: number) => (
                    <div key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 16px", borderRadius:10, background:"rgba(15,23,42,0.6)", border:"1px solid rgba(51,65,85,0.5)" }}>
                      <div style={{ fontSize:18 }}>{c.logo || "🏢"}</div>
                      <div>
                        <div style={{ fontSize:13, fontWeight:700, color:"white" }}>{c.name}</div>
                        <div style={{ fontSize:11, color:"#94a3b8" }}>{c.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize:12, color:"#64748b", letterSpacing:1, textTransform:"uppercase", fontWeight:700, marginBottom:12 }}>AI Feedback</div>
                <div style={{ padding:"16px", borderRadius:12, background:"rgba(34,211,238,0.05)", border:"1px solid rgba(34,211,238,0.1)", fontSize:13, color:"#cbd5e1", lineHeight:1.6 }}>
                  {cvData.feedback}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ROW 2: CGPA Chart + Career */}
        <div style={{ display:"grid", gridTemplateColumns:"1.65fr 1fr", gap:24, marginBottom:44 }}>

          {/* CGPA Bar Chart */}
          <div style={{ ...S.card, padding:"36px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:36 }}>
              <div>
                <div style={{ fontFamily:"Orbitron,sans-serif", fontSize:14, fontWeight:700, color:"white", marginBottom:5 }}>CGPA Progression</div>
                <div style={{ fontSize:12, color:"#64748b" }}>Semester-wise performance trend</div>
              </div>
              <span style={{ padding:"7px 16px", borderRadius:100, background:"rgba(34,211,238,0.08)", border:"1px solid rgba(34,211,238,0.25)", fontSize:12, color:"#22d3ee", fontWeight:600 }}>+0.1 this sem ↑</span>
            </div>
            <div style={{ display:"flex", alignItems:"flex-end", gap:14, height:170 }}>
              {calcInputs.cgpas.slice(0, calcInputs.targetSem).map((val: number, i: number) => {
                const h = (val / 10) * 100;
                const isMax = val === maxCgpa;
                return (
                  <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:10, height:"100%", justifyContent:"flex-end" }}>
                    <span style={{ fontSize:11, color:"#94a3b8", fontWeight:600 }}>{val}</span>
                    <div style={{ width:"100%", height:`${h}%`, background: isMax ? "linear-gradient(180deg,#22d3ee,#3b82f6)" : "linear-gradient(180deg,rgba(139,92,246,0.65),rgba(59,130,246,0.35))", borderRadius:"8px 8px 0 0", boxShadow: isMax ? "0 0 20px rgba(34,211,238,0.35)" : "none", transition:"all 0.3s" }} />
                    <span style={{ fontSize:11, color:"#475569" }}>Sem {i+1}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Career Trajectories */}
          <div style={{ ...S.card, padding:"36px" }}>
            <div style={{ fontFamily:"Orbitron,sans-serif", fontSize:14, fontWeight:700, color:"white", marginBottom:5 }}>Career Match</div>
            <div style={{ fontSize:12, color:"#64748b", marginBottom:32 }}>AI-powered opportunities</div>
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              {(career?.companies || []).map((c: any, i: number) => (
                <div key={c.name} style={{ display:"flex", alignItems:"center", gap:14, padding:"16px", borderRadius:14, background:"rgba(15,23,42,0.6)", border:"1px solid rgba(51,65,85,0.5)", transition:"all 0.2s" }}>
                  <div style={{ width:42, height:42, borderRadius:10, background:"rgba(2,6,23,0.9)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>{c.emoji}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:600, color:"white" }}>{c.name}</div>
                    <div style={{ fontSize:11, color:"#64748b", marginTop:2 }}>{c.role}</div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontSize:15, fontWeight:700, color: i===0?"#22d3ee":i===1?"#4ade80":i===2?"#a78bfa":"#fbbf24" }}>{c.match}%</div>
                    <div style={{ fontSize:10, color:"#475569" }}>match</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ROW 3: Skills + Notifications */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:24, marginBottom:44 }}>

          {/* Skills */}
          <div style={{ ...S.card, padding:"36px" }}>
            <div style={{ fontFamily:"Orbitron,sans-serif", fontSize:14, fontWeight:700, color:"white", marginBottom:5 }}>Technical Skills</div>
            <div style={{ fontSize:12, color:"#64748b", marginBottom:34 }}>Proficiency matrix</div>
            <div style={{ display:"flex", flexDirection:"column", gap:22 }}>
              {(cvData?.skills?.length > 0 ? cvData.skills : skills).map((s: any) => (
                <div key={s.name}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
                    <span style={{ fontSize:13, color:"#cbd5e1", fontWeight:500 }}>{s.name}</span>
                    <span style={{ fontSize:12, color:"#22d3ee", fontWeight:700 }}>{s.level}%</span>
                  </div>
                  <div style={{ background:"rgba(30,41,59,0.8)", borderRadius:100, height:9, overflow:"hidden" }}>
                    <div style={{ height:"100%", width:`${s.level}%`, background:"linear-gradient(90deg,#22d3ee,#8b5cf6)", borderRadius:100, position:"relative", transition:"width 1.5s ease" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notifications */}
          <div style={{ ...S.card, padding:"36px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:5 }}>
              <div style={{ fontFamily:"Orbitron,sans-serif", fontSize:14, fontWeight:700, color:"white" }}>Notifications</div>
              <span style={{ padding:"4px 12px", borderRadius:100, background:"rgba(248,113,113,0.1)", border:"1px solid rgba(248,113,113,0.3)", fontSize:11, color:"#f87171", fontWeight:600 }}>
                {notifs.filter((n:any)=>!n.read).length} unread
              </span>
            </div>
            <div style={{ fontSize:12, color:"#64748b", marginBottom:32 }}>Recent system alerts</div>
            <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
              {notifs.slice(0,5).map((n:any) => (
                <div key={n.id} style={{ padding:"16px", borderRadius:14, background:n.read?"transparent":"rgba(34,211,238,0.04)", border:`1px solid ${n.read?"rgba(30,41,59,0.5)":"rgba(34,211,238,0.2)"}`, transition:"all 0.2s" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                    <span style={{ fontSize:13, fontWeight:600, color:n.read?"#94a3b8":"white" }}>{n.title}</span>
                    <span style={{ fontSize:11, color:"#475569", flexShrink:0 }}>{n.time}</span>
                  </div>
                  <div style={{ fontSize:12, color:"#64748b" }}>{n.body}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* SUBJECTS TABLE */}
        {renderSubjectTable()}

          </>
        )}
        <div style={{ textAlign:"center", fontSize:12, color:"#1e293b", paddingBottom:20, marginTop:40 }}>
          © 2026 Nexus Academic Intelligence · Powered by Laravel + Next.js
        </div>
      </main>
    </div>
  );
}
