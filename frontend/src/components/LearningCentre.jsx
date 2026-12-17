import { useMemo, useState } from "react";

const COURSES = [
  {id:"phishing",title:"Phishing & social engineering",level:"Beginner",time:"12 min",icon:"⌁",desc:"Recognise deceptive messages, impersonation and suspicious links.",lessons:[
    ["What phishing is","Phishing is an attempt to trick someone into revealing information, sending money or opening a harmful link. Attackers often impersonate a trusted person or organisation."],
    ["Warning signals","Look for unexpected urgency, unusual sender addresses, mismatched domains, unexpected attachments and requests for passwords or one-time codes. One signal alone does not prove a message is malicious."],
    ["Safer response","Do not use the message link to sign in. Open the organisation's official app or type its known address yourself. Verify unusual requests through a separate trusted channel and report suspicious messages."]
  ]},
  {id:"malware",title:"Malware fundamentals",level:"Beginner",time:"14 min",icon:"◈",desc:"Understand viruses, ransomware, spyware and safer device habits.",lessons:[
    ["What malware means","Malware is software designed to perform unwanted or harmful actions. Common categories include ransomware, spyware, trojans and worms."],
    ["How exposure happens","Risk can come from untrusted downloads, malicious attachments, compromised websites or outdated software. A file name or icon is not proof that a file is safe."],
    ["Reduce risk","Install software from official sources, keep operating systems updated, use reputable security protection and maintain backups that are not permanently connected."]
  ]},
  {id:"passwords",title:"Passwords, passkeys & MFA",level:"Beginner",time:"10 min",icon:"▣",desc:"Build stronger account protection without reusing credentials.",lessons:[
    ["Unique credentials","Use a unique password for each important account. A password manager can generate and store strong passwords."],
    ["Multi-factor authentication","MFA requires another proof of identity in addition to a password. Authenticator apps, passkeys and hardware security keys can provide stronger protection than SMS alone."],
    ["Account recovery","Keep recovery methods current, save backup codes securely and never share one-time verification codes with someone who contacts you unexpectedly."]
  ]},
  {id:"privacy",title:"Digital privacy",level:"Beginner",time:"11 min",icon:"◎",desc:"Understand permissions, tracking and personal data exposure.",lessons:[
    ["Personal data","Personal data can include contact details, location, identifiers, photos and information about your activity. Consider what an app needs before granting access."],
    ["Permissions","Review camera, microphone, contacts and location permissions periodically. Prefer access only while using an app when that meets your needs."],
    ["Privacy choices","Use privacy settings, limit unnecessary sharing and review account visibility. Privacy settings reduce exposure but cannot guarantee that information is never collected."]
  ]},
  {id:"web",title:"Website & domain security",level:"Intermediate",time:"15 min",icon:"⌘",desc:"Learn about HTTPS, domains, redirects and website trust signals.",lessons:[
    ["HTTPS explained","HTTPS encrypts data in transit between your browser and a website. It does not prove that the website operator is trustworthy."],
    ["Domain inspection","Read the registered domain carefully. Subdomains, lookalike characters and extra words can make deceptive addresses appear familiar."],
    ["Trust signals","Review the destination, context, redirects and independent reputation signals. No single indicator can certify a website as completely safe."]
  ]},
  {id:"email",title:"Email security",level:"Intermediate",time:"13 min",icon:"✉",desc:"Understand spoofing, attachments and sender verification.",lessons:[
    ["Email spoofing","An attacker may make a message appear to come from another sender. Display names alone are easy to imitate."],
    ["Authentication basics","SPF, DKIM and DMARC help receiving mail systems evaluate whether a message is authorised and aligned with a domain. Passing checks is useful evidence, not a guarantee that content is benign."],
    ["Safe handling","Treat unexpected attachments and payment changes carefully. Verify sensitive requests using a known phone number or trusted communication channel."]
  ]},
  {id:"network",title:"Network & Wi-Fi safety",level:"Intermediate",time:"12 min",icon:"⌁",desc:"Understand routers, public Wi-Fi and secure connections.",lessons:[
    ["Network basics","A network connects devices and services. Routers, access points and firewalls help control how traffic moves."],
    ["Public Wi-Fi","Avoid assuming a network is trustworthy because its name looks familiar. Use HTTPS, keep device sharing disabled on untrusted networks and avoid sensitive actions on suspicious connections."],
    ["Home network hygiene","Change default router credentials, install firmware updates, use modern Wi-Fi security and disable features you do not need."]
  ]},
  {id:"business",title:"Business security essentials",level:"Advanced",time:"18 min",icon:"▤",desc:"Explore access control, backups, incident readiness and staff awareness.",lessons:[
    ["Least privilege","Give each person only the access required for their role. Review permissions when responsibilities change."],
    ["Resilience","Maintain backups and test restoration. Document who is responsible for security decisions and incident escalation."],
    ["People and process","Provide regular awareness training, verify payment or account-change requests independently and establish a clear reporting route."]
  ]},
  {id:"incident",title:"Responding to a security incident",level:"Advanced",time:"16 min",icon:"△",desc:"Learn safe, defensive first steps when something seems wrong.",lessons:[
    ["Pause and preserve","Avoid interacting further with suspicious messages or files. Preserve relevant messages, timestamps and transaction references without forwarding harmful files."],
    ["Protect accounts","From a trusted device, use the service's official account recovery process, change affected credentials and revoke sessions where available."],
    ["Report and recover","Notify the relevant organisation, bank or IT administrator. In India, report cybercrime through the official portal; call 1930 promptly for suspected financial cyber fraud."]
  ]}
];

