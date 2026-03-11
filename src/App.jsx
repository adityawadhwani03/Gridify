import { useState, useCallback, useEffect } from "react";

// ── Utilities ──────────────────────────────────────────────────────────────
let _id = 0;
const uid = () => `item-${++_id}`;

const COLORS = [
  "#6366f1","#8b5cf6","#ec4899","#f43f5e",
  "#f97316","#eab308","#22c55e","#14b8a6","#3b82f6","#06b6d4",
];
const colorOf = (i) => COLORS[i % COLORS.length];

// ── Breakpoint hook ────────────────────────────────────────────────────────
function useBreakpoint() {
  const [bp, setBp] = useState(() => {
    const w = window.innerWidth;
    if (w < 640) return "mobile";
    if (w < 1024) return "tablet";
    return "desktop";
  });
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setBp(w < 640 ? "mobile" : w < 1024 ? "tablet" : "desktop");
    };
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return bp;
}

// ── Presets ────────────────────────────────────────────────────────────────
const PRESETS = {
  "Holy Grail": {
    cols:3,rows:3,colSizes:["1fr","3fr","1fr"],rowSizes:["auto","1fr","auto"],gap:8,
    items:[
      {id:uid(),label:"Header", colStart:1,colEnd:4,rowStart:1,rowEnd:2},
      {id:uid(),label:"Sidebar",colStart:1,colEnd:2,rowStart:2,rowEnd:3},
      {id:uid(),label:"Main",   colStart:2,colEnd:3,rowStart:2,rowEnd:3},
      {id:uid(),label:"Aside",  colStart:3,colEnd:4,rowStart:2,rowEnd:3},
      {id:uid(),label:"Footer", colStart:1,colEnd:4,rowStart:3,rowEnd:4},
    ],
  },
  "Card Grid": {
    cols:3,rows:2,colSizes:["1fr","1fr","1fr"],rowSizes:["1fr","1fr"],gap:12,
    items:Array.from({length:6},(_,i)=>({
      id:uid(),label:`Card ${i+1}`,
      colStart:i%3+1,colEnd:i%3+2,
      rowStart:Math.floor(i/3)+1,rowEnd:Math.floor(i/3)+2,
    })),
  },
  "Magazine": {
    cols:4,rows:3,colSizes:["2fr","1fr","1fr","1fr"],rowSizes:["1fr","1fr","1fr"],gap:10,
    items:[
      {id:uid(),label:"Feature",colStart:1,colEnd:2,rowStart:1,rowEnd:3},
      {id:uid(),label:"Story A",colStart:2,colEnd:4,rowStart:1,rowEnd:2},
      {id:uid(),label:"Story B",colStart:4,colEnd:5,rowStart:1,rowEnd:2},
      {id:uid(),label:"Story C",colStart:2,colEnd:3,rowStart:2,rowEnd:3},
      {id:uid(),label:"Story D",colStart:3,colEnd:5,rowStart:2,rowEnd:3},
      {id:uid(),label:"Footer", colStart:1,colEnd:5,rowStart:3,rowEnd:4},
    ],
  },
  "Dashboard": {
    cols:4,rows:3,colSizes:["1fr","1fr","1fr","1fr"],rowSizes:["56px","1fr","1fr"],gap:8,
    items:[
      {id:uid(),label:"Nav",   colStart:1,colEnd:5,rowStart:1,rowEnd:2},
      {id:uid(),label:"Stats", colStart:1,colEnd:3,rowStart:2,rowEnd:3},
      {id:uid(),label:"Chart", colStart:3,colEnd:5,rowStart:2,rowEnd:3},
      {id:uid(),label:"Table", colStart:1,colEnd:4,rowStart:3,rowEnd:4},
      {id:uid(),label:"Widget",colStart:4,colEnd:5,rowStart:3,rowEnd:4},
    ],
  },
  "Blank 3×3": {
    cols:3,rows:3,colSizes:["1fr","1fr","1fr"],rowSizes:["1fr","1fr","1fr"],gap:8,items:[],
  },
};

