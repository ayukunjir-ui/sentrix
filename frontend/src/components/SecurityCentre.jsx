const personal=["Use unique passwords for important accounts.","Enable multi-factor authentication or passkeys.","Install operating-system and app updates from official sources.","Review camera, microphone and location permissions.","Keep an independent backup of important files.","Verify unexpected links and payment requests separately."];
const business=["Use individual accounts and least-privilege access.","Require MFA for important business accounts.","Maintain tested backups and recovery procedures.","Patch operating systems, apps and exposed services.","Train staff to report suspicious messages quickly.","Verify payment and bank-detail changes out of band."];
export default function SecurityCentre({mode="personal",onOpenAI,onOpenLearning}) {
 const items=mode==="business"?business:personal;
 return <div className="sentrix-feature space-y-5">
  <section className="security-hero"><p className="sentrix-kicker">SENTRIX SECURITY CENTRE / {mode.toUpperCase()}</p><h2>Help when it matters.<br/><em>Guidance that moves you forward.</em></h2><p>Practical security actions, trusted reporting routes and learning resources in one place.</p></section>
  <div className="security-grid">
   <article className="security-contact"><span>INDIA / FINANCIAL CYBER FRAUD</span><b>1930</b><p>Call promptly if you suspect financial cyber fraud. This is a dedicated cyber-fraud helpline, not a general emergency number.</p><a href="tel:1930">Call 1930 ↗</a></article>
   <article className="security-contact"><span>OFFICIAL REPORTING PORTAL</span><b>cybercrime.gov.in</b><p>Use India's National Cyber Crime Reporting Portal to submit a cybercrime complaint and follow official guidance.</p><a href="https://cybercrime.gov.in/" target="_blank" rel="noreferrer">Open official portal ↗</a></article>
  </div>
  <section className="security-checklist"><div><p className="sentrix-kicker">SECURITY BASELINE</p><h3>{mode==="business"?"Organisation checklist":"Personal security checklist"}</h3><p>Use this as a practical review list. Completion is kept in this browser only.</p></div>{items.map((item,i)=><label key={item}><input type="checkbox"/><span>{item}</span></label>)}</section>
  <div className="security-actions"><button onClick={onOpenAI}>✧ Ask SENTRIX AI</button><button onClick={onOpenLearning}>↗ Open Learning Centre</button></div>
  <p className="security-footnote">Project contact email: not configured. Add a dedicated public SENTRIX support mailbox before publishing a contact address. Never publish personal credentials or private account details.</p>
 </div>;
}
