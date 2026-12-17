import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { API_BASE_URL } from "../api";

function normalizeRisk(result) {
  const value=String(result?.risk_level||result?.riskLevel||"").toLowerCase();
  if(value.includes("critical"))return "critical";
  if(value.includes("high"))return "high";
  if(value.includes("moderate")||value.includes("medium"))return "medium";
  if(value.includes("few risk")||value.includes("low"))return "low";
  return "unknown";
}

export default function ThreatMonitor({mode="personal",workspaceId=null}) {
  const [assets,setAssets]=useState([]);const [alerts,setAlerts]=useState([]);const [url,setUrl]=useState("");const [label,setLabel]=useState("");const [loading,setLoading]=useState(true);const [busyId,setBusyId]=useState("");const [error,setError]=useState("");const [notice,setNotice]=useState("");const [userId,setUserId]=useState("");
  const business=mode==="business";
  async function load(){
    setLoading(true);setError("");
    try{
      const {data:{user},error:authError}=await supabase.auth.getUser();if(authError)throw authError;if(!user)throw new Error("Sign in to use persistent monitoring.");
      setUserId(user.id);
      if(business&&!workspaceId){setAssets([]);setLoading(false);return;}
      let q=supabase.from("monitored_assets").select("*").order("created_at",{ascending:false});
      q=business?q.eq("workspace_id",workspaceId):q.eq("owner_id",user.id).is("workspace_id",null);
      const {data,error:e}=await q;if(e)throw e;setAssets(data||[]);
      let aq=supabase.from("threat_alerts").select("*").order("created_at",{ascending:false}).limit(30);
      aq=business?aq.eq("workspace_id",workspaceId):aq.eq("owner_id",user.id).is("workspace_id",null);
      const {data:alertRows,error:alertError}=await aq;if(alertError)throw alertError;setAlerts(alertRows||[]);
    }catch(e){setError(e.message||"Could not load monitored assets. Apply the included SQL migration and try again.");}
    finally{setLoading(false);}
  }
  useEffect(()=>{load();},[workspaceId,mode]);
  async function addAsset(e){
    e.preventDefault();setError("");setNotice("");
    const value=url.trim();if(!value)return;
    if(!/^https?:\/\//i.test(value)&&!/^([a-z0-9-]+\.)+[a-z]{2,}([/:?#].*)?$/i.test(value)){setError("Enter a valid domain or an http(s) URL.");return;}
    try{
      const {data:{user},error:authError}=await supabase.auth.getUser();if(authError)throw authError;if(!user)throw new Error("Sign in is required.");
      const normalized=/^https?:\/\//i.test(value)?value:`https://${value}`;
      const row={owner_id:user.id,workspace_id:business?workspaceId:null,label:label.trim()||new URL(normalized).hostname,target_url:normalized,status:"pending"};
      const {data,error:e}=await supabase.from("monitored_assets").insert(row).select("*").single();if(e)throw e;
      setAssets(a=>[data,...a]);setUrl("");setLabel("");setNotice("Added to your watchlist. Run a manual check to establish its first baseline.");
    }catch(e){setError(e.message||"Could not add this asset. Check the database migration and permissions.");}
  }
  async function checkAsset(asset){
    setBusyId(asset.id);setError("");setNotice("");
    try{
      const response=await fetch(`${API_BASE_URL}/api/analyze/website`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({url:asset.target_url})});
      const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.detail||"The SENTRIX scan could not complete.");
      const nextRisk=normalizeRisk(result);
      const previousRisk=normalizeRisk(asset.last_result);
      const updated={previous_result:asset.last_result||null,last_result:result,last_checked_at:new Date().toISOString(),status:nextRisk,change_detected:Boolean(asset.last_result&&previousRisk!==nextRisk)};
      const {data,error:e}=await supabase.from("monitored_assets").update(updated).eq("id",asset.id).select("*").single();if(e)throw e;
      setAssets(a=>a.map(x=>x.id===asset.id?data:x));
      const risk=normalizeRisk(result);
      if(["high","critical"].includes(risk)){
        const alert={owner_id:userId,workspace_id:business?workspaceId:null,asset_id:asset.id,severity:risk,title:`${risk.toUpperCase()} risk signal detected`,details:`Manual reassessment of ${asset.target_url} returned a ${risk} result.`};
        const {error:alertError}=await supabase.from("threat_alerts").insert(alert);
        if(alertError)console.warn("Could not save threat alert:",alertError.message);
        else setAlerts(a=>[{...alert,created_at:new Date().toISOString(),asset_id:asset.id},...a].slice(0,30));
      }
      setNotice("Manual reassessment completed. This result is saved as the latest monitoring baseline.");
    }catch(e){setError(e.message||"Reassessment failed.");}
    finally{setBusyId("");}
  }
  async function removeAsset(asset){
    if(!window.confirm(`Remove ${asset.target_url} from your watchlist?`))return;
    const {error:e}=await supabase.from("monitored_assets").delete().eq("id",asset.id);
    if(e){setError(e.message);return;}setAssets(a=>a.filter(x=>x.id!==asset.id));
  }
  const high=assets.filter(a=>["high","critical"].includes(String(a.status||"").toLowerCase())).length;
  return <div className="sentrix-feature space-y-5">
    <section className="monitor-hero"><div><p className="sentrix-kicker">PERSISTENT ASSET WATCH / {business?"ORGANISATION":"PERSONAL"}</p><h2>Watch the signal.<br/><em>Track what changes.</em></h2><p>Keep a list of websites you care about and run repeatable SENTRIX assessments. Each result becomes a dated checkpoint.</p></div><div className="monitor-orbit"><span>◉</span></div></section>
    <div className="monitor-stats"><div><small>WATCHLIST ASSETS</small><b>{loading?"—":assets.length}</b></div><div><small>HIGH / CRITICAL LATEST</small><b>{loading?"—":high}</b></div><div><small>SCHEDULED CHECKS</small><b>Not active</b></div></div>
    <div className="monitor-status"><span className="status-led"/> Manual monitoring is available <span className="status-divider"/> Scheduled reassessment is not configured</div>
    <form className="monitor-add" onSubmit={addAsset}><div><label htmlFor="monitor-url">Website or domain</label><input id="monitor-url" value={url} onChange={e=>setUrl(e.target.value)} placeholder="example.com or https://example.com" required/></div><div><label htmlFor="monitor-label">Display name (optional)</label><input id="monitor-label" value={label} onChange={e=>setLabel(e.target.value)} placeholder="Company website"/></div><button type="submit">＋ Add to watchlist</button></form>
    {error&&<p className="feature-error" role="alert">{error}</p>}{notice&&<p className="feature-notice" role="status">{notice}</p>}
    <section className="monitor-list"><div className="monitor-list-head"><div><p className="sentrix-kicker">YOUR WATCHLIST</p><h3>Monitored assets</h3></div><span>{assets.length} assets</span></div>
      {loading?<p className="feature-muted">Loading your watchlist…</p>:!assets.length?<div className="monitor-empty"><span>⌁</span><b>No monitored assets yet</b><p>Add a domain above. SENTRIX will save each manual reassessment so you can compare results over time.</p></div>:assets.map(a=><article className="monitor-asset" key={a.id}><div className="asset-mark">◎</div><div className="asset-info"><b>{a.label||a.target_url}</b><small>{a.target_url}</small><span>{a.last_checked_at?`Last checked ${new Date(a.last_checked_at).toLocaleString()}`:"No baseline assessment yet"}{a.change_detected?" · Risk level changed since previous check":""}</span></div><div className="asset-risk">{a.status||"pending"}</div><button disabled={!!busyId} onClick={()=>checkAsset(a)}>{busyId===a.id?"Checking…":"Check now ↗"}</button><button className="asset-remove" onClick={()=>removeAsset(a)} aria-label={`Remove ${a.target_url}`}>×</button></article>)}
    </section>
    <p className="monitor-footnote">SENTRIX does not run background scans in this build. Automatic scheduling requires a configured scheduler/worker. Results are point-in-time assessments, not continuous surveillance or a guarantee of safety.</p>
  </div>;
}