// ── Code Generators ────────────────────────────────────────────────────────
function genCSS({colSizes,rowSizes,gap,items}){
  let css=`.grid-container {\n  display: grid;\n  grid-template-columns: ${colSizes.join(" ")};\n  grid-template-rows: ${rowSizes.join(" ")};\n  gap: ${gap}px;\n  min-height: 400px;\n}\n`;
  items.forEach((item,i)=>{
    css+=`\n.grid-item-${i+1} { /* ${item.label} */\n  grid-column: ${item.colStart} / ${item.colEnd};\n  grid-row: ${item.rowStart} / ${item.rowEnd};\n}\n`;
  });
  return css;
}
function genHTML({items}){
  let h=`<div class="grid-container">\n`;
  items.forEach((item,i)=>{ h+=`  <div class="grid-item grid-item-${i+1}">${item.label}</div>\n`; });
  return h+`</div>`;
}
function genTailwind({cols,rows,gap,items}){
  const gm={0:"gap-0",4:"gap-1",8:"gap-2",12:"gap-3",16:"gap-4",20:"gap-5",24:"gap-6"};
  const gc=gm[gap]||`gap-[${gap}px]`;
  let o=`<div class="grid grid-cols-${cols} grid-rows-${rows} ${gc} min-h-[400px]">\n`;
  items.forEach(item=>{
    const cs=item.colEnd-item.colStart>1?` col-span-${item.colEnd-item.colStart}`:"";
    const rs=item.rowEnd-item.rowStart>1?` row-span-${item.rowEnd-item.rowStart}`:"";
    o+=`  <!-- ${item.label} -->\n  <div class="col-start-${item.colStart}${cs} row-start-${item.rowStart}${rs}">${item.label}</div>\n`;
  });
  return o+`</div>`;
}

// ── Reducer ────────────────────────────────────────────────────────────────
const initial={
  cols:3,rows:3,
  colSizes:["1fr","1fr","1fr"],
  rowSizes:["1fr","1fr","1fr"],
  gap:8,
  items:[
    {id:uid(),label:"Header", colStart:1,colEnd:4,rowStart:1,rowEnd:2},
    {id:uid(),label:"Sidebar",colStart:1,colEnd:2,rowStart:2,rowEnd:3},
    {id:uid(),label:"Main",   colStart:2,colEnd:4,rowStart:2,rowEnd:3},
    {id:uid(),label:"Footer", colStart:1,colEnd:4,rowStart:3,rowEnd:4},
  ],
};

function reducer(s,a){
  switch(a.type){
    case "SET_COLS":{const v=Math.max(1,Math.min(12,a.v));return{...s,cols:v,colSizes:Array.from({length:v},(_,i)=>s.colSizes[i]||"1fr")};}
    case "SET_ROWS":{const v=Math.max(1,Math.min(12,a.v));return{...s,rows:v,rowSizes:Array.from({length:v},(_,i)=>s.rowSizes[i]||"1fr")};}
    case "SET_GAP":return{...s,gap:Math.max(0,a.v)};
    case "SET_COL_SIZES":return{...s,colSizes:a.v};
    case "SET_ROW_SIZES":return{...s,rowSizes:a.v};
    case "ADD_ITEM":return{...s,items:[...s.items,{id:uid(),label:`Item ${s.items.length+1}`,colStart:1,colEnd:2,rowStart:1,rowEnd:2}]};
    case "REMOVE_ITEM":return{...s,items:s.items.filter(i=>i.id!==a.id)};
    case "UPDATE_ITEM":return{...s,items:s.items.map(i=>i.id===a.id?{...i,...a.patch}:i)};
    case "LOAD_PRESET":return{...s,...PRESETS[a.name]};
    default:return s;
  }
}

