import { useMemo, useState } from "react";

const KNOWLEDGE = [
  {keys:["phishing","fake email","suspicious email"],title:"Phishing",answer:"Phishing is a deceptive attempt to make someone reveal information, send money or open a harmful link. Check the full sender address and destination domain, be cautious with unexpected urgency, and verify sensitive requests through a separate trusted channel. Do not share passwords or one-time codes."},
  {keys:["https","lock icon","padlock"],title:"HTTPS",answer:"HTTPS encrypts data in transit between your browser and the website. It does not prove that the website itself is legitimate. A deceptive website can also use HTTPS, so inspect the domain and context."},
  {keys:["malware","ransomware","virus"],title:"Malware",answer:"Malware is software designed to perform unwanted or harmful actions. Common types include ransomware, spyware, trojans and worms. Reduce exposure by keeping software updated, installing apps from official sources and maintaining backups."},
  {keys:["password","passkey","mfa","2fa","authentication"],title:"Account protection",answer:"Use a unique password for every account, preferably generated and stored by a password manager. Enable multi-factor authentication or passkeys where available. Never share verification codes, including with someone claiming to be support."},
  {keys:["public wifi","wi-fi","wifi"],title:"Public Wi-Fi",answer:"Do not assume a public network is trustworthy because its name looks familiar. Keep device sharing disabled on untrusted networks, use HTTPS, avoid sensitive activity on suspicious connections and use your organisation's approved secure access method."},
  {keys:["domain","url","website"],title:"Website trust",answer:"Check the registered domain carefully, including spelling, subdomains and redirects. HTTPS is useful for transport encryption but is not a trust certificate. SENTRIX findings are signals for review, not a guarantee that a site is safe."},
  {keys:["breach","leaked","hibp"],title:"Data breaches",answer:"A breach means information was exposed or accessed without authorisation. If an account may be affected, change its password from the official site, change reused passwords elsewhere, enable MFA and watch for suspicious account activity."},
  {keys:["india","1930","cybercrime"],title:"Reporting cybercrime in India",answer:"For suspected financial cyber fraud in India, call 1930 promptly and report through the official National Cyber Crime Reporting Portal at https://cybercrime.gov.in/. Keep transaction references and relevant evidence. 1930 is specifically for financial cyber fraud, not a general emergency number."}
];
const SUGGESTIONS=["How can I recognise a phishing message?","Does HTTPS mean a website is safe?","What should I do after a data breach?","Explain multi-factor authentication."];
export default function SentrixAI({mode="personal",scans=[]}) {
  const [question,setQuestion]=useState("");const [messages,setMessages]=useState([]);const [busy,setBusy]=useState(false);
  const latest=useMemo(()=>[...(scans||[])].slice(0,5),[scans]);
  function respond(q){
    const clean=q.trim();if(!clean||busy)return;
    setMessages(m=>[...m,{role:"user",text:clean}]);setQuestion("");setBusy(true);
    window.setTimeout(()=>{
      const lower=clean.toLowerCase();
      let match=KNOWLEDGE.find(k=>k.keys.some(x=>lower.includes(x)));
      let text=match?match.answer:"I can help explain phishing, malware, passwords, HTTPS, domains, public Wi-Fi, data breaches and defensive security practices. Try asking about one of those topics. I won't ask for passwords, verification codes or API keys.";
      if(/scan|flag|risk|result/.test(lower)){
        if(latest.length){const s=latest[0];text=`Your latest saved scan record shows ${s.risk_level||"an unknown risk level"}${s.score!==null&&s.score!==undefined?` with a score of ${s.score}`:""} for ${s.url||s.normalized_url||"the scanned website"}. This describes the saved scan result only; it is not a live reassessment. ${text}`;}
        else text="I cannot see a saved scan result in the available dashboard context. Run a SENTRIX website scan and enable scan history if you want the assistant to explain a saved result. "+text;
      }
      setMessages(m=>[...m,{role:"assistant",text}]);setBusy(false);
    },280);
  }
  return <div className="sentrix-feature ai-shell">
    <header className="ai-hero"><span className="ai-orb">✧</span><div><p className="sentrix-kicker">SENTRIX INTELLIGENCE / {mode.toUpperCase()}</p><h2>Ask. Understand.<em> Stay ahead.</em></h2><p>Cybersecurity explanations and defensive guidance, grounded in SENTRIX's built-in knowledge and available saved scan context.</p></div><span className="ai-status">KNOWLEDGE MODE</span></header>
    <div className="ai-chat">
      <div className="ai-chat-head"><div><b>SENTRIX AI</b><small>Cybersecurity learning assistant</small></div><span className="ai-dot"/> Ready</div>
      <div className="ai-messages" aria-live="polite">{!messages.length&&<div className="ai-welcome"><span>✧</span><h3>What would you like to understand?</h3><p>Ask a question or choose a suggested prompt below.</p></div>}{messages.map((m,i)=><div key={i} className={`ai-message ${m.role}`}><span>{m.role==="assistant"?"S":"YOU"}</span><p>{m.text}</p></div>)}{busy&&<div className="ai-typing">SENTRIX is preparing an explanation…</div>}</div>
      <div className="ai-suggestions">{SUGGESTIONS.map(s=><button key={s} onClick={()=>respond(s)}>{s}</button>)}</div>
      <form className="ai-input-row" onSubmit={e=>{e.preventDefault();respond(question)}}><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask a cybersecurity question…" maxLength={500}/><button disabled={!question.trim()||busy}>Send ↗</button></form>
    </div>
    <p className="ai-disclaimer">Transparency: this build uses a curated local knowledge base and saved scan context; it is not yet connected to a generative AI provider or live threat-intelligence feed. Do not enter passwords, personal secrets or API keys.</p>
  </div>;
}