export default function LearningCentre({mode="personal"}) {
  const [courseId,setCourseId]=useState("phishing");
  const [lessonIndex,setLessonIndex]=useState(0);
  const [query,setQuery]=useState("");
  const [completed,setCompleted]=useState(()=>{try{return JSON.parse(localStorage.getItem("sentrix_learning_done")||"[]")}catch{return[]}});
  const [showCheck,setShowCheck]=useState(false);
  const [answer,setAnswer]=useState("");
  const course=COURSES.find(c=>c.id===courseId)||COURSES[0];
  const filtered=useMemo(()=>COURSES.filter(c=>(c.title+" "+c.desc).toLowerCase().includes(query.toLowerCase())),[query]);
  const key=`${course.id}:${lessonIndex}`;
  const done=completed.includes(key);
  function markDone(){const next=done?completed: [...completed,key];setCompleted(next);try{localStorage.setItem("sentrix_learning_done",JSON.stringify(next))}catch{}}
  function choose(id){setCourseId(id);setLessonIndex(0);setShowCheck(false);setAnswer("")}
  const progress=Math.round(completed.length/(COURSES.reduce((n,c)=>n+c.lessons.length,0))*100);
  return <div className="sentrix-feature space-y-6">
    <section className="learning-hero">
      <div className="learning-orbit" aria-hidden="true"><span/><span/><span/></div>
      <p className="sentrix-kicker">SENTRIX ACADEMY / {mode==="business"?"BUSINESS TRACK":"PERSONAL TRACK"}</p>
      <h2>Know the threat.<br/><em>Understand the signal.</em></h2>
      <p>Practical cybersecurity lessons designed to turn awareness into safer decisions.</p>
      <div className="learning-progress"><div><span>YOUR LEARNING PROGRESS</span><strong>{progress}%</strong></div><div className="progress-track"><i style={{width:`${progress}%`}}/></div><small>{completed.length} of {COURSES.reduce((n,c)=>n+c.lessons.length,0)} lessons completed · saved in this browser</small></div>
    </section>
    <div className="learning-toolbar"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search cybersecurity topics…" aria-label="Search lessons"/><span>{filtered.length} learning paths</span></div>
    <div className="learning-layout">
      <aside className="learning-course-list">{filtered.map(c=><button key={c.id} onClick={()=>choose(c.id)} className={courseId===c.id?"active":""}><span className="course-icon">{c.icon}</span><span><b>{c.title}</b><small>{c.level} · {c.time}</small></span><span className="course-arrow">↗</span></button>)}{!filtered.length&&<p className="learning-muted">No lessons match that search.</p>}</aside>
      <article className="learning-lesson">
        <div className="lesson-top"><span>{course.level.toUpperCase()} / {course.time.toUpperCase()}</span><span>MODULE {String(COURSES.findIndex(c=>c.id===course.id)+1).padStart(2,"0")}</span></div>
        <h3>{course.title}</h3><p className="lesson-intro">{course.desc}</p>
        <div className="lesson-stepper">{course.lessons.map((l,i)=><button key={l[0]} onClick={()=>{setLessonIndex(i);setShowCheck(false);setAnswer("")}} className={lessonIndex===i?"current":completed.includes(`${course.id}:${i}`)?"done":""}><span>{completed.includes(`${course.id}:${i}`)?"✓":`0${i+1}`}</span>{l[0]}</button>)}</div>
        <div className="lesson-copy"><span className="sentrix-kicker">LESSON {lessonIndex+1} / {course.lessons.length}</span><h4>{course.lessons[lessonIndex][0]}</h4><p>{course.lessons[lessonIndex][1]}</p></div>
        <div className="lesson-actions"><button className="sentrix-secondary" onClick={()=>setLessonIndex(Math.max(0,lessonIndex-1))} disabled={lessonIndex===0}>Previous</button>{lessonIndex<course.lessons.length-1?<button className="sentrix-primary" onClick={()=>setLessonIndex(lessonIndex+1)}>Next lesson ↗</button>:<button className="sentrix-primary" onClick={markDone}>{done?"Completed ✓":"Mark module complete ✓"}</button>}</div>
        {lessonIndex===course.lessons.length-1&&course.id==="incident"&&<div className="lesson-check"><button onClick={()=>setShowCheck(v=>!v)}>{showCheck?"Hide knowledge check":"Try a quick knowledge check +"}</button>{showCheck&&<div><p>Which is the safest way to verify an unexpected request to change payment details?</p>{["Reply to the message asking if it is real","Use a known, independent contact method","Trust the display name if it looks familiar"].map((v,i)=><label key={v}><input type="radio" name="lesson-check" value={String(i)} checked={answer===String(i)} onChange={e=>setAnswer(e.target.value)}/>{v}</label>)}{answer!==""&&<p className={answer==="1"?"quiz-good":"quiz-note"}>{answer==="1"?"Correct. Verify sensitive requests through a separate trusted channel.":"Not quite. Avoid relying on the original message as the verification channel."}</p>}</div>}</div>}
      </article>
    </div>
    <p className="learning-disclaimer">Educational content only. SENTRIX lessons are general guidance and do not replace advice from your organisation's security team or relevant authorities.</p>
  </div>;
}