// ── ThemeToggle ────────────────────────────────────────────────────────────
function ThemeToggle({dark,onToggle}){
  return(
    <button onClick={onToggle} aria-label="Toggle theme"
      style={{background:dark?"#334155":"#cbd5e1",border:"none",borderRadius:20,width:44,height:24,cursor:"pointer",position:"relative",transition:"background 0.25s",flexShrink:0}}>
      <span style={{position:"absolute",top:3,left:dark?22:3,width:18,height:18,borderRadius:"50%",background:dark?"#f8fafc":"#1e293b",transition:"left 0.2s",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,lineHeight:1}}>
        {dark?"🌙":"☀️"}
      </span>
    </button>
  );
}

// ── ControlsPanel ──────────────────────────────────────────────────────────
function ControlsPanel({state,dispatch,dark,border,accent}){
  const lbl={fontSize:11,fontWeight:600,letterSpacing:"0.08em",textTransform:"uppercase",opacity:0.5,display:"block",marginBottom:4};
  const inp={width:"100%",padding:"7px 8px",borderRadius:6,border:`1.5px solid ${border}`,background:dark?"#020617":"#fff",color:dark?"#f1f5f9":"#0f172a",fontSize:13,fontFamily:"inherit",outline:"none",boxSizing:"border-box"};

  return(
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <p style={{fontSize:11,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",opacity:0.4,paddingBottom:8,borderBottom:`1px solid ${border}`,margin:0}}>Grid Settings</p>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
        {[["Cols","cols",1,12],["Rows","rows",1,12],["Gap px","gap",0,40]].map(([l,k,mn,mx])=>(
          <div key={k}>
            <label style={lbl}>{l}</label>
            <input type="number" min={mn} max={mx} value={state[k]}
              onChange={e=>dispatch({type:`SET_${k.toUpperCase()}`,v:Number(e.target.value)})}
              style={inp}/>
          </div>
        ))}
      </div>

      <div>
        <label style={lbl}>Column Sizes</label>
        <div style={{display:"flex",gap:5,flexWrap:"wrap",marginTop:2}}>
          {state.colSizes.map((v,i)=>(
            <input key={i} value={v}
              onChange={e=>{const a=[...state.colSizes];a[i]=e.target.value;dispatch({type:"SET_COL_SIZES",v:a});}}
              style={{...inp,width:60,fontFamily:"monospace",fontSize:11,padding:"5px 6px"}}/>
          ))}
        </div>
      </div>

      <div>
        <label style={lbl}>Row Sizes</label>
        <div style={{display:"flex",gap:5,flexWrap:"wrap",marginTop:2}}>
          {state.rowSizes.map((v,i)=>(
            <input key={i} value={v}
              onChange={e=>{const a=[...state.rowSizes];a[i]=e.target.value;dispatch({type:"SET_ROW_SIZES",v:a});}}
              style={{...inp,width:60,fontFamily:"monospace",fontSize:11,padding:"5px 6px"}}/>
          ))}
        </div>
      </div>

      <div>
        <p style={{...lbl,paddingBottom:8,borderBottom:`1px solid ${border}`,display:"block",marginBottom:8}}>Presets</p>
        <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
          {Object.keys(PRESETS).map(name=>(
            <button key={name} onClick={()=>dispatch({type:"LOAD_PRESET",name})}
              style={{padding:"5px 10px",borderRadius:6,border:`1.5px solid ${border}`,background:"transparent",color:dark?"#94a3b8":"#475569",fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s"}}
              onMouseEnter={e=>{e.target.style.borderColor=accent;e.target.style.color=accent;}}
              onMouseLeave={e=>{e.target.style.borderColor=border;e.target.style.color=dark?"#94a3b8":"#475569";}}
            >{name}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── ItemList ───────────────────────────────────────────────────────────────
function ItemList({items,selected,onSelect,onAdd,onRemove,onUpdate,dark,border,accent}){
  const inp=(extra={})=>({width:"100%",padding:"4px 7px",borderRadius:5,border:`1.5px solid ${border}`,background:dark?"#020617":"#fff",color:dark?"#f1f5f9":"#0f172a",fontSize:11,fontFamily:"inherit",outline:"none",boxSizing:"border-box",...extra});
  return(
    <div style={{display:"flex",flexDirection:"column",gap:10}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <span style={{fontSize:11,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",opacity:0.4}}>Items ({items.length})</span>
        <button onClick={onAdd}
          style={{padding:"5px 12px",borderRadius:6,background:accent,color:"#fff",border:"none",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
          + Add Item
        </button>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:5,maxHeight:260,overflowY:"auto",paddingRight:2}}>
        {items.length===0&&<div style={{fontSize:12,opacity:0.35,textAlign:"center",padding:"20px 0"}}>No items yet — add one!</div>}
        {items.map((item,idx)=>(
          <div key={item.id} onClick={()=>onSelect(item.id===selected?null:item.id)}
            style={{padding:"8px 10px",borderRadius:8,cursor:"pointer",border:`2px solid ${selected===item.id?colorOf(idx):(dark?"#1e293b":"#e2e8f0")}`,background:dark?"#020617":"#f8fafc",transition:"border-color 0.15s"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:6}}>
              <div style={{display:"flex",alignItems:"center",gap:7,flex:1,minWidth:0}}>
                <div style={{width:9,height:9,borderRadius:2,background:colorOf(idx),flexShrink:0}}/>
                <input value={item.label} onClick={e=>e.stopPropagation()}
                  onChange={e=>onUpdate(item.id,{label:e.target.value})}
                  style={{border:"none",background:"transparent",color:dark?"#f1f5f9":"#1e293b",fontSize:13,fontWeight:600,flex:1,minWidth:0,fontFamily:"inherit",outline:"none"}}/>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:5,fontSize:10,opacity:0.5,flexShrink:0}}>
                <span>C{item.colStart}–{item.colEnd}</span>
                <span>R{item.rowStart}–{item.rowEnd}</span>
                <button onClick={e=>{e.stopPropagation();onRemove(item.id);}}
                  style={{background:"none",border:"none",cursor:"pointer",color:"#ef4444",fontWeight:700,fontSize:15,padding:"0 2px",lineHeight:1}}>×</button>
              </div>
            </div>
            {selected===item.id&&(
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginTop:9}} onClick={e=>e.stopPropagation()}>
                {[["Col Start","colStart"],["Col End","colEnd"],["Row Start","rowStart"],["Row End","rowEnd"]].map(([l,k])=>(
                  <div key={k}>
                    <label style={{fontSize:10,opacity:0.45,display:"block",marginBottom:3}}>{l}</label>
                    <input type="number" min={1} max={13} value={item[k]}
                      onChange={e=>onUpdate(item.id,{[k]:Number(e.target.value)})}
                      style={inp()}/>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── GridCanvas ─────────────────────────────────────────────────────────────
function GridCanvas({state,selected,onSelect,dark,border}){
  const {cols,rows,colSizes,rowSizes,gap,items}=state;
  const ghosts=[];
  for(let r=1;r<=rows;r++) for(let c=1;c<=cols;c++) ghosts.push({r,c});
  return(
    <div style={{flex:1,background:dark?"#020617":"#eef2f7",borderRadius:10,padding:14,border:`1.5px solid ${border}`,overflow:"auto",minHeight:240}}>
      <div style={{display:"grid",gridTemplateColumns:colSizes.join(" "),gridTemplateRows:rowSizes.join(" "),gap:`${gap}px`,minHeight:220}}>
        {ghosts.map(({r,c})=>(
          <div key={`g-${r}-${c}`} style={{gridColumn:`${c}/${c+1}`,gridRow:`${r}/${r+1}`,background:dark?"rgba(255,255,255,0.025)":"rgba(0,0,0,0.03)",border:`1px dashed ${dark?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.1)"}`,borderRadius:5,minHeight:36}}/>
        ))}
        {items.map((item,idx)=>(
          <div key={item.id} onClick={()=>onSelect(item.id===selected?null:item.id)}
            style={{
              gridColumn:`${item.colStart}/${item.colEnd}`,gridRow:`${item.rowStart}/${item.rowEnd}`,
              background:`${colorOf(idx)}20`,border:`2.5px solid ${colorOf(idx)}${selected===item.id?"":"88"}`,
              borderRadius:7,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
              cursor:"pointer",padding:8,transition:"all 0.15s",
              boxShadow:selected===item.id?`0 0 0 3px ${colorOf(idx)}30`:"none",
              zIndex:1,minHeight:36,
            }}>
            <span style={{fontSize:12,fontWeight:700,color:colorOf(idx),textAlign:"center",wordBreak:"break-word"}}>{item.label}</span>
            <span style={{fontSize:9,opacity:0.5,marginTop:2,color:dark?"#94a3b8":"#64748b"}}>c{item.colStart}–{item.colEnd} r{item.rowStart}–{item.rowEnd}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── CodePanel ──────────────────────────────────────────────────────────────
function CodePanel({state,dark,border,accent,isMobile}){
  const [tab,setTab]=useState("css");
  const [copied,setCopied]=useState(false);
  const tabs={css:genCSS(state),html:genHTML(state),tailwind:genTailwind(state)};
  const code=tabs[tab];

  const copy=()=>{
    navigator.clipboard.writeText(code).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),1800);});
  };
  const download=()=>{
    const ext=tab==="html"?"html":"css";
    const blob=new Blob([code],{type:"text/plain"});
    const a=document.createElement("a");
    a.href=URL.createObjectURL(blob);
    a.download=`gridify-export.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  };

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden",minHeight:isMobile?300:0}}>
      {/* Tab bar + action buttons */}
      <div style={{display:"flex",alignItems:"center",borderBottom:`1.5px solid ${border}`,flexShrink:0,flexWrap:"wrap",gap:0}}>
        <div style={{display:"flex"}}>
          {["css","html","tailwind"].map(t=>(
            <button key={t} onClick={()=>setTab(t)}
              style={{padding:"9px 14px",border:"none",background:"transparent",color:tab===t?(dark?"#f1f5f9":"#0f172a"):(dark?"#475569":"#94a3b8"),fontWeight:tab===t?700:500,fontSize:11,cursor:"pointer",borderBottom:tab===t?`2.5px solid ${accent}`:"2.5px solid transparent",fontFamily:"inherit",letterSpacing:"0.07em",textTransform:"uppercase",transition:"all 0.15s",outline:"none"}}>
              {t}
            </button>
          ))}
        </div>
        <div style={{flex:1}}/>
        {/* ── Download button – always visible, prominent ── */}
        <button onClick={download}
          style={{
            display:"flex",alignItems:"center",gap:6,
            padding:"7px 14px",
            border:`2px solid ${accent}`,
            background:dark?"rgba(99,102,241,0.12)":"rgba(99,102,241,0.08)",
            color:accent,
            borderRadius:7,margin:"4px 4px 4px 0",
            fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",
            transition:"all 0.15s",flexShrink:0,
          }}
          onMouseEnter={e=>{e.currentTarget.style.background=accent;e.currentTarget.style.color="#fff";}}
          onMouseLeave={e=>{e.currentTarget.style.background=dark?"rgba(99,102,241,0.12)":"rgba(99,102,241,0.08)";e.currentTarget.style.color=accent;}}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Download
        </button>
        <button onClick={copy}
          style={{
            padding:"7px 14px",border:"none",
            background:copied?"#22c55e":accent,
            color:"#fff",borderRadius:7,
            margin:"4px 6px 4px 0",
            fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",
            transition:"background 0.2s",flexShrink:0,
          }}>
          {copied?"✓ Copied!":"Copy"}
        </button>
      </div>
      {/* Code area */}
      <pre style={{flex:1,overflow:"auto",padding:"14px 16px",margin:0,fontSize:12,lineHeight:1.75,fontFamily:"'JetBrains Mono','Fira Code',monospace",color:dark?"#a5b4fc":"#4338ca",background:dark?"#020617":"#fafafe",whiteSpace:"pre-wrap",wordBreak:"break-word"}}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────
export default function App(){
  const [dark,setDark]=useState(true);
  const [state,setState]=useState(initial);
  const dispatch=useCallback((a)=>setState(s=>reducer(s,a)),[]);
  const [selected,setSelected]=useState(null);
  const bp=useBreakpoint();
  // Mobile tabs: "controls" | "canvas" | "code"
  const [mobileTab,setMobileTab]=useState("canvas");

  const isMobile=bp==="mobile";
  const isTablet=bp==="tablet";

  const accent="#6366f1";
  const bg=dark?"#030712":"#f1f5f9";
  const surface=dark?"#0f172a":"#ffffff";
  const border=dark?"#1e293b":"#e2e8f0";
  const text=dark?"#f1f5f9":"#0f172a";
  const muted=dark?"#475569":"#94a3b8";

  const panel={background:surface,border:`1.5px solid ${border}`,borderRadius:12,padding:16,overflow:"hidden"};

  // ── Header ──
  const header=(
    <header style={{padding:isMobile?"10px 14px":"12px 20px",borderBottom:`1.5px solid ${border}`,display:"flex",alignItems:"center",gap:10,background:surface,position:"sticky",top:0,zIndex:100,flexShrink:0}}>
      <div style={{display:"flex",alignItems:"center",gap:8,flex:1,minWidth:0}}>
        <div style={{width:28,height:28,borderRadius:7,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,boxShadow:"0 2px 8px #6366f144",flexShrink:0}}>⊞</div>
        <span style={{fontSize:15,fontWeight:700,letterSpacing:"-0.025em",whiteSpace:"nowrap"}}>Gridify</span>
        {!isMobile&&<span style={{fontSize:11,opacity:0.35,marginLeft:2,whiteSpace:"nowrap"}}>CSS Grid Visualizer</span>}
      </div>
      <div style={{display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
        {!isMobile&&<span style={{fontSize:11,opacity:0.4,fontWeight:500}}>{state.cols}×{state.rows} · {state.items.length} items</span>}
        <ThemeToggle dark={dark} onToggle={()=>setDark(d=>!d)}/>
      </div>
    </header>
  );

  // ── Mobile bottom tab bar ──
  const mobileTabs=(
    <div style={{display:"flex",borderTop:`1.5px solid ${border}`,background:surface,flexShrink:0}}>
      {[["canvas","⊞","Preview"],["controls","⚙","Settings"],["code","‹/›","Code"]].map(([id,icon,label])=>(
        <button key={id} onClick={()=>setMobileTab(id)}
          style={{flex:1,padding:"10px 4px",border:"none",background:"transparent",color:mobileTab===id?accent:muted,fontFamily:"inherit",fontSize:10,fontWeight:mobileTab===id?700:500,cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:3,borderTop:mobileTab===id?`2.5px solid ${accent}`:"2.5px solid transparent",transition:"all 0.15s"}}>
          <span style={{fontSize:16}}>{icon}</span>
          {label}
        </button>
      ))}
    </div>
  );

  // ── Shared panel contents ──
  const controlsContent=(
    <>
      <div style={panel}><ControlsPanel state={state} dispatch={dispatch} dark={dark} border={border} accent={accent}/></div>
      <div style={panel}><ItemList items={state.items} selected={selected} onSelect={setSelected} onAdd={()=>dispatch({type:"ADD_ITEM"})} onRemove={id=>dispatch({type:"REMOVE_ITEM",id})} onUpdate={(id,patch)=>dispatch({type:"UPDATE_ITEM",id,patch})} dark={dark} border={border} accent={accent}/></div>
    </>
  );
  const canvasContent=(
    <div style={{...panel,display:"flex",flexDirection:"column",flex:1,minHeight:0,overflow:"hidden"}}>
      <div style={{fontSize:10,fontWeight:600,letterSpacing:"0.09em",textTransform:"uppercase",opacity:0.3,marginBottom:10}}>
        Live Preview — {state.cols} cols × {state.rows} rows
      </div>
      <GridCanvas state={state} selected={selected} onSelect={setSelected} dark={dark} border={border}/>
    </div>
  );
  const codeContent=(
    <div style={{...panel,padding:0,display:"flex",flexDirection:"column",flex:1,minHeight:0,overflow:"hidden"}}>
      <CodePanel state={state} dark={dark} border={border} accent={accent} isMobile={isMobile}/>
    </div>
  );

  // ── MOBILE layout ──
  if(isMobile){
    return(
      <div style={{height:"100dvh",display:"flex",flexDirection:"column",background:bg,color:text,fontFamily:"'DM Sans',system-ui,sans-serif",overflow:"hidden"}}>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet"/>
        <style>{`*{box-sizing:border-box}body{overscroll-behavior:none}input[type=number]::-webkit-inner-spin-button{opacity:.4}`}</style>
        {header}
        <div style={{flex:1,overflow:"auto",padding:10,display:"flex",flexDirection:"column",gap:10}}>
          {mobileTab==="controls"&&controlsContent}
          {mobileTab==="canvas"&&canvasContent}
          {mobileTab==="code"&&codeContent}
        </div>
        {mobileTabs}
      </div>
    );
  }

  // ── TABLET layout (2-col, no fixed code panel — code slides in below canvas) ──
  if(isTablet){
    return(
      <div style={{height:"100dvh",display:"flex",flexDirection:"column",background:bg,color:text,fontFamily:"'DM Sans',system-ui,sans-serif",overflow:"hidden"}}>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet"/>
        <style>{`*{box-sizing:border-box}body{overscroll-behavior:none}input[type=number]::-webkit-inner-spin-button{opacity:.4}`}</style>
        {header}
        <div style={{flex:1,display:"grid",gridTemplateColumns:"260px 1fr",gap:12,padding:12,minHeight:0,overflow:"hidden"}}>
          {/* Left */}
          <div style={{display:"flex",flexDirection:"column",gap:10,overflowY:"auto"}}>
            {controlsContent}
          </div>
          {/* Right: canvas + code stacked */}
          <div style={{display:"flex",flexDirection:"column",gap:10,overflowY:"auto",minHeight:0}}>
            {canvasContent}
            <div style={{...panel,padding:0,minHeight:320,display:"flex",flexDirection:"column"}}>
              <CodePanel state={state} dark={dark} border={border} accent={accent}/>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── DESKTOP layout (3-col) ──
  return(
    <div style={{height:"100dvh",display:"flex",flexDirection:"column",background:bg,color:text,fontFamily:"'DM Sans',system-ui,sans-serif",overflow:"hidden"}}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet"/>
      <style>{`*{box-sizing:border-box}body{overscroll-behavior:none}input[type=number]::-webkit-inner-spin-button{opacity:.4}`}</style>
      {header}
      <div style={{flex:1,display:"grid",gridTemplateColumns:"280px 1fr 340px",gap:14,padding:14,minHeight:0,overflow:"hidden"}}>
        {/* Col 1: Controls + Items */}
        <div style={{display:"flex",flexDirection:"column",gap:12,overflowY:"auto",paddingRight:2}}>
          {controlsContent}
        </div>
        {/* Col 2: Canvas */}
        {canvasContent}
        {/* Col 3: Code */}
        <div style={{...panel,padding:0,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          <CodePanel state={state} dark={dark} border={border} accent={accent}/>
        </div>
      </div>
    </div>
  );
}
