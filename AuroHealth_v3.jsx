import { useState, useEffect, useRef, useCallback } from "react";

// ─── FONTS & GLOBAL ───────────────────────────────────────────────────────────
function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500;600&family=Cinzel:wght@400;500;600&display=swap');
      *, *::before, *::after { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
      html, body { margin: 0; padding: 0; background: #06040f; overflow-x: hidden; }
      ::-webkit-scrollbar { width: 3px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb { background: rgba(180,140,255,0.2); border-radius: 2px; }
      input, textarea { -webkit-appearance: none; appearance: none; outline: none; }
      input[type=range] { -webkit-appearance: none; height: 3px; border-radius: 2px; background: rgba(255,255,255,0.1); }
      input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: linear-gradient(135deg,#c9a227,#f0d060); cursor: pointer; }

      @keyframes aura-spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      @keyframes aura-pulse { 0%,100%{opacity:.5;transform:scale(1)} 50%{opacity:.9;transform:scale(1.04)} }
      @keyframes slide-up { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
      @keyframes fade-in { from{opacity:0} to{opacity:1} }
      @keyframes scale-in { from{opacity:0;transform:scale(.94)} to{opacity:1;transform:scale(1)} }
      @keyframes number-rise { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
      @keyframes gentle-glow { 0%,100%{box-shadow:0 0 20px rgba(180,120,255,.2)} 50%{box-shadow:0 0 40px rgba(180,120,255,.45)} }
      @keyframes dot-bounce { 0%,80%,100%{transform:translateY(0);opacity:.5} 40%{transform:translateY(-5px);opacity:1} }
      @keyframes breathe-in { 0%{transform:scale(1);opacity:.6} 100%{transform:scale(1.4);opacity:1} }
      @keyframes breathe-out { 0%{transform:scale(1.4);opacity:1} 100%{transform:scale(1);opacity:.6} }
      @keyframes crisis-pulse { 0%,100%{box-shadow:0 0 0 0 rgba(192,57,43,.4)} 50%{box-shadow:0 0 0 12px rgba(192,57,43,0)} }
      @keyframes shimmer-gold {
        0%{background-position:-200% center}
        100%{background-position:200% center}
      }
      @keyframes wave {
        0%,100%{transform:scaleY(1)} 50%{transform:scaleY(2)}
      }
      @keyframes card-in {
        from{opacity:0;transform:translateY(16px)}
        to{opacity:1;transform:translateY(0)}
      }
      @keyframes intention-glow {
        0%,100%{text-shadow:0 0 8px rgba(201,162,39,0.3)}
        50%{text-shadow:0 0 20px rgba(201,162,39,0.7)}
      }
    `}</style>
  );
}

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const T = {
  bg:"#06040f", bgCard:"rgba(255,255,255,0.03)", border:"rgba(255,255,255,0.07)",
  borderGold:"rgba(201,162,39,0.3)", borderPurple:"rgba(180,120,255,0.2)",
  gold:"#c9a227", goldLight:"#f0d060",
  goldGrad:"linear-gradient(135deg,#c9a227 0%,#f0d060 50%,#c9a227 100%)",
  purple:"#9b6dff", purpleDeep:"#5a2fa8",
  purpleGrad:"linear-gradient(135deg,#4a1fa0 0%,#7b4fff 100%)",
  purpleSoft:"rgba(155,109,255,0.12)",
  text:"#f0eaf8", textSub:"rgba(240,234,248,0.55)", textMuted:"rgba(240,234,248,0.3)",
  fontDisplay:"'Cormorant Garamond',serif", fontUI:"'DM Sans',sans-serif", fontCeremony:"'Cinzel',serif",
  r:{sm:8,md:14,lg:20,xl:28,full:999}, shadow:"0 4px 24px rgba(0,0,0,0.4)",
};

const AURA_LEVELS = [
  {min:0,max:19,label:"Baixa",color:"#c0392b",grad:"linear-gradient(135deg,#8b0000,#c0392b)"},
  {min:20,max:39,label:"Instável",color:"#e67e22",grad:"linear-gradient(135deg,#8b4000,#e67e22)"},
  {min:40,max:59,label:"Neutra",color:"#3498db",grad:"linear-gradient(135deg,#1a3d6b,#3498db)"},
  {min:60,max:74,label:"Boa",color:"#27ae60",grad:"linear-gradient(135deg,#0a3d1a,#27ae60)"},
  {min:75,max:89,label:"Alta",color:"#8e44ad",grad:"linear-gradient(135deg,#4a0080,#8e44ad)"},
  {min:90,max:100,label:"Excelente",color:"#c9a227",grad:"linear-gradient(135deg,#6b4000,#f0d060)"},
];
const getAuraLevel = (s) => AURA_LEVELS.find(l=>s>=l.min&&s<=l.max)||AURA_LEVELS[2];

const SIGNS = [
  {name:"Áries",symbol:"♈",dates:"21 Mar–19 Abr",element:"Fogo",ruling:"Marte",traits:["corajoso","impulsivo","pioneiro","energético"],color:"#e74c3c",emoji:"🔥",description:"Áries é o primeiro signo do zodíaco, simbolizando novos começos e iniciativa. Energia direta, apaixonada e cheia de determinação.",todayEnergy:"Energia de liderança ativa. Ótimo dia para iniciar projetos.",compatibility:["Leão","Sagitário","Gêmeos"]},
  {name:"Touro",symbol:"♉",dates:"20 Abr–20 Mai",element:"Terra",ruling:"Vênus",traits:["estável","sensual","persistente","prático"],color:"#27ae60",emoji:"🌱",description:"Touro valoriza segurança, prazer e beleza. Signo de paciência e construção sólida.",todayEnergy:"Dia para cultivar. Invista em relacionamentos e estabilidade.",compatibility:["Virgem","Capricórnio","Câncer"]},
  {name:"Gêmeos",symbol:"♊",dates:"21 Mai–20 Jun",element:"Ar",ruling:"Mercúrio",traits:["versátil","curioso","comunicativo","adaptável"],color:"#f39c12",emoji:"💨",description:"Gêmeos é o signo da dualidade e da comunicação. Mente ágil e curiosidade intelectual.",todayEnergy:"Mente acelerada. Excelente para comunicação e aprendizado.",compatibility:["Libra","Aquário","Áries"]},
  {name:"Câncer",symbol:"♋",dates:"21 Jun–22 Jul",element:"Água",ruling:"Lua",traits:["intuitivo","protetor","emocional","família"],color:"#3498db",emoji:"🌊",description:"Câncer é profundamente intuitivo e emocional. Conectado ao lar e à família.",todayEnergy:"Dia de cuidar e ser cuidado. Conexões emocionais em foco.",compatibility:["Escorpião","Peixes","Touro"]},
  {name:"Leão",symbol:"♌",dates:"23 Jul–22 Ago",element:"Fogo",ruling:"Sol",traits:["generoso","carismático","criativo","orgulhoso"],color:"#e67e22",emoji:"☀️",description:"Leão irradia luz e generosidade. Sua presença ilumina ambientes.",todayEnergy:"Brilhe. Sua energia criativa está no pico hoje.",compatibility:["Áries","Sagitário","Gêmeos"]},
  {name:"Virgem",symbol:"♍",dates:"23 Ago–22 Set",element:"Terra",ruling:"Mercúrio",traits:["analítico","metódico","prestativo","preciso"],color:"#8e44ad",emoji:"🌿",description:"Virgem busca perfeição e ordem. Mente analítica e desejo de ser útil.",todayEnergy:"Organize, planeje e refine. Sua clareza mental está aguçada.",compatibility:["Touro","Capricórnio","Câncer"]},
  {name:"Libra",symbol:"♎",dates:"23 Set–22 Out",element:"Ar",ruling:"Vênus",traits:["equilibrado","diplomático","estético","sociável"],color:"#16a085",emoji:"⚖️",description:"Libra busca harmonia e beleza. Diplomata natural.",todayEnergy:"Busque equilíbrio. Relações pedem atenção e delicadeza.",compatibility:["Gêmeos","Aquário","Sagitário"]},
  {name:"Escorpião",symbol:"♏",dates:"23 Out–21 Nov",element:"Água",ruling:"Plutão",traits:["intenso","misterioso","transformador","passional"],color:"#8b0000",emoji:"🦂",description:"Escorpião mergulha fundo. Transformação é sua essência.",todayEnergy:"Mergulhe fundo. Insights poderosos chegam das profundezas.",compatibility:["Câncer","Peixes","Virgem"]},
  {name:"Sagitário",symbol:"♐",dates:"22 Nov–21 Dez",element:"Fogo",ruling:"Júpiter",traits:["aventureiro","filosófico","otimista","livre"],color:"#d35400",emoji:"🏹",description:"Sagitário expande horizontes em jornadas físicas e espirituais.",todayEnergy:"Expanda. O universo conspira a seu favor hoje.",compatibility:["Áries","Leão","Aquário"]},
  {name:"Capricórnio",symbol:"♑",dates:"22 Dez–19 Jan",element:"Terra",ruling:"Saturno",traits:["ambicioso","disciplinado","responsável","pragmático"],color:"#2c3e50",emoji:"🏔️",description:"Capricórnio constrói com paciência e determinação.",todayEnergy:"Trabalhe com foco. Cada passo conta para seus objetivos.",compatibility:["Touro","Virgem","Peixes"]},
  {name:"Aquário",symbol:"♒",dates:"20 Jan–18 Fev",element:"Ar",ruling:"Urano",traits:["inovador","humanista","independente","visionário"],color:"#2980b9",emoji:"⚡",description:"Aquário vive no futuro, revolucionando o mundo por ideias.",todayEnergy:"Inove. Suas ideias mais ousadas merecem sair do papel.",compatibility:["Gêmeos","Libra","Sagitário"]},
  {name:"Peixes",symbol:"♓",dates:"19 Fev–20 Mar",element:"Água",ruling:"Netuno",traits:["intuitivo","compassivo","artístico","espiritual"],color:"#6c5ce7",emoji:"🐟",description:"Peixes habita entre mundos. Intuição profunda e compaixão ilimitada.",todayEnergy:"Ouça sua intuição. O que parece sonho pode ser guia.",compatibility:["Câncer","Escorpião","Capricórnio"]},
];

const MOON_PHASES = [
  {name:"Lua Nova",symbol:"🌑",energy:"Intenções e novos começos",advice:"Plante sementes. Defina o que deseja criar."},
  {name:"Lua Crescente",symbol:"🌒",energy:"Ação e construção",advice:"Avance com determinação. A maré está a seu favor."},
  {name:"Quarto Crescente",symbol:"🌓",energy:"Desafios e ajustes",advice:"Enfrente obstáculos com flexibilidade."},
  {name:"Gibosa Crescente",symbol:"🌔",energy:"Refinamento",advice:"Aperfeiçoe o que já construiu."},
  {name:"Lua Cheia",symbol:"🌕",energy:"Culminação e clareza",advice:"Colha resultados. Ilumine o que precisa ser visto."},
  {name:"Gibosa Minguante",symbol:"🌖",energy:"Gratidão",advice:"Agradeça o que recebeu. Compartilhe abundância."},
  {name:"Último Quarto",symbol:"🌗",energy:"Liberação",advice:"Solte o que não serve mais."},
  {name:"Lua Minguante",symbol:"🌘",energy:"Descanso e reflexão",advice:"Recarregue. O silêncio tem respostas."},
];

// ─── ORACLE AI ────────────────────────────────────────────────────────────────
const ORACLE_PATTERNS = [
  {keywords:["ansios","ansied","nervos","preocup"],responses:[
    "Percebo que a ansiedade está pesando agora. Isso é real e válido.\n\nUma coisa que pode ajudar imediatamente: respire fundo 4 vezes — inspire em 4 tempos, segure por 4, expire em 6. Isso ativa o sistema parassimpático.\n\nQuer conversar mais sobre o que está sentindo?",
    "A ansiedade muitas vezes é energia não canalizada. Seu corpo está tentando te dizer algo.\n\nEssa preocupação é sobre algo concreto que você pode agir agora, ou algo fora do seu controle? Posso ajudar a organizar o que está dentro da sua esfera de ação.",
  ]},
  {keywords:["triste","deprim","choran","perdid","vazio","nao consigo","não consigo","desesper","sofrendo","mal"],responses:[
    "Parece que hoje foi pesado. Você não precisa passar por isso sozinho.\n\nO que você está sentindo é real e merece atenção. Às vezes, a escuridão é parte do ciclo — como a lua, cada fase tem seu propósito.\n\nMe conta o que está acontecendo? Posso te ajudar a organizar esse momento em passos pequenos, sem pressão.",
    "Estou aqui com você. Esse vazio que você descreve... ele tem uma forma? É cansaço, perda, incerteza?\n\nNão precisa ter a resposta agora. Nomear o que sentimos já alivia um pouco. Estou ouvindo.",
  ]},
  {keywords:["medita","meditar","mindful","respirac","foco","calma"],responses:[
    "A meditação é uma das práticas mais poderosas para elevar a aura. Mesmo 10 minutos por dia cria mudanças mensuráveis em semanas.\n\nUma técnica simples: sente-se confortavelmente, feche os olhos, observe sua respiração sem tentar controlar. Quando a mente divagar, retorne gentilmente. Sem julgamento.",
    "Para aprofundar sua prática, experimente body scan: percorra mentalmente cada parte do corpo de baixo para cima, soltando tensão. Leva 15 minutos e é transformador para quem carrega muito na postura.",
  ]},
  {keywords:["dormir","insonia","insônia","cansad","sono","acordei"],responses:[
    "O sono é quando a aura se restaura profundamente. Se estiver prejudicado, toda a sua energia fica comprometida.\n\nPráticas que funcionam:\n• Evite telas 1h antes de dormir\n• Temperatura fria no quarto (18-20°C)\n• Técnica 4-7-8: inspire 4, segure 7, expire 8\n• Escreva brevemente o dia antes de dormir\n\nAlgo específico está te impedindo de dormir bem?",
  ]},
  {keywords:["habit","hábito","rotina","disciplin"],responses:[
    "Hábitos são o alicerce da sua aura. Não é sobre perfeição — é sobre direção.\n\nO sistema que funciona: escolha 1-3 hábitos inegociáveis por vez. Não dez. Três, no máximo. Construa identidade em torno deles: não 'vou caminhar', mas 'sou alguém que caminha'.",
  ]},
  {keywords:["signo","astro","mapa","lua","planeta"],responses:[
    "A astrologia é um sistema simbólico sofisticado desenvolvido por milênios de observação humana.\n\nCada planeta representa uma energia psíquica. O Sol é sua identidade central. A Lua é sua vida emocional. O Ascendente é como você aparece para o mundo.\n\nQual aspecto do seu mapa quer explorar?",
  ]},
  {keywords:["aura","energia","vibrac"],responses:[
    "Sua aura é calculada com base em dados reais: sono, meditação, movimento, estado emocional e hábitos.\n\nUm dia difícil não define você. O que mais impacta a aura são padrões consistentes ao longo do tempo.\n\nO que você sente que está mais impactando sua energia atualmente?",
  ]},
  {keywords:["obrigad","valeu","ajudou","grat"],responses:[
    "Fico feliz em poder contribuir para sua jornada. 🌟\n\nGratidão também eleva a aura — você praticando isso é parte do caminho.",
  ]},
];

function getOracleResponse(msg, sign) {
  const low = msg.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  for (const p of ORACLE_PATTERNS) {
    if (p.keywords.some(k=>low.includes(k))) {
      return p.responses[Math.floor(Math.random()*p.responses.length)];
    }
  }
  const s = sign ? SIGNS.find(x=>x.name===sign) : null;
  const defs = [
    `Baseado na energia atual${s?` e no seu signo ${s.name} (${s.symbol})`:""}${s?`\n\n${s.todayEnergy}`:""}\n\nO que mais te move hoje? Posso aprofundar qualquer aspecto da sua jornada.`,
    `Cada pergunta que você traz revela algo sobre onde sua energia está sendo direcionada.\n\nMe conta mais — o contexto sempre enriquece a orientação que posso oferecer.`,
  ];
  return defs[Math.floor(Math.random()*defs.length)];
}

// ─── STORAGE ──────────────────────────────────────────────────────────────────
const SK = "aurohealth_v3";
const load = ()=>{ try{return JSON.parse(localStorage.getItem(SK)||"{}")}catch{return{}} };
const save = (d)=>{ try{localStorage.setItem(SK,JSON.stringify({...load(),...d}))}catch{} };

function calcAuraScore(data) {
  let score = data.baseAura||50;
  if(data.meditated) score += data.meditationFull ? 8:4;
  if(data.steps) score += Math.min(8,(data.steps/10000)*8);
  if(data.sleepHours) score += data.sleepHours>=7?5:data.sleepHours>=6?2:-3;
  if(data.habitsBroken) score -= data.habitsBroken*5;
  if(data.habitsKept) score += data.habitsKept*4;
  if(data.emotionalScore) score += (data.emotionalScore-5)*1.5;
  return Math.max(0,Math.min(100,Math.round(score)));
}

// ─── BASE COMPONENTS ──────────────────────────────────────────────────────────
function AuraRing({score,size=200,showLabel=true,animate=true}) {
  const [disp,setDisp]=useState(animate?0:score);
  const level=getAuraLevel(score);
  const r=size/2-16, circ=2*Math.PI*r;
  const offset=circ-(disp/100)*circ;
  useEffect(()=>{
    if(!animate)return;
    let fr,cur=0;
    const step=()=>{cur+=1.2;if(cur>=score){setDisp(score);return;}setDisp(Math.round(cur));fr=requestAnimationFrame(step)};
    fr=requestAnimationFrame(step);
    return()=>cancelAnimationFrame(fr);
  },[score,animate]);
  return (
    <div style={{position:"relative",width:size,height:size,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{position:"absolute",inset:-12,borderRadius:"50%",background:`radial-gradient(circle,${level.color}30 0%,transparent 70%)`,animation:"aura-pulse 3s ease-in-out infinite"}}/>
      <svg width={size} height={size} style={{position:"absolute",top:0,left:0,transform:"rotate(-90deg)"}}>
        <defs>
          <linearGradient id={`rg${size}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={level.color}/>
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.9"/>
            <stop offset="100%" stopColor={level.color}/>
          </linearGradient>
        </defs>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={6}/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={`url(#rg${size})`} strokeWidth={7}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{transition:"stroke-dashoffset 0.08s linear",filter:`drop-shadow(0 0 8px ${level.color})`}}/>
      </svg>
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",zIndex:1}}>
        <span style={{fontSize:size*.26,fontWeight:600,fontFamily:T.fontDisplay,color:level.color,lineHeight:1,animation:"number-rise .5s ease"}}>{disp}</span>
        {showLabel&&<>
          <span style={{fontSize:size*.07,color:"rgba(255,255,255,.4)",fontFamily:T.fontUI,marginTop:2}}>/ 100</span>
          <span style={{fontSize:size*.075,color:level.color,fontFamily:T.fontCeremony,letterSpacing:2,marginTop:4,textTransform:"uppercase"}}>{level.label}</span>
        </>}
      </div>
    </div>
  );
}

function Card({children,style,onClick,glow}) {
  return (
    <div onClick={onClick} style={{
      background:T.bgCard, border:`1px solid ${glow?T.borderPurple:T.border}`,
      borderRadius:T.r.lg, padding:"18px 20px", cursor:onClick?"pointer":"default",
      transition:"all .2s ease", animation:"card-in .4s ease both",
      boxShadow:glow?"0 0 30px rgba(155,109,255,.1)":"none", ...style,
    }}>{children}</div>
  );
}

function Badge({children,color}) {
  return <span style={{display:"inline-block",padding:"3px 10px",borderRadius:T.r.full,background:`${color||T.gold}20`,border:`1px solid ${color||T.gold}40`,color:color||T.goldLight,fontSize:11,fontFamily:T.fontUI,fontWeight:500}}>{children}</span>;
}

function ProgressBar({value,max=100,color,height=4}) {
  return (
    <div style={{height,borderRadius:T.r.full,background:"rgba(255,255,255,.07)",overflow:"hidden"}}>
      <div style={{height:"100%",width:`${Math.min(100,(value/max)*100)}%`,borderRadius:T.r.full,background:color||T.goldGrad,transition:"width 1s ease"}}/>
    </div>
  );
}

function SectionTitle({children,sub,style}) {
  return (
    <div style={{marginBottom:20,...style}}>
      <h2 style={{fontFamily:T.fontDisplay,fontSize:26,fontWeight:400,color:T.text,margin:"0 0 4px",letterSpacing:.5}}>{children}</h2>
      {sub&&<p style={{fontFamily:T.fontUI,fontSize:13,color:T.textMuted,margin:0}}>{sub}</p>}
    </div>
  );
}

const appContainer={maxWidth:430,margin:"0 auto",background:T.bg,minHeight:"100vh",position:"relative",overflow:"hidden"};
const screenPad={padding:"24px 16px 100px",maxWidth:430,margin:"0 auto"};
const labelStyle={fontFamily:T.fontUI,fontSize:11,color:T.textMuted,letterSpacing:1.5,textTransform:"uppercase",display:"block",marginBottom:8};
const inputStyle={width:"100%",padding:"13px 16px",borderRadius:T.r.md,background:"rgba(255,255,255,.04)",border:`1px solid ${T.border}`,color:T.text,fontFamily:T.fontUI,fontSize:14,outline:"none"};
function btnStyle(bg,color="#fff",border="none"){
  return {width:"100%",padding:"14px 24px",borderRadius:T.r.md,cursor:"pointer",background:bg,border,color,fontFamily:T.fontCeremony,fontSize:14,letterSpacing:1,transition:"opacity .2s",display:"block",fontWeight:500};
}

// ─── MODAL WRAPPER ────────────────────────────────────────────────────────────
function Modal({onClose,children}) {
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.85)",zIndex:500,display:"flex",alignItems:"flex-end",backdropFilter:"blur(6px)"}} onClick={onClose}>
      <div style={{background:"#0d0a1e",borderRadius:"24px 24px 0 0",padding:28,width:"100%",maxWidth:430,margin:"0 auto",border:`1px solid ${T.borderPurple}`,animation:"slide-up .3s ease"}} onClick={e=>e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 1 — DAILY INTENTION BANNER
// ─────────────────────────────────────────────────────────────────────────────
function IntentionBanner({user,onUpdate}) {
  const today = new Date().toDateString();
  const hasToday = user.intentionDate === today && user.intention;
  const [show,setShow]=useState(!hasToday);
  const [val,setVal]=useState("");
  const [submitted,setSubmitted]=useState(hasToday);

  function submit() {
    if(!val.trim()) return;
    onUpdate({intention:val.trim(),intentionDate:today});
    setSubmitted(true); setShow(false);
  }

  if(submitted && user.intention) return (
    <div style={{
      margin:"0 0 16px",padding:"12px 18px",borderRadius:T.r.lg,
      background:"rgba(201,162,39,0.07)",border:`1px solid rgba(201,162,39,0.2)`,
      display:"flex",gap:12,alignItems:"center",
    }}>
      <span style={{fontSize:18}}>✦</span>
      <div style={{flex:1}}>
        <div style={{fontFamily:T.fontUI,fontSize:11,color:T.gold,letterSpacing:2,marginBottom:3}}>INTENÇÃO DE HOJE</div>
        <div style={{fontFamily:T.fontDisplay,fontSize:18,color:T.goldLight,fontStyle:"italic",animation:"intention-glow 3s ease-in-out infinite"}}>{user.intention}</div>
      </div>
      <button onClick={()=>{setSubmitted(false);setShow(true);}} style={{background:"transparent",border:"none",color:T.textMuted,fontSize:13,cursor:"pointer",fontFamily:T.fontUI}}>✎</button>
    </div>
  );

  if(!show) return null;

  return (
    <div style={{margin:"0 0 20px",padding:"20px 18px",borderRadius:T.r.lg,background:"linear-gradient(135deg,rgba(201,162,39,0.12),rgba(90,47,168,0.1))",border:`1px solid ${T.borderGold}`,animation:"card-in .4s ease"}}>
      <div style={{fontFamily:T.fontCeremony,fontSize:13,color:T.gold,letterSpacing:2,marginBottom:6}}>INTENÇÃO DO DIA</div>
      <p style={{fontFamily:T.fontUI,fontSize:13,color:T.textSub,marginBottom:14,lineHeight:1.6}}>Uma palavra ou frase que vai guiar sua energia hoje.</p>
      <input value={val} onChange={e=>setVal(e.target.value)} placeholder="Ex: leveza, foco, coragem..."
        onKeyDown={e=>e.key==="Enter"&&submit()}
        style={{...inputStyle,marginBottom:12}}/>
      <button onClick={submit} style={{...btnStyle(T.goldGrad,"#000"),fontSize:13,padding:"11px 20px"}}>Definir intenção</button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 2 — AURA TIMELINE
// ─────────────────────────────────────────────────────────────────────────────
function AuraTimeline({user}) {
  const entries = (load().diaryEntries||[]).slice(0,30);
  const today = new Date();
  const [selected,setSelected]=useState(null);

  // Build 30-day history from diary + base
  const days = Array.from({length:30},(_,i)=>{
    const d = new Date(today); d.setDate(d.getDate()-i);
    const ds = d.toLocaleDateString("pt-BR");
    const entry = entries.find(e=>e.date===ds);
    const score = entry
      ? calcAuraScore({baseAura:user.baseAura||50,emotionalScore:entry.mood,...entry})
      : Math.max(30,Math.min(95,(user.auraScore||55)+(Math.random()-.5)*24));
    return {date:ds,score:Math.round(score),entry,dayLabel:d.toLocaleDateString("pt-BR",{day:"2-digit",month:"short"}),dayShort:d.toLocaleDateString("pt-BR",{weekday:"short"}).slice(0,1).toUpperCase()};
  }).reverse();

  const maxS=Math.max(...days.map(d=>d.score));
  const minS=Math.min(...days.map(d=>d.score));

  return (
    <div>
      <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.gold,letterSpacing:2,marginBottom:14}}>LINHA DO TEMPO DA AURA — 30 DIAS</div>

      {/* Chart */}
      <div style={{overflowX:"auto",paddingBottom:8}}>
        <div style={{display:"flex",alignItems:"flex-end",gap:3,height:80,minWidth:Math.max(430,days.length*14)}}>
          {days.map((d,i)=>{
            const h=Math.max(8,((d.score-minS)/(maxS-minS+1))*72);
            const lv=getAuraLevel(d.score);
            const isSel=selected?.date===d.date;
            return (
              <div key={i} onClick={()=>setSelected(isSel?null:d)} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3,cursor:"pointer",minWidth:12}}>
                <div style={{width:"100%",maxWidth:10,borderRadius:"3px 3px 0 0",background:isSel?"#fff":lv.color,height:h,transition:"all .3s ease",filter:isSel?`drop-shadow(0 0 6px ${lv.color})`:"none",opacity:isSel?1:0.7}}/>
              </div>
            );
          })}
        </div>
        <div style={{display:"flex",gap:3,marginTop:4,minWidth:Math.max(430,days.length*14)}}>
          {days.map((d,i)=>(
            <div key={i} style={{flex:1,minWidth:12,textAlign:"center"}}>
              {i%5===0&&<span style={{fontFamily:T.fontUI,fontSize:8,color:T.textMuted}}>{d.dayShort}</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Selected day detail */}
      {selected&&(
        <div style={{marginTop:14,padding:"14px 16px",borderRadius:T.r.md,background:`${getAuraLevel(selected.score).color}15`,border:`1px solid ${getAuraLevel(selected.score).color}30`,animation:"scale-in .2s ease"}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
            <span style={{fontFamily:T.fontUI,fontSize:13,color:T.textSub}}>{selected.dayLabel}</span>
            <span style={{fontFamily:T.fontDisplay,fontSize:18,color:getAuraLevel(selected.score).color}}>Aura {selected.score}</span>
          </div>
          {selected.entry?(
            <>
              <div style={{display:"flex",gap:8,marginBottom:selected.entry.text?8:0}}>
                <Badge color={getAuraLevel(selected.score).color}>Humor {selected.entry.mood}/10</Badge>
                {Object.keys(selected.entry.habits||{}).length>0&&<Badge>Hábitos registrados</Badge>}
              </div>
              {selected.entry.text&&<p style={{fontFamily:T.fontUI,fontSize:13,color:T.textMuted,margin:0,lineHeight:1.6}}>{selected.entry.text.slice(0,120)}{selected.entry.text.length>120?"...":""}</p>}
            </>
          ):(
            <p style={{fontFamily:T.fontUI,fontSize:12,color:T.textMuted,margin:0}}>Sem registro neste dia.</p>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 3 — CRISIS MODE
// ─────────────────────────────────────────────────────────────────────────────
function CrisisMode({onClose,onSaveNote}) {
  const [step,setStep]=useState("breathing"); // breathing | message | note | done
  const [breathPhase,setBreathPhase]=useState("in"); // in | hold | out
  const [breathCount,setBreathCount]=useState(0);
  const [note,setNote]=useState("");
  const timerRef=useRef();

  // Breathing cycle: 4s in, 2s hold, 6s out
  useEffect(()=>{
    if(step!=="breathing") return;
    const cycle=[
      {phase:"in",dur:4000,label:"Inspire..."},
      {phase:"hold",dur:2000,label:"Segure..."},
      {phase:"out",dur:6000,label:"Expire..."},
    ];
    let ci=0;
    function runCycle() {
      const c=cycle[ci%3];
      setBreathPhase(c.phase);
      timerRef.current=setTimeout(()=>{
        ci++;
        if(Math.floor(ci/3)>=4){setStep("message");return;}
        setBreathCount(Math.floor(ci/3));
        runCycle();
      },c.dur);
    }
    runCycle();
    return()=>clearTimeout(timerRef.current);
  },[step]);

  const breathMessages={in:"Inspire...⬆",hold:"Segure...",out:"Expire...⬇"};
  const breathColors={in:"#3498db",hold:"#8e44ad",out:"#27ae60"};

  const comfortMsgs=[
    "Você está aqui. Isso é suficiente por agora.",
    "Esse momento vai passar. Você já atravessou outros.",
    "Você não precisa resolver tudo agora.",
    "É tudo bem não estar bem. Isso também faz parte.",
  ];

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.97)",zIndex:900,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:32,animation:"fade-in .5s ease"}}>
      {/* Close */}
      <button onClick={onClose} style={{position:"absolute",top:24,right:24,background:"transparent",border:"none",color:T.textMuted,fontSize:22,cursor:"pointer"}}>✕</button>

      {step==="breathing"&&(
        <div style={{textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",gap:24}}>
          <div style={{fontFamily:T.fontCeremony,fontSize:13,color:T.textMuted,letterSpacing:3}}>MODO CRISE · RESPIRE</div>
          <div style={{
            width:160,height:160,borderRadius:"50%",
            background:`radial-gradient(circle,${breathColors[breathPhase]}30,transparent 70%)`,
            border:`2px solid ${breathColors[breathPhase]}60`,
            display:"flex",alignItems:"center",justifyContent:"center",
            animation:breathPhase==="in"?"breathe-in 4s ease forwards":breathPhase==="out"?"breathe-out 6s ease forwards":"none",
            transition:"border-color .5s ease",
          }}>
            <span style={{fontFamily:T.fontDisplay,fontSize:20,color:breathColors[breathPhase],fontStyle:"italic"}}>{breathMessages[breathPhase]}</span>
          </div>
          <div style={{fontFamily:T.fontUI,fontSize:14,color:T.textSub}}>Ciclo {breathCount+1} de 4</div>
          <div style={{display:"flex",gap:8}}>
            {[0,1,2,3].map(i=>(
              <div key={i} style={{width:8,height:8,borderRadius:"50%",background:i<breathCount?T.purple:"rgba(255,255,255,.2)",transition:"background .3s"}}/>
            ))}
          </div>
          <button onClick={()=>setStep("message")} style={{...btnStyle("transparent",T.textMuted,`1px solid ${T.border}`),width:"auto",padding:"10px 24px",fontSize:13}}>Pular</button>
        </div>
      )}

      {step==="message"&&(
        <div style={{textAlign:"center",display:"flex",flexDirection:"column",gap:20,maxWidth:320}}>
          <div style={{fontSize:48}}>🌙</div>
          <h2 style={{fontFamily:T.fontDisplay,fontSize:28,fontWeight:300,color:T.text,margin:0,lineHeight:1.3}}>Você não está sozinho</h2>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {comfortMsgs.map((m,i)=>(
              <div key={i} style={{padding:"12px 16px",borderRadius:T.r.md,background:"rgba(155,109,255,.08)",border:`1px solid ${T.borderPurple}`,animation:`card-in .4s ${i*.1}s ease both`}}>
                <p style={{fontFamily:T.fontDisplay,fontSize:16,color:T.textSub,fontStyle:"italic",margin:0,lineHeight:1.5}}>{m}</p>
              </div>
            ))}
          </div>
          <button onClick={()=>setStep("note")} style={btnStyle(T.purpleGrad)}>Quero registrar como estou</button>
          <button onClick={onClose} style={{...btnStyle("transparent",T.textMuted,`1px solid ${T.border}`),fontSize:13}}>Estou melhor, obrigado</button>
        </div>
      )}

      {step==="note"&&(
        <div style={{display:"flex",flexDirection:"column",gap:16,width:"100%",maxWidth:360}}>
          <h2 style={{fontFamily:T.fontDisplay,fontSize:24,color:T.text,margin:0,fontWeight:300}}>Como você está se sentindo?</h2>
          <p style={{fontFamily:T.fontUI,fontSize:13,color:T.textMuted,margin:0,lineHeight:1.6}}>Sem julgamento. Sem pressão. Só escreva o que vier.</p>
          <textarea value={note} onChange={e=>setNote(e.target.value)} rows={5} placeholder="Escreva livremente..."
            style={{...inputStyle,resize:"none",lineHeight:1.7}}/>
          <button onClick={()=>{onSaveNote(note);setStep("done");}} style={btnStyle(T.purpleGrad)}>Salvar no diário</button>
          <button onClick={onClose} style={{...btnStyle("transparent",T.textMuted,`1px solid ${T.border}`),fontSize:13}}>Fechar sem salvar</button>
        </div>
      )}

      {step==="done"&&(
        <div style={{textAlign:"center",display:"flex",flexDirection:"column",gap:20,alignItems:"center"}}>
          <div style={{fontSize:56}}>✦</div>
          <h2 style={{fontFamily:T.fontDisplay,fontSize:28,fontWeight:300,color:T.gold,margin:0}}>Registrado com cuidado</h2>
          <p style={{fontFamily:T.fontUI,fontSize:14,color:T.textSub,maxWidth:280,lineHeight:1.6}}>Seu sentimento foi salvo no diário. Cada vez que você escolhe cuidar de si mesmo, sua aura reconhece isso.</p>
          <button onClick={onClose} style={{...btnStyle(T.goldGrad,"#000"),width:"auto",padding:"12px 32px"}}>Fechar</button>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 4 — PATTERNS INSIGHTS
// ─────────────────────────────────────────────────────────────────────────────
function PatternInsights({user}) {
  const entries = load().diaryEntries||[];
  if(entries.length < 3) return (
    <Card style={{marginBottom:16,borderColor:"rgba(155,109,255,0.15)"}}>
      <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.purple,letterSpacing:2,marginBottom:8}}>PADRÕES INTELIGENTES</div>
      <p style={{fontFamily:T.fontUI,fontSize:13,color:T.textMuted,margin:0,lineHeight:1.6}}>Registre pelo menos 3 dias no diário para a IA começar a identificar seus padrões.</p>
    </Card>
  );

  // Analyze patterns from diary entries
  const moods = entries.slice(0,14).map(e=>e.mood||5);
  const avgMood = moods.reduce((a,b)=>a+b,0)/moods.length;
  const weekdayMoods = {};
  entries.slice(0,30).forEach(e=>{
    const d = new Date(e.date.split("/").reverse().join("-"));
    const wd = d.toLocaleDateString("pt-BR",{weekday:"long"});
    if(!weekdayMoods[wd]) weekdayMoods[wd]={total:0,count:0};
    weekdayMoods[wd].total+=e.mood||5;
    weekdayMoods[wd].count++;
  });
  const worstDay = Object.entries(weekdayMoods).sort((a,b)=>(a[1].total/a[1].count)-(b[1].total/b[1].count))[0];
  const bestDay = Object.entries(weekdayMoods).sort((a,b)=>(b[1].total/b[1].count)-(a[1].total/a[1].count))[0];

  const habitsKeptTotal = entries.reduce((acc,e)=>acc+Object.values(e.habits||{}).filter(v=>v==="kept").length,0);
  const habitsBrokenTotal = entries.reduce((acc,e)=>acc+Object.values(e.habits||{}).filter(v=>v==="broken").length,0);
  const keepRate = habitsKeptTotal+habitsBrokenTotal>0 ? Math.round((habitsKeptTotal/(habitsKeptTotal+habitsBrokenTotal))*100):null;

  const insights = [
    worstDay&&{icon:"📉",color:"#e74c3c",text:`Seu humor tende a ser mais baixo às ${worstDay[0]}. Que tal se preparar com uma prática especial nesse dia?`},
    bestDay&&bestDay[0]!==worstDay?.[0]&&{icon:"📈",color:"#27ae60",text:`Você costuma se sentir melhor às ${bestDay[0]}. Use essa energia a seu favor!`},
    keepRate!==null&&{icon:"🎯",color:keepRate>=70?"#27ae60":"#e67e22",text:`Taxa de hábitos cumpridos: ${keepRate}%. ${keepRate>=70?"Consistência excelente!":"Foco em 1-2 hábitos traz mais resultado."}`},
    avgMood<5&&{icon:"🌙",color:"#8e44ad",text:`Seu humor médio está em ${avgMood.toFixed(1)}/10. O oráculo pode ajudar a entender o que está pesando.`},
    user.meditationStreak>=3&&{icon:"🧘",color:T.purple,text:`${user.meditationStreak} dias de meditação seguidos. Pesquisas mostram que 7+ dias criam mudanças no cortisol.`},
  ].filter(Boolean);

  if(!insights.length) return null;

  return (
    <Card style={{marginBottom:16,borderColor:"rgba(155,109,255,0.15)"}}>
      <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.purple,letterSpacing:2,marginBottom:14}}>PADRÕES DA SUA JORNADA</div>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {insights.map((ins,i)=>(
          <div key={i} style={{display:"flex",gap:12,padding:"10px 12px",borderRadius:T.r.md,background:`${ins.color}0D`,border:`1px solid ${ins.color}25`,animation:`card-in .4s ${i*.08}s ease both`}}>
            <span style={{fontSize:18,flexShrink:0}}>{ins.icon}</span>
            <p style={{fontFamily:T.fontUI,fontSize:13,color:T.textSub,margin:0,lineHeight:1.55}}>{ins.text}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 5 — AMBIENT SOUNDS
// ─────────────────────────────────────────────────────────────────────────────
const AMBIENT_SOUNDS = [
  {id:"rain",label:"Chuva",emoji:"🌧️",desc:"Gotas suaves em vidro",freq:200,type:"rain"},
  {id:"forest",label:"Floresta",emoji:"🌲",desc:"Pássaros e vento nas árvores",freq:150,type:"forest"},
  {id:"ocean",label:"Oceano",emoji:"🌊",desc:"Ondas lentas e profundas",freq:120,type:"ocean"},
  {id:"binaural",label:"Binaural 40Hz",emoji:"🎵",desc:"Foco e concentração",freq:40,type:"binaural"},
  {id:"tibetan",label:"Tigela Tibetana",emoji:"🔔",desc:"432Hz — harmonia e cura",freq:432,type:"tibetan"},
  {id:"fire",label:"Lareira",emoji:"🔥",desc:"Crepitar aconchegante",freq:300,type:"fire"},
];

function AmbientPlayer({compact=false}) {
  const [active,setActive]=useState(null);
  const [vol,setVol]=useState(0.6);
  const ctxRef=useRef(null);
  const nodesRef=useRef([]);

  function stopAll() {
    nodesRef.current.forEach(n=>{try{n.stop?.();n.disconnect?.();}catch{}});
    nodesRef.current=[];
    if(ctxRef.current){try{ctxRef.current.close();}catch{}}
    ctxRef.current=null;
  }

  function play(sound) {
    stopAll();
    if(active===sound.id){setActive(null);return;}
    setActive(sound.id);
    try {
      const ctx=new(window.AudioContext||window.webkitAudioContext)();
      ctxRef.current=ctx;
      const gain=ctx.createGain(); gain.gain.value=vol; gain.connect(ctx.destination);

      if(sound.type==="rain"||sound.type==="forest"||sound.type==="fire") {
        const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
        const data=buf.getChannelData(0);
        for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*(sound.type==="rain"?.4:.25);
        const src=ctx.createBufferSource(); src.buffer=buf; src.loop=true;
        const filter=ctx.createBiquadFilter();
        filter.type=sound.type==="fire"?"lowpass":"bandpass";
        filter.frequency.value=sound.freq;
        filter.Q.value=sound.type==="rain"?0.5:2;
        src.connect(filter); filter.connect(gain);
        src.start();
        nodesRef.current=[src,filter,gain];
      } else if(sound.type==="ocean") {
        const osc=ctx.createOscillator(); osc.type="sine"; osc.frequency.value=sound.freq;
        const lfo=ctx.createOscillator(); lfo.type="sine"; lfo.frequency.value=0.15;
        const lfoGain=ctx.createGain(); lfoGain.gain.value=40;
        lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
        osc.connect(gain); osc.start(); lfo.start();
        nodesRef.current=[osc,lfo,lfoGain,gain];
      } else if(sound.type==="binaural") {
        const left=ctx.createOscillator(); left.type="sine"; left.frequency.value=200;
        const right=ctx.createOscillator(); right.type="sine"; right.frequency.value=200+sound.freq/10;
        const merger=ctx.createChannelMerger(2);
        left.connect(merger,0,0); right.connect(merger,0,1); merger.connect(gain);
        left.start(); right.start();
        nodesRef.current=[left,right,merger,gain];
      } else if(sound.type==="tibetan") {
        [sound.freq,sound.freq*1.5,sound.freq*2].forEach((f,i)=>{
          const o=ctx.createOscillator(); o.type="sine"; o.frequency.value=f;
          const g=ctx.createGain(); g.gain.value=vol/(i+1);
          o.connect(g); g.connect(ctx.destination);
          o.start();
          // Fade in
          g.gain.setValueAtTime(0,ctx.currentTime);
          g.gain.linearRampToValueAtTime(vol/(i+1),ctx.currentTime+2);
          nodesRef.current.push(o,g);
        });
      }
    } catch(e){console.log("Audio:",e);}
  }

  useEffect(()=>()=>stopAll(),[]);

  if(compact) return (
    <div style={{display:"flex",gap:8,overflowX:"auto",paddingBottom:4}}>
      {AMBIENT_SOUNDS.map(s=>(
        <button key={s.id} onClick={()=>play(s)} style={{
          flexShrink:0,padding:"8px 14px",borderRadius:T.r.full,cursor:"pointer",
          background:active===s.id?"rgba(155,109,255,.2)":"transparent",
          border:`1px solid ${active===s.id?T.purple:T.border}`,
          color:active===s.id?T.purple:T.textMuted,fontFamily:T.fontUI,fontSize:12,
          display:"flex",gap:6,alignItems:"center",
        }}>
          <span>{s.emoji}</span>{s.label} {active===s.id&&<span style={{animation:"aura-pulse 1s infinite"}}>▶</span>}
        </button>
      ))}
    </div>
  );

  return (
    <div>
      <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.gold,letterSpacing:2,marginBottom:14}}>SONS AMBIENTE</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:16}}>
        {AMBIENT_SOUNDS.map(s=>(
          <button key={s.id} onClick={()=>play(s)} style={{
            padding:"14px 10px",borderRadius:T.r.md,cursor:"pointer",border:"none",textAlign:"center",
            background:active===s.id?"rgba(155,109,255,.15)":T.bgCard,
            border:`1px solid ${active===s.id?T.purple:T.border}`,
            transition:"all .2s",
          }}>
            <div style={{fontSize:28,marginBottom:6}}>{s.emoji}</div>
            <div style={{fontFamily:T.fontUI,fontSize:11,color:active===s.id?T.purple:T.textSub}}>{s.label}</div>
            {active===s.id&&(
              <div style={{display:"flex",gap:2,justifyContent:"center",marginTop:6}}>
                {[0,1,2,3,4].map(i=>(
                  <div key={i} style={{width:2,background:T.purple,borderRadius:1,animation:`wave 1s ${i*.1}s ease-in-out infinite`,height:8+Math.random()*8}}/>
                ))}
              </div>
            )}
          </button>
        ))}
      </div>
      {active&&(
        <div>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
            <label style={{...labelStyle,marginBottom:0}}>Volume</label>
            <span style={{fontFamily:T.fontUI,fontSize:12,color:T.gold}}>{Math.round(vol*100)}%</span>
          </div>
          <input type="range" min={0} max={1} step={0.05} value={vol} onChange={e=>{setVol(parseFloat(e.target.value));if(ctxRef.current){try{ctxRef.current.destination.channelCount=2}catch{}}}}
            style={{width:"100%",accentColor:T.purple}}/>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 6 — NIGHT RITUAL
// ─────────────────────────────────────────────────────────────────────────────
function NightRitual({user,onComplete}) {
  const [step,setStep]=useState(0); // 0=reflection, 1=breathing, 2=intention, 3=done
  const [reflection,setReflection]=useState({good:"",hard:""});
  const [tomorrow,setTomorrow]=useState("");
  const [breathDone,setBreathDone]=useState(false);
  const [breathCount,setBreathCount]=useState(0);
  const [breathPhase,setBreathPhase]=useState("in");
  const timerRef=useRef();

  useEffect(()=>{
    if(step!==1||breathDone) return;
    const cycle=[{phase:"in",dur:4000},{phase:"hold",dur:2000},{phase:"out",dur:6000}];
    let ci=0;
    function run(){
      setBreathPhase(cycle[ci%3].phase);
      timerRef.current=setTimeout(()=>{
        ci++;
        const completed=Math.floor(ci/3);
        setBreathCount(completed);
        if(completed>=3){setBreathDone(true);return;}
        run();
      },cycle[ci%3].dur);
    }
    run();
    return()=>clearTimeout(timerRef.current);
  },[step,breathDone]);

  function finish() {
    const entry={date:new Date().toLocaleDateString("pt-BR"),time:new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}),text:`[Ritual Noturno]\nO que foi bom: ${reflection.good}\nO que foi difícil: ${reflection.hard}\nIntenção para amanhã: ${tomorrow}`,mood:7,habits:{},id:Date.now()};
    const prev=load().diaryEntries||[];
    save({diaryEntries:[entry,...prev].slice(0,30),lastNightRitual:new Date().toDateString()});
    onComplete(tomorrow);
  }

  const breathColors={in:"#3498db",hold:"#8e44ad",out:"#27ae60"};
  const breathLabel={in:"Inspire... ⬆",hold:"Segure...",out:"Expire... ⬇"};

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.98)",zIndex:800,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:28,animation:"fade-in .6s ease"}}>
      <button onClick={()=>onComplete(null)} style={{position:"absolute",top:24,right:24,background:"transparent",border:"none",color:T.textMuted,fontSize:20,cursor:"pointer"}}>✕</button>

      {/* Steps indicator */}
      <div style={{display:"flex",gap:8,marginBottom:36}}>
        {["Reflexão","Respiração","Intenção"].map((s,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:6}}>
            <div style={{width:24,height:24,borderRadius:"50%",background:i<=step?T.purpleGrad:"rgba(255,255,255,.1)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:i<=step?"#fff":T.textMuted,fontFamily:T.fontUI}}>{i<step?"✓":i+1}</div>
            {i<2&&<div style={{width:20,height:1,background:i<step?T.purple:"rgba(255,255,255,.1)"}}/>}
          </div>
        ))}
      </div>

      {step===0&&(
        <div style={{width:"100%",maxWidth:360,display:"flex",flexDirection:"column",gap:16,animation:"slide-up .4s ease"}}>
          <div style={{textAlign:"center",marginBottom:8}}>
            <div style={{fontSize:40,marginBottom:8}}>🌙</div>
            <h2 style={{fontFamily:T.fontDisplay,fontSize:26,fontWeight:300,color:T.text,margin:0}}>Ritual Noturno</h2>
            <p style={{fontFamily:T.fontUI,fontSize:13,color:T.textMuted,marginTop:6}}>3 minutos para encerrar o dia com consciência</p>
          </div>
          <div>
            <label style={labelStyle}>O que foi bom hoje?</label>
            <textarea value={reflection.good} onChange={e=>setReflection(r=>({...r,good:e.target.value}))} rows={3} placeholder="Mesmo que pequeno..." style={{...inputStyle,resize:"none",lineHeight:1.6}}/>
          </div>
          <div>
            <label style={labelStyle}>O que foi difícil?</label>
            <textarea value={reflection.hard} onChange={e=>setReflection(r=>({...r,hard:e.target.value}))} rows={3} placeholder="Sem julgamento..." style={{...inputStyle,resize:"none",lineHeight:1.6}}/>
          </div>
          <button onClick={()=>setStep(1)} style={btnStyle(T.purpleGrad)} disabled={!reflection.good.trim()}>Continuar →</button>
        </div>
      )}

      {step===1&&(
        <div style={{textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",gap:24,animation:"slide-up .4s ease"}}>
          <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.textMuted,letterSpacing:3}}>RESPIRAÇÃO PARA DORMIR</div>
          <div style={{
            width:140,height:140,borderRadius:"50%",
            background:`radial-gradient(circle,${breathColors[breathPhase]}25,transparent 70%)`,
            border:`2px solid ${breathColors[breathPhase]}50`,
            display:"flex",alignItems:"center",justifyContent:"center",
            animation:breathPhase==="in"?"breathe-in 4s ease forwards":breathPhase==="out"?"breathe-out 6s ease forwards":"none",
          }}>
            <span style={{fontFamily:T.fontDisplay,fontSize:16,color:breathColors[breathPhase],fontStyle:"italic"}}>{breathLabel[breathPhase]}</span>
          </div>
          <div style={{fontFamily:T.fontUI,fontSize:13,color:T.textSub}}>
            {breathDone?"Perfeito. Seu sistema nervoso está calmo.":`Ciclo ${breathCount+1} de 3`}
          </div>
          <div style={{display:"flex",gap:8}}>
            {[0,1,2].map(i=><div key={i} style={{width:8,height:8,borderRadius:"50%",background:i<breathCount||breathDone?T.purple:"rgba(255,255,255,.2)",transition:"background .3s"}}/>)}
          </div>
          {breathDone&&<button onClick={()=>setStep(2)} style={{...btnStyle(T.purpleGrad),width:"auto",padding:"12px 32px"}}>Continuar →</button>}
          {!breathDone&&<button onClick={()=>setStep(2)} style={{...btnStyle("transparent",T.textMuted,`1px solid ${T.border}`),width:"auto",padding:"8px 20px",fontSize:12}}>Pular</button>}
        </div>
      )}

      {step===2&&(
        <div style={{width:"100%",maxWidth:360,display:"flex",flexDirection:"column",gap:16,animation:"slide-up .4s ease",textAlign:"center"}}>
          <div style={{fontSize:40}}>✦</div>
          <h2 style={{fontFamily:T.fontDisplay,fontSize:24,fontWeight:300,color:T.goldLight,margin:0}}>Intenção para amanhã</h2>
          <p style={{fontFamily:T.fontUI,fontSize:13,color:T.textMuted,lineHeight:1.6}}>Uma palavra ou frase que você quer carregar ao acordar.</p>
          <input value={tomorrow} onChange={e=>setTomorrow(e.target.value)} placeholder="Ex: presença, gratidão, força..." style={inputStyle}/>
          <button onClick={()=>{setStep(3);finish();}} style={btnStyle(T.goldGrad,"#000")} disabled={!tomorrow.trim()}>Encerrar o dia ✦</button>
        </div>
      )}

      {step===3&&(
        <div style={{textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",gap:20,animation:"scale-in .5s ease"}}>
          <div style={{width:80,height:80,borderRadius:"50%",background:T.purpleGrad,display:"flex",alignItems:"center",justifyContent:"center",fontSize:36,animation:"gentle-glow 3s ease-in-out infinite"}}>🌟</div>
          <h2 style={{fontFamily:T.fontDisplay,fontSize:28,fontWeight:300,color:T.gold,margin:0}}>Boa noite</h2>
          <p style={{fontFamily:T.fontDisplay,fontSize:18,color:T.textSub,fontStyle:"italic",maxWidth:260,lineHeight:1.6}}>Seu ritual foi concluído. A aura registrou este momento de cuidado consigo mesmo.</p>
          <button onClick={()=>onComplete(tomorrow)} style={{...btnStyle(T.purpleGrad),width:"auto",padding:"12px 32px"}}>Fechar</button>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE 7 — FUTURE LETTER
// ─────────────────────────────────────────────────────────────────────────────
function FutureLetter({user,auraScore}) {
  const letters = load().futureLetters||[];
  const today = new Date();
  const [tab,setTab]=useState("write");
  const [text,setText]=useState("");
  const [saved,setSaved]=useState(false);
  const [reveal,setReveal]=useState(null);

  // Find letters that are ready to open (30+ days old)
  const ready = letters.filter(l=>{
    const sent=new Date(l.sentDate);
    return (today-sent)>=(30*24*60*60*1000);
  });
  const locked = letters.filter(l=>{
    const sent=new Date(l.sentDate);
    return (today-sent)<(30*24*60*60*1000);
  });

  function send() {
    if(!text.trim()) return;
    const letter={
      id:Date.now(),text,sentDate:today.toISOString(),
      sentAura:auraScore,
      openDate:new Date(today.getTime()+30*24*60*60*1000).toLocaleDateString("pt-BR"),
    };
    save({futureLetters:[...letters,letter]});
    setSaved(true);
    setText("");
  }

  function daysUntil(l) {
    const open=new Date(l.sentDate);
    open.setDate(open.getDate()+30);
    return Math.max(0,Math.ceil((open-today)/(24*60*60*1000)));
  }

  return (
    <div style={screenPad}>
      <SectionTitle sub="Palavras para o seu eu do futuro">Carta ao Futuro</SectionTitle>

      <div style={{display:"flex",gap:8,marginBottom:20}}>
        {[["write","Escrever"],["inbox",`Caixa (${ready.length+locked.length})`]].map(([id,label])=>(
          <button key={id} onClick={()=>{setTab(id);setSaved(false);}} style={{
            flex:1,padding:"10px",borderRadius:T.r.full,cursor:"pointer",
            background:tab===id?T.purpleGrad:"transparent",
            border:`1px solid ${tab===id?"transparent":T.border}`,
            color:tab===id?"#fff":T.textMuted,fontFamily:T.fontUI,fontSize:13,
          }}>{label}</button>
        ))}
      </div>

      {tab==="write"&&(
        <>
          {saved?(
            <Card style={{textAlign:"center",padding:"40px 20px",animation:"scale-in .4s ease"}}>
              <div style={{fontSize:48,marginBottom:16}}>📬</div>
              <h3 style={{fontFamily:T.fontDisplay,fontSize:24,color:T.gold,margin:"0 0 12px",fontWeight:300}}>Carta enviada</h3>
              <p style={{fontFamily:T.fontUI,fontSize:14,color:T.textSub,lineHeight:1.6,marginBottom:20}}>Sua carta estará disponível em 30 dias. Ela vai te surpreender.</p>
              <button onClick={()=>setSaved(false)} style={{...btnStyle("transparent",T.textMuted,`1px solid ${T.border}`),fontSize:13,width:"auto",padding:"10px 24px"}}>Escrever outra</button>
            </Card>
          ):(
            <Card>
              <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.gold,letterSpacing:2,marginBottom:8}}>PARA VOCÊ, DAQUI A 30 DIAS</div>
              <p style={{fontFamily:T.fontUI,fontSize:13,color:T.textMuted,marginBottom:16,lineHeight:1.6}}>
                Escreva como está se sentindo, o que espera, o que teme, o que quer para si mesmo. Esta carta ficará bloqueada até lá.
              </p>
              <div style={{padding:"10px 14px",borderRadius:T.r.md,background:"rgba(201,162,39,0.06)",border:`1px solid ${T.borderGold}`,marginBottom:14}}>
                <div style={{fontFamily:T.fontUI,fontSize:11,color:T.gold,marginBottom:4}}>Contexto atual</div>
                <div style={{fontFamily:T.fontUI,fontSize:12,color:T.textMuted}}>Aura: {auraScore}/100 · {new Date().toLocaleDateString("pt-BR")}</div>
              </div>
              <textarea value={text} onChange={e=>setText(e.target.value)} rows={8}
                placeholder={`Querido(a) ${user.name||"eu do futuro"},\n\nHoje eu estou...`}
                style={{...inputStyle,resize:"none",lineHeight:1.7,marginBottom:16}}/>
              <button onClick={send} style={btnStyle(T.purpleGrad)} disabled={text.trim().length<20}>Selar e enviar ao futuro ✦</button>
            </Card>
          )}
        </>
      )}

      {tab==="inbox"&&(
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          {ready.length>0&&(
            <>
              <div style={{fontFamily:T.fontCeremony,fontSize:11,color:"#27ae60",letterSpacing:2,marginBottom:4}}>PRONTAS PARA ABRIR</div>
              {ready.map(l=>(
                <Card key={l.id} style={{borderColor:"rgba(39,174,96,0.3)",background:"rgba(39,174,96,0.05)"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                    <div>
                      <div style={{fontFamily:T.fontUI,fontSize:12,color:"#27ae60"}}>Enviada em {new Date(l.sentDate).toLocaleDateString("pt-BR")}</div>
                      <div style={{fontFamily:T.fontUI,fontSize:11,color:T.textMuted}}>Aura na época: {l.sentAura} · Atual: {auraScore}</div>
                    </div>
                    <span style={{fontSize:24}}>📩</span>
                  </div>
                  {reveal===l.id?(
                    <div style={{animation:"fade-in .5s ease"}}>
                      <div style={{background:"rgba(39,174,96,0.05)",border:`1px solid rgba(39,174,96,0.2)`,borderRadius:T.r.md,padding:"14px 16px",marginBottom:12}}>
                        <p style={{fontFamily:T.fontDisplay,fontSize:16,color:T.text,fontStyle:"italic",lineHeight:1.8,margin:0,whiteSpace:"pre-wrap"}}>{l.text}</p>
                      </div>
                      {auraScore!==l.sentAura&&(
                        <div style={{padding:"10px 14px",borderRadius:T.r.md,background:auraScore>l.sentAura?"rgba(39,174,96,0.1)":"rgba(192,57,43,0.1)",border:`1px solid ${auraScore>l.sentAura?"rgba(39,174,96,0.3)":"rgba(192,57,43,0.3)"}`}}>
                          <div style={{fontFamily:T.fontUI,fontSize:12,color:auraScore>l.sentAura?"#27ae60":"#e74c3c"}}>
                            {auraScore>l.sentAura?`✨ Sua aura subiu ${auraScore-l.sentAura} pontos neste período.`:`Sua aura variou ${l.sentAura-auraScore} pontos. Isso também é parte do caminho.`}
                          </div>
                        </div>
                      )}
                    </div>
                  ):(
                    <button onClick={()=>setReveal(l.id)} style={btnStyle("rgba(39,174,96,0.2)","#27ae60","1px solid rgba(39,174,96,0.4)")}>Abrir carta</button>
                  )}
                </Card>
              ))}
            </>
          )}

          {locked.length>0&&(
            <>
              <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.gold,letterSpacing:2,marginTop:8,marginBottom:4}}>AGUARDANDO</div>
              {locked.map(l=>(
                <Card key={l.id} style={{opacity:.7}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div>
                      <div style={{fontFamily:T.fontUI,fontSize:13,color:T.text}}>Carta de {new Date(l.sentDate).toLocaleDateString("pt-BR")}</div>
                      <div style={{fontFamily:T.fontUI,fontSize:12,color:T.textMuted,marginTop:2}}>Abre em {daysUntil(l)} dias · {l.openDate}</div>
                    </div>
                    <span style={{fontSize:28}}>🔒</span>
                  </div>
                  <ProgressBar value={30-daysUntil(l)} max={30} color={T.goldGrad} height={3} />
                </Card>
              ))}
            </>
          )}

          {letters.length===0&&(
            <div style={{textAlign:"center",padding:"48px 20px"}}>
              <div style={{fontSize:48,marginBottom:16}}>✉️</div>
              <p style={{fontFamily:T.fontUI,fontSize:14,color:T.textMuted,lineHeight:1.6}}>Nenhuma carta enviada ainda. Escreva algo para o seu eu do futuro.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EXISTING SCREENS (refactored to include new features)
// ─────────────────────────────────────────────────────────────────────────────

function SplashScreen({onDone}) {
  const [phase,setPhase]=useState(0);
  useEffect(()=>{
    const t1=setTimeout(()=>setPhase(1),200);
    const t2=setTimeout(()=>setPhase(2),1400);
    const t3=setTimeout(()=>onDone(),2800);
    return()=>[t1,t2,t3].forEach(clearTimeout);
  },[]);
  return (
    <div style={{position:"fixed",inset:0,background:T.bg,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",zIndex:9999}}>
      <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at 50% 50%,rgba(90,47,168,.25) 0%,transparent 65%)"}}/>
      {Array.from({length:40},(_,i)=>(
        <div key={i} style={{position:"absolute",width:1.5,height:1.5,borderRadius:"50%",background:`rgba(255,255,255,${.2+Math.random()*.5})`,left:`${Math.random()*100}%`,top:`${Math.random()*100}%`,animation:`aura-pulse ${2+Math.random()*3}s ease-in-out infinite`,animationDelay:`${Math.random()*2}s`}}/>
      ))}
      <div style={{position:"relative",width:160,height:160,opacity:phase>=1?1:0,transition:"opacity .8s ease,transform .8s ease",transform:phase>=1?"scale(1)":"scale(0.6)"}}>
        {[1,.7,.5].map((scale,i)=>(
          <div key={i} style={{position:"absolute",inset:0,borderRadius:"50%",border:`1.5px solid rgba(155,109,255,${.5-i*.15})`,transform:`scale(${scale+i*.2})`,animation:`aura-spin ${8+i*4}s linear infinite${i%2?" reverse":""}`}}/>
        ))}
        <div style={{position:"absolute",inset:20,borderRadius:"50%",background:"radial-gradient(circle,rgba(155,109,255,.4) 0%,rgba(90,47,168,.2) 50%,transparent 70%)",animation:"aura-pulse 2.5s ease-in-out infinite"}}/>
        <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <span style={{fontFamily:T.fontCeremony,fontSize:32,color:"#c9a227",letterSpacing:2}}>A</span>
        </div>
      </div>
      <div style={{textAlign:"center",marginTop:36,opacity:phase>=2?1:0,transition:"opacity .6s ease",transform:phase>=2?"translateY(0)":"translateY(12px)"}}>
        <h1 style={{fontFamily:T.fontCeremony,fontSize:28,fontWeight:400,color:T.text,letterSpacing:5,margin:"0 0 8px"}}>AuroHealth</h1>
        <p style={{fontFamily:T.fontUI,fontSize:13,color:T.textMuted,letterSpacing:2,margin:0}}>Sua jornada de evolução interior</p>
      </div>
    </div>
  );
}

function OnboardingScreen({onComplete}) {
  const [step,setStep]=useState(0);
  const [data,setData]=useState({name:"",birthdate:"",signName:"",goal:"",habits:[]});
  const [selSign,setSelSign]=useState(null);

  function detectSign(date) {
    if(!date) return null;
    const d=new Date(date),m=d.getMonth()+1,day=d.getDate();
    if((m===3&&day>=21)||(m===4&&day<=19)) return SIGNS[0];
    if((m===4&&day>=20)||(m===5&&day<=20)) return SIGNS[1];
    if((m===5&&day>=21)||(m===6&&day<=20)) return SIGNS[2];
    if((m===6&&day>=21)||(m===7&&day<=22)) return SIGNS[3];
    if((m===7&&day>=23)||(m===8&&day<=22)) return SIGNS[4];
    if((m===8&&day>=23)||(m===9&&day<=22)) return SIGNS[5];
    if((m===9&&day>=23)||(m===10&&day<=22)) return SIGNS[6];
    if((m===10&&day>=23)||(m===11&&day<=21)) return SIGNS[7];
    if((m===11&&day>=22)||(m===12&&day<=21)) return SIGNS[8];
    if((m===12&&day>=22)||(m===1&&day<=19)) return SIGNS[9];
    if((m===1&&day>=20)||(m===2&&day<=18)) return SIGNS[10];
    return SIGNS[11];
  }

  const goals=["Equilíbrio emocional","Melhorar hábitos","Praticar meditação","Aumentar energia","Autoconhecimento","Bem-estar físico"];
  const habitOpts=["Meditar diariamente","Caminhar mais","Dormir melhor","Reduzir ansiedade","Alimentação saudável","Leitura diária"];

  const steps=[
    <div key={0} style={{textAlign:"center",padding:"0 24px",animation:"slide-up .5s ease"}}>
      <div style={{fontSize:64,marginBottom:24}}>✨</div>
      <h1 style={{fontFamily:T.fontDisplay,fontSize:36,fontWeight:300,color:T.text,margin:"0 0 16px",lineHeight:1.2}}>Bem-vindo à<br/><em>sua jornada</em></h1>
      <p style={{fontFamily:T.fontUI,fontSize:15,color:T.textSub,lineHeight:1.7,margin:"0 0 40px"}}>AuroHealth é o seu espaço de autocuidado, astrologia e evolução. A IA do oráculo estará com você em cada passo.</p>
      <button onClick={()=>setStep(1)} style={btnStyle(T.purpleGrad)}>Começar jornada →</button>
    </div>,

    <div key={1} style={{padding:"0 24px",animation:"slide-up .5s ease"}}>
      <h2 style={{fontFamily:T.fontDisplay,fontSize:28,fontWeight:400,color:T.text,marginBottom:8}}>Quem é você?</h2>
      <p style={{fontFamily:T.fontUI,fontSize:14,color:T.textMuted,marginBottom:32}}>Essas informações personalizam sua experiência.</p>
      <label style={labelStyle}>Seu nome</label>
      <input value={data.name} onChange={e=>setData(d=>({...d,name:e.target.value}))} placeholder="Como posso te chamar?" style={{...inputStyle,marginBottom:20}}/>
      <label style={labelStyle}>Data de nascimento</label>
      <input type="date" value={data.birthdate} onChange={e=>{const s=detectSign(e.target.value);setData(d=>({...d,birthdate:e.target.value,signName:s?.name||""}));setSelSign(s);}} style={inputStyle}/>
      {selSign&&(
        <div style={{marginTop:16,padding:"14px 18px",borderRadius:T.r.md,background:`${selSign.color}15`,border:`1px solid ${selSign.color}30`,display:"flex",alignItems:"center",gap:12,animation:"scale-in .3s ease"}}>
          <span style={{fontSize:28}}>{selSign.emoji}</span>
          <div>
            <div style={{fontFamily:T.fontDisplay,fontSize:18,color:selSign.color}}>{selSign.symbol} {selSign.name}</div>
            <div style={{fontFamily:T.fontUI,fontSize:12,color:T.textMuted}}>{selSign.dates} · {selSign.element}</div>
          </div>
        </div>
      )}
      <button onClick={()=>setStep(2)} style={{...btnStyle(T.goldGrad,"#000"),marginTop:32}} disabled={!data.name||!data.birthdate}>Continuar →</button>
    </div>,

    <div key={2} style={{padding:"0 24px",animation:"slide-up .5s ease"}}>
      <h2 style={{fontFamily:T.fontDisplay,fontSize:28,fontWeight:400,color:T.text,marginBottom:8}}>Seu principal objetivo</h2>
      <p style={{fontFamily:T.fontUI,fontSize:14,color:T.textMuted,marginBottom:24}}>Isso orienta sua experiência e o oráculo.</p>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {goals.map(g=>(
          <button key={g} onClick={()=>setData(d=>({...d,goal:g}))} style={{padding:"14px 18px",borderRadius:T.r.md,textAlign:"left",background:data.goal===g?"rgba(155,109,255,.2)":T.bgCard,border:`1px solid ${data.goal===g?T.purple:T.border}`,color:data.goal===g?T.purple:T.textSub,fontFamily:T.fontUI,fontSize:14,cursor:"pointer",transition:"all .2s"}}>{g}</button>
        ))}
      </div>
      <button onClick={()=>setStep(3)} style={{...btnStyle(T.purpleGrad),marginTop:24}} disabled={!data.goal}>Continuar →</button>
    </div>,

    <div key={3} style={{padding:"0 24px",animation:"slide-up .5s ease"}}>
      <h2 style={{fontFamily:T.fontDisplay,fontSize:28,fontWeight:400,color:T.text,marginBottom:8}}>Hábitos que quer cultivar</h2>
      <p style={{fontFamily:T.fontUI,fontSize:14,color:T.textMuted,marginBottom:24}}>Escolha até 3. Eles influenciam sua aura.</p>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {habitOpts.map(h=>{const sel=data.habits.includes(h);return(
          <button key={h} onClick={()=>setData(d=>({...d,habits:sel?d.habits.filter(x=>x!==h):d.habits.length<3?[...d.habits,h]:d.habits}))} style={{padding:"14px 18px",borderRadius:T.r.md,textAlign:"left",background:sel?"rgba(201,162,39,.15)":T.bgCard,border:`1px solid ${sel?T.gold:T.border}`,color:sel?T.goldLight:T.textSub,fontFamily:T.fontUI,fontSize:14,cursor:"pointer",display:"flex",justifyContent:"space-between"}}>{h}{sel&&<span>✓</span>}</button>
        );})}
      </div>
      <button onClick={()=>onComplete({...data,auraScore:55,baseAura:55})} style={{...btnStyle(T.goldGrad,"#000"),marginTop:24}}>Iniciar minha jornada ✨</button>
    </div>,
  ];

  return (
    <div style={{...appContainer,display:"flex",flexDirection:"column",justifyContent:"center",minHeight:"100vh",paddingTop:60}}>
      <div style={{display:"flex",justifyContent:"center",gap:8,marginBottom:40}}>
        {[0,1,2,3].map(i=><div key={i} style={{width:i===step?24:8,height:8,borderRadius:T.r.full,background:i===step?T.purple:"rgba(255,255,255,.15)",transition:"all .3s"}}/>)}
      </div>
      {steps[step]}
    </div>
  );
}

function HomeScreen({user,onUpdate}) {
  const level=getAuraLevel(user.auraScore||55);
  const sign=SIGNS.find(s=>s.name===user.signName)||SIGNS[4];
  const moonPhase=MOON_PHASES[new Date().getDate()%8];
  const [showCheckin,setShowCheckin]=useState(false);
  const [checkIns,setCheckIns]=useState({sleep:7,mood:7,meditated:false});
  const [showRitual,setShowRitual]=useState(false);

  const today=new Date().toDateString();
  const ritualDone=load().lastNightRitual===today;

  function submitCheckin() {
    const newScore=calcAuraScore({baseAura:user.baseAura||50,...checkIns,habitsKept:user.habits?.length||0});
    onUpdate({auraScore:newScore,lastCheckin:checkIns,lastCheckinDate:today});
    setShowCheckin(false);
  }

  return (
    <div style={screenPad}>
      {/* Header */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20,paddingTop:8}}>
        <div>
          <p style={{fontFamily:T.fontUI,fontSize:13,color:T.textMuted,margin:"0 0 4px"}}>Bom dia</p>
          <h1 style={{fontFamily:T.fontDisplay,fontSize:30,fontWeight:400,color:T.text,margin:0}}>{user.name||"Viajante"} <span style={{color:sign.color}}>{sign.emoji}</span></h1>
        </div>
        <div style={{textAlign:"right"}}>
          <div style={{fontSize:18}}>{moonPhase.symbol}</div>
          <div style={{fontFamily:T.fontUI,fontSize:11,color:T.textMuted}}>{moonPhase.name}</div>
        </div>
      </div>

      {/* FEATURE 1: Intention Banner */}
      <IntentionBanner user={user} onUpdate={onUpdate}/>

      {/* Aura Hero */}
      <Card glow style={{display:"flex",flexDirection:"column",alignItems:"center",padding:"32px 20px",marginBottom:16,background:"linear-gradient(160deg,rgba(90,47,168,.15) 0%,rgba(6,4,15,.8) 100%)"}}>
        <div style={{position:"relative"}}>
          <div style={{position:"absolute",inset:-30,borderRadius:"50%",background:`radial-gradient(circle,${level.color}25 0%,transparent 70%)`,animation:"aura-pulse 4s ease-in-out infinite"}}/>
          <AuraRing score={user.auraScore||55} size={180}/>
        </div>
        <p style={{fontFamily:T.fontUI,fontSize:13,color:T.textMuted,textAlign:"center",marginTop:20,maxWidth:260,lineHeight:1.6}}>
          {level.label==="Excelente"?"Sua energia está radiante. Continue esse ritmo.":level.label==="Alta"?"Boa momentum. Mantenha os hábitos de hoje.":level.label==="Boa"?"Em equilíbrio. Pequenos ajustes elevam ainda mais.":level.label==="Neutra"?"Energia estável. Meditação pode fazer a diferença hoje.":"Priorize descanso e compaixão consigo mesmo."}
        </p>
        <div style={{display:"flex",gap:10,marginTop:16}}>
          <button onClick={()=>setShowCheckin(true)} style={{...btnStyle("rgba(155,109,255,.2)",T.purple,"1px solid rgba(155,109,255,.4)"),padding:"10px 20px",fontSize:12,width:"auto"}}>Atualizar aura</button>
          {!ritualDone&&(
            <button onClick={()=>setShowRitual(true)} style={{...btnStyle("rgba(201,162,39,.15)",T.goldLight,`1px solid ${T.borderGold}`),padding:"10px 20px",fontSize:12,width:"auto"}}>🌙 Ritual</button>
          )}
        </div>
      </Card>

      {/* Quick stats */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
        {[
          {label:"Meditação",val:user.meditationStreak||0,unit:"dias streak",icon:"🧘",color:T.purple},
          {label:"Passos hoje",val:(user.stepsToday||0).toLocaleString(),unit:`/ ${user.stepsGoal||8000}`,icon:"👣",color:"#27ae60"},
          {label:"Sono",val:user.lastCheckin?.sleep||"--",unit:"horas",icon:"🌙",color:"#3498db"},
          {label:"Humor",val:user.lastCheckin?.mood||"--",unit:"/ 10",icon:"💫",color:T.gold},
        ].map(({label,val,unit,icon,color})=>(
          <Card key={label} style={{padding:"14px 16px"}}>
            <div style={{fontSize:20,marginBottom:6}}>{icon}</div>
            <div style={{fontFamily:T.fontDisplay,fontSize:24,color,fontWeight:400}}>{val}</div>
            <div style={{fontFamily:T.fontUI,fontSize:11,color:T.textMuted}}>{unit}</div>
            <div style={{fontFamily:T.fontUI,fontSize:11,color:T.textSub,marginTop:2}}>{label}</div>
          </Card>
        ))}
      </div>

      {/* Astral tip */}
      <Card style={{marginBottom:16,background:`linear-gradient(135deg,${sign.color}12 0%,rgba(6,4,15,.9) 100%)`,borderColor:`${sign.color}30`}}>
        <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
          <span style={{fontSize:28}}>{sign.emoji}</span>
          <div>
            <div style={{fontFamily:T.fontCeremony,fontSize:11,color:sign.color,letterSpacing:2,marginBottom:4}}>ENERGIA DO DIA</div>
            <p style={{fontFamily:T.fontDisplay,fontSize:16,color:T.text,margin:"0 0 4px",fontStyle:"italic"}}>{sign.todayEnergy}</p>
            <p style={{fontFamily:T.fontUI,fontSize:12,color:T.textMuted,margin:0}}>{moonPhase.advice}</p>
          </div>
        </div>
      </Card>

      {/* FEATURE 4: Pattern Insights */}
      <PatternInsights user={user}/>

      {/* Habits */}
      {user.habits?.length>0&&(
        <Card style={{marginBottom:16}}>
          <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.gold,letterSpacing:2,marginBottom:14}}>HÁBITOS DE HOJE</div>
          {user.habits.map((h,i)=>(
            <div key={h} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:i<user.habits.length-1?`1px solid ${T.border}`:"none"}}>
              <div style={{width:20,height:20,borderRadius:T.r.sm,border:`1.5px solid ${T.borderGold}`,display:"flex",alignItems:"center",justifyContent:"center"}}>
                {user.completedHabits?.includes(h)&&<span style={{color:T.gold,fontSize:12}}>✓</span>}
              </div>
              <span style={{fontFamily:T.fontUI,fontSize:14,color:T.textSub}}>{h}</span>
            </div>
          ))}
        </Card>
      )}

      {/* Check-in modal */}
      {showCheckin&&(
        <Modal onClose={()=>setShowCheckin(false)}>
          <div style={{fontFamily:T.fontDisplay,fontSize:22,color:T.text,marginBottom:24}}>Como foi seu dia?</div>
          {[{label:"Como você dormiu?",key:"sleep",min:1,max:12,unit:"h",step:.5},{label:"Humor geral (1-10)",key:"mood",min:1,max:10,unit:"",step:1}].map(({label,key,min,max,unit,step})=>(
            <div key={key} style={{marginBottom:20}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                <label style={{fontFamily:T.fontUI,fontSize:13,color:T.textSub}}>{label}</label>
                <span style={{fontFamily:T.fontUI,fontSize:13,color:T.gold}}>{checkIns[key]}{unit}</span>
              </div>
              <input type="range" min={min} max={max} step={step} value={checkIns[key]} onChange={e=>setCheckIns(c=>({...c,[key]:parseFloat(e.target.value)}))} style={{width:"100%",accentColor:T.gold}}/>
            </div>
          ))}
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:24}}>
            <button onClick={()=>setCheckIns(c=>({...c,meditated:!c.meditated}))} style={{width:24,height:24,borderRadius:T.r.sm,border:`1.5px solid ${checkIns.meditated?T.purple:T.border}`,background:checkIns.meditated?T.purpleSoft:"transparent",cursor:"pointer",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
              {checkIns.meditated&&<span style={{color:T.purple,fontSize:14}}>✓</span>}
            </button>
            <span style={{fontFamily:T.fontUI,fontSize:14,color:T.textSub}}>Meditei hoje</span>
          </div>
          <button onClick={submitCheckin} style={btnStyle(T.purpleGrad)}>Atualizar minha aura</button>
        </Modal>
      )}

      {showRitual&&<NightRitual user={user} onComplete={(intention)=>{if(intention)onUpdate({tomorrowIntention:intention});setShowRitual(false);}}/>}
    </div>
  );
}

function OracleScreen({user,onUpdate}) {
  const sign=SIGNS.find(s=>s.name===user.signName)||SIGNS[4];
  const [msgs,setMsgs]=useState(()=>load().oracleChats||[{role:"oracle",text:`Olá, ${user.name||"viajante"}. Sou o Oráculo do AuroHealth.\n\nEstou aqui para orientar sua jornada interior — seja sobre seu estado emocional, hábitos, astrologia ou qualquer questionamento que carregue.\n\nO que está em seu coração hoje?`,time:new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}]);
  const [input,setInput]=useState("");
  const [typing,setTyping]=useState(false);
  const [showCrisis,setShowCrisis]=useState(false);
  const endRef=useRef();

  useEffect(()=>{endRef.current?.scrollIntoView({behavior:"smooth"});},[msgs,typing]);
  useEffect(()=>{save({oracleChats:msgs.slice(-30)});},[msgs]);

  function send() {
    if(!input.trim()) return;
    const userMsg={role:"user",text:input,time:new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})};
    setMsgs(m=>[...m,userMsg]);
    const q=input; setInput(""); setTyping(true);
    setTimeout(()=>{
      setMsgs(m=>[...m,{role:"oracle",text:getOracleResponse(q,user.signName),time:new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}]);
      setTyping(false);
    },1400+Math.random()*600);
  }

  const suggestions=["Como está minha energia?","Me ajuda com ansiedade","Dica de meditação","O que meu signo diz?"];

  return (
    <div style={{display:"flex",flexDirection:"column",height:"calc(100vh - 70px)",maxWidth:430,margin:"0 auto"}}>
      <div style={{padding:"16px 20px",borderBottom:`1px solid ${T.border}`,background:"rgba(13,10,30,.95)",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:44,height:44,borderRadius:"50%",background:T.purpleGrad,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,animation:"gentle-glow 3s ease-in-out infinite"}}>✦</div>
          <div>
            <div style={{fontFamily:T.fontCeremony,fontSize:15,color:T.text,letterSpacing:1}}>Oráculo</div>
            <div style={{fontFamily:T.fontUI,fontSize:11,color:T.purple}}>IA · Guia Interior</div>
          </div>
        </div>
        {/* FEATURE 3: Crisis Button */}
        <button onClick={()=>setShowCrisis(true)} style={{padding:"8px 14px",borderRadius:T.r.full,background:"rgba(192,57,43,.12)",border:"1px solid rgba(192,57,43,.3)",color:"rgba(192,57,43,.9)",fontFamily:T.fontUI,fontSize:12,cursor:"pointer",animation:"crisis-pulse 3s ease-in-out infinite"}}>
          Estou mal agora
        </button>
      </div>

      <div style={{flex:1,overflowY:"auto",padding:"20px 16px",display:"flex",flexDirection:"column",gap:16}}>
        {msgs.map((m,i)=>(
          <div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start",gap:10,animation:"fade-in .3s ease"}}>
            {m.role==="oracle"&&<div style={{width:30,height:30,borderRadius:"50%",background:T.purpleGrad,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0,marginTop:2}}>✦</div>}
            <div style={{maxWidth:"80%",padding:"12px 16px",borderRadius:m.role==="user"?"20px 20px 6px 20px":"6px 20px 20px 20px",background:m.role==="user"?"linear-gradient(135deg,rgba(155,109,255,.3),rgba(90,47,168,.5))":"rgba(255,255,255,.04)",border:`1px solid ${m.role==="user"?"rgba(155,109,255,.3)":T.border}`}}>
              <p style={{fontFamily:T.fontUI,fontSize:14,color:T.text,margin:0,lineHeight:1.65,whiteSpace:"pre-line"}}>{m.text}</p>
              <span style={{fontFamily:T.fontUI,fontSize:10,color:T.textMuted,display:"block",marginTop:6,textAlign:m.role==="user"?"right":"left"}}>{m.time}</span>
            </div>
          </div>
        ))}
        {typing&&(
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:30,height:30,borderRadius:"50%",background:T.purpleGrad,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>✦</div>
            <div style={{padding:"12px 18px",borderRadius:"6px 20px 20px 20px",background:"rgba(255,255,255,.04)",border:`1px solid ${T.border}`,display:"flex",gap:5,alignItems:"center"}}>
              {[0,1,2].map(i=><div key={i} style={{width:6,height:6,borderRadius:"50%",background:T.purple,animation:`dot-bounce 1.2s ${i*.15}s ease-in-out infinite`}}/>)}
            </div>
          </div>
        )}
        <div ref={endRef}/>
      </div>

      <div style={{padding:"8px 16px",display:"flex",gap:8,overflowX:"auto"}}>
        {suggestions.map(s=>(
          <button key={s} onClick={()=>setInput(s)} style={{padding:"6px 14px",borderRadius:T.r.full,flexShrink:0,background:"rgba(155,109,255,.08)",border:`1px solid rgba(155,109,255,.2)`,color:"rgba(155,109,255,.8)",fontFamily:T.fontUI,fontSize:12,cursor:"pointer"}}>{s}</button>
        ))}
      </div>

      <div style={{padding:"10px 16px 20px",display:"flex",gap:10,borderTop:`1px solid ${T.border}`}}>
        <textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}} placeholder="Escreva ao oráculo..." rows={1} style={{...inputStyle,flex:1,resize:"none",minHeight:44,maxHeight:120,overflowY:"auto"}}/>
        <button onClick={send} style={{width:44,height:44,borderRadius:T.r.md,background:T.purpleGrad,border:"none",color:"#fff",fontSize:18,cursor:"pointer",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>↑</button>
      </div>

      {showCrisis&&<CrisisMode onClose={()=>setShowCrisis(false)} onSaveNote={(note)=>{if(note){const entry={date:new Date().toLocaleDateString("pt-BR"),time:new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}),text:`[Modo Crise]\n${note}`,mood:3,habits:{},id:Date.now()};const prev=load().diaryEntries||[];save({diaryEntries:[entry,...prev].slice(0,30)});}}}/>}
    </div>
  );
}

function AstrologyScreen({user}) {
  const [tab,setTab]=useState("today");
  const sign=SIGNS.find(s=>s.name===user.signName)||SIGNS[4];
  const moonPhase=MOON_PHASES[new Date().getDate()%8];
  return (
    <div style={screenPad}>
      <SectionTitle sub="Seu mapa celeste e energia do dia">Astrologia</SectionTitle>
      <div style={{display:"flex",gap:8,marginBottom:24}}>
        {[["today","Hoje"],["sign","Meu Signo"],["signs","Zodíaco"]].map(([id,label])=>(
          <button key={id} onClick={()=>setTab(id)} style={{padding:"8px 16px",borderRadius:T.r.full,cursor:"pointer",background:tab===id?T.purpleGrad:"transparent",border:`1px solid ${tab===id?"transparent":T.border}`,color:tab===id?"#fff":T.textMuted,fontFamily:T.fontUI,fontSize:13}}>{label}</button>
        ))}
      </div>
      {tab==="today"&&(
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <Card style={{background:"linear-gradient(135deg,rgba(26,31,61,.8),rgba(13,15,30,.9))",textAlign:"center",padding:"28px 20px"}}>
            <div style={{fontSize:52,marginBottom:12}}>{moonPhase.symbol}</div>
            <div style={{fontFamily:T.fontCeremony,fontSize:18,color:T.text,marginBottom:6}}>{moonPhase.name}</div>
            <Badge color="#3498db">{moonPhase.energy}</Badge>
            <p style={{fontFamily:T.fontDisplay,fontSize:17,color:T.textSub,marginTop:14,fontStyle:"italic",lineHeight:1.5}}>{moonPhase.advice}</p>
          </Card>
          <Card style={{background:`linear-gradient(135deg,${sign.color}12,rgba(6,4,15,.95))`,borderColor:`${sign.color}30`}}>
            <div style={{fontFamily:T.fontCeremony,fontSize:11,color:sign.color,letterSpacing:2,marginBottom:12}}>SEU SIGNO HOJE</div>
            <div style={{display:"flex",gap:14}}>
              <div style={{fontSize:36}}>{sign.emoji}</div>
              <div>
                <div style={{fontFamily:T.fontDisplay,fontSize:22,color:sign.color,marginBottom:4}}>{sign.symbol} {sign.name}</div>
                <p style={{fontFamily:T.fontUI,fontSize:14,color:T.textSub,margin:0,lineHeight:1.6}}>{sign.todayEnergy}</p>
              </div>
            </div>
          </Card>
          <Card>
            <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.gold,letterSpacing:2,marginBottom:16}}>PAINEL ENERGÉTICO</div>
            {[{label:"Energia vital",val:7,icon:"⚡"},{label:"Foco mental",val:8,icon:"🧠"},{label:"Abertura emocional",val:6,icon:"💖"},{label:"Intuição",val:9,icon:"🔮"}].map(({label,val,icon})=>(
              <div key={label} style={{marginBottom:12}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                  <span style={{fontFamily:T.fontUI,fontSize:13,color:T.textSub}}>{icon} {label}</span>
                  <span style={{fontFamily:T.fontUI,fontSize:13,color:T.gold}}>{val}/10</span>
                </div>
                <ProgressBar value={val} max={10} color={T.goldGrad}/>
              </div>
            ))}
          </Card>
        </div>
      )}
      {tab==="sign"&&(
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <Card style={{background:`linear-gradient(160deg,${sign.color}20,rgba(6,4,15,.95))`,borderColor:`${sign.color}40`,textAlign:"center",padding:"32px 20px"}}>
            <div style={{fontSize:56,marginBottom:12}}>{sign.emoji}</div>
            <div style={{fontFamily:T.fontDisplay,fontSize:32,color:sign.color,marginBottom:4}}>{sign.name} {sign.symbol}</div>
            <div style={{fontFamily:T.fontUI,fontSize:13,color:T.textMuted,marginBottom:16}}>{sign.dates} · {sign.element} · {sign.ruling}</div>
            <p style={{fontFamily:T.fontDisplay,fontSize:17,color:T.textSub,fontStyle:"italic",lineHeight:1.7}}>{sign.description}</p>
          </Card>
          <Card>
            <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.gold,letterSpacing:2,marginBottom:14}}>CARACTERÍSTICAS</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:8}}>{sign.traits.map(t=><Badge key={t} color={sign.color}>{t}</Badge>)}</div>
          </Card>
          <Card>
            <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.gold,letterSpacing:2,marginBottom:14}}>COMPATIBILIDADE</div>
            <div style={{display:"flex",gap:10}}>
              {sign.compatibility.map(c=>{const cs=SIGNS.find(s=>s.name===c);return cs?(<div key={c} style={{flex:1,textAlign:"center",padding:"12px 8px",borderRadius:T.r.md,background:`${cs.color}15`,border:`1px solid ${cs.color}30`}}><div style={{fontSize:24}}>{cs.emoji}</div><div style={{fontFamily:T.fontUI,fontSize:12,color:cs.color,marginTop:4}}>{cs.name}</div></div>):null;})}
            </div>
          </Card>
        </div>
      )}
      {tab==="signs"&&(
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {SIGNS.map(s=>(
            <Card key={s.name} style={{display:"flex",gap:14,alignItems:"center",padding:"14px 16px"}}>
              <div style={{fontSize:28,width:40,textAlign:"center"}}>{s.emoji}</div>
              <div style={{flex:1}}>
                <div style={{fontFamily:T.fontDisplay,fontSize:17,color:s.color}}>{s.symbol} {s.name}</div>
                <div style={{fontFamily:T.fontUI,fontSize:12,color:T.textMuted}}>{s.dates} · {s.element}</div>
              </div>
              {s.name===user.signName&&<Badge color={s.color}>Você</Badge>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function MeditationScreen({user,onUpdate}) {
  const [scheduleTime,setScheduleTime]=useState(user.meditationTime||"09:00");
  const [duration,setDuration]=useState(user.meditationDuration||15);
  const [active,setActive]=useState(false);
  const [timer,setTimer]=useState(0);
  const [done,setDone]=useState(false);
  const intRef=useRef();

  function start(){setActive(true);setTimer(0);intRef.current=setInterval(()=>setTimer(t=>t+1),1000);}
  function end(){clearInterval(intRef.current);setActive(false);const full=timer>=(duration*60*.8);onUpdate({meditated:true,meditationFull:full,meditationStreak:(user.meditationStreak||0)+1});setDone(true);}
  const fmt=s=>`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
  const prog=Math.min(1,timer/(duration*60));

  return (
    <div style={screenPad}>
      <SectionTitle sub="Presença e silêncio interior">Meditação</SectionTitle>
      <Card style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div><div style={{fontFamily:T.fontDisplay,fontSize:32,color:T.purple}}>{user.meditationStreak||0}</div><div style={{fontFamily:T.fontUI,fontSize:12,color:T.textMuted}}>dias consecutivos</div></div>
        <div style={{textAlign:"right"}}><div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.gold,letterSpacing:2}}>STREAK</div><div style={{fontSize:28,marginTop:4}}>🔥</div></div>
      </Card>

      {/* FEATURE 5: Ambient sounds for meditation */}
      <Card style={{marginBottom:16}}>
        <AmbientPlayer compact/>
      </Card>

      {!active&&!done?(
        <>
          <Card glow style={{textAlign:"center",padding:"36px 20px",marginBottom:16}}>
            <div style={{width:100,height:100,borderRadius:"50%",background:T.purpleGrad,margin:"0 auto 24px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:40,animation:"gentle-glow 3s ease-in-out infinite"}}>🧘</div>
            <div style={{fontFamily:T.fontDisplay,fontSize:22,color:T.text,marginBottom:8}}>Sessão de {duration} minutos</div>
            <div style={{display:"flex",justifyContent:"center",gap:8,marginBottom:20}}>
              {[5,10,15,20,30].map(d=>(
                <button key={d} onClick={()=>setDuration(d)} style={{width:44,height:36,borderRadius:T.r.md,cursor:"pointer",background:duration===d?T.purpleGrad:"transparent",border:`1px solid ${duration===d?"transparent":T.border}`,color:duration===d?"#fff":T.textMuted,fontFamily:T.fontUI,fontSize:13}}>{d}</button>
              ))}
            </div>
            <button onClick={start} style={btnStyle(T.purpleGrad)}>Iniciar meditação</button>
          </Card>
          <Card>
            <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.gold,letterSpacing:2,marginBottom:12}}>HORÁRIO PROGRAMADO</div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div><div style={{fontFamily:T.fontDisplay,fontSize:26,color:T.text}}>{scheduleTime}</div><div style={{fontFamily:T.fontUI,fontSize:12,color:T.textMuted}}>todos os dias · {duration}min</div></div>
              <input type="time" value={scheduleTime} onChange={e=>{setScheduleTime(e.target.value);onUpdate({meditationTime:e.target.value});}} style={{...inputStyle,width:"auto",padding:"8px 12px"}}/>
            </div>
          </Card>
        </>
      ):active?(
        <Card glow style={{textAlign:"center",padding:"40px 20px"}}>
          <div style={{position:"relative",width:180,height:180,margin:"0 auto 28px"}}>
            <svg width={180} height={180} style={{position:"absolute",top:0,left:0,transform:"rotate(-90deg)"}}>
              <circle cx={90} cy={90} r={80} fill="none" stroke="rgba(155,109,255,.15)" strokeWidth={6}/>
              <circle cx={90} cy={90} r={80} fill="none" stroke={T.purple} strokeWidth={6} strokeDasharray={502} strokeDashoffset={502-prog*502} strokeLinecap="round" style={{transition:"stroke-dashoffset 1s linear",filter:`drop-shadow(0 0 8px ${T.purple})`}}/>
            </svg>
            <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
              <div style={{fontFamily:T.fontDisplay,fontSize:32,color:T.purple}}>{fmt(timer)}</div>
              <div style={{fontFamily:T.fontUI,fontSize:11,color:T.textMuted}}>de {fmt(duration*60)}</div>
            </div>
          </div>
          <div style={{fontFamily:T.fontDisplay,fontSize:20,color:T.text,fontStyle:"italic",marginBottom:8}}>Em silêncio...</div>
          <button onClick={end} style={{...btnStyle("transparent",T.textMuted,`1px solid ${T.border}`),fontSize:13,marginTop:16}}>Encerrar sessão</button>
        </Card>
      ):(
        <Card style={{textAlign:"center",padding:"40px 20px",animation:"scale-in .4s ease"}}>
          <div style={{fontSize:64,marginBottom:16}}>✨</div>
          <div style={{fontFamily:T.fontDisplay,fontSize:26,color:T.gold,marginBottom:8}}>Sessão concluída</div>
          <p style={{fontFamily:T.fontUI,fontSize:14,color:T.textSub,marginBottom:24,lineHeight:1.6}}>{fmt(timer)} de meditação. Sua aura foi atualizada.</p>
          <button onClick={()=>setDone(false)} style={btnStyle(T.goldGrad,"#000")}>Nova sessão</button>
        </Card>
      )}
    </div>
  );
}

function MovementScreen({user,onUpdate}) {
  const [steps,setSteps]=useState(user.stepsToday||3240);
  const [goal]=useState(user.stepsGoal||8000);
  const pct=Math.min(100,(steps/goal)*100);
  const dist=(steps*.00075).toFixed(2);
  const cal=Math.round(steps*.04);

  return (
    <div style={screenPad}>
      <SectionTitle sub="Movimento que eleva a aura">Movimento</SectionTitle>
      <Card glow style={{textAlign:"center",padding:"32px 20px",marginBottom:16}}>
        <div style={{position:"relative",width:160,height:160,margin:"0 auto 20px"}}>
          <svg width={160} height={160} style={{position:"absolute",transform:"rotate(-90deg)"}}>
            <circle cx={80} cy={80} r={70} fill="none" stroke="rgba(39,174,96,.15)" strokeWidth={7}/>
            <circle cx={80} cy={80} r={70} fill="none" stroke="#27ae60" strokeWidth={7} strokeDasharray={439} strokeDashoffset={439-(pct/100)*439} strokeLinecap="round" style={{transition:"stroke-dashoffset 1s ease",filter:"drop-shadow(0 0 8px #27ae60)"}}/>
          </svg>
          <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
            <div style={{fontFamily:T.fontDisplay,fontSize:28,color:"#27ae60"}}>{steps.toLocaleString()}</div>
            <div style={{fontFamily:T.fontUI,fontSize:11,color:T.textMuted}}>passos</div>
            <div style={{fontFamily:T.fontUI,fontSize:11,color:T.textSub}}>meta: {goal.toLocaleString()}</div>
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
          {[{label:"Distância",val:`${dist}km`,icon:"📍"},{label:"Calorias",val:`${cal}`,icon:"🔥"},{label:"Meta",val:`${Math.round(pct)}%`,icon:"🎯"}].map(({label,val,icon})=>(
            <div key={label} style={{padding:"10px 8px",borderRadius:T.r.md,background:"rgba(39,174,96,.08)",border:"1px solid rgba(39,174,96,.15)"}}>
              <div style={{fontSize:18,marginBottom:4}}>{icon}</div>
              <div style={{fontFamily:T.fontDisplay,fontSize:18,color:"#27ae60"}}>{val}</div>
              <div style={{fontFamily:T.fontUI,fontSize:10,color:T.textMuted}}>{label}</div>
            </div>
          ))}
        </div>
      </Card>
      <Card style={{marginBottom:16}}>
        <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.gold,letterSpacing:2,marginBottom:14}}>REGISTRAR</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          {[{label:"Caminhada 30min",s:3000,icon:"🚶"},{label:"Corrida 20min",s:3500,icon:"🏃"},{label:"Bike 45min",s:5000,icon:"🚴"},{label:"Academia",s:2000,icon:"💪"}].map(({label,s,icon})=>(
            <button key={label} onClick={()=>{const ns=steps+s;setSteps(ns);onUpdate({stepsToday:ns});}} style={{padding:"14px 12px",borderRadius:T.r.md,cursor:"pointer",background:"rgba(39,174,96,.08)",border:"1px solid rgba(39,174,96,.2)",display:"flex",flexDirection:"column",gap:4,alignItems:"flex-start"}}>
              <span style={{fontSize:22}}>{icon}</span>
              <span style={{fontFamily:T.fontUI,fontSize:12,color:T.textSub}}>{label}</span>
              <span style={{fontFamily:T.fontUI,fontSize:11,color:"#27ae60"}}>+{s.toLocaleString()}</span>
            </button>
          ))}
        </div>
      </Card>
      <Card>
        <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.gold,letterSpacing:2,marginBottom:14}}>SEMANA</div>
        <div style={{display:"flex",gap:6,alignItems:"flex-end",height:70}}>
          {["S","T","Q","Q","S","S","D"].map((d,i)=>{
            const h=20+Math.random()*50;const isToday=i===6;
            return <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}><div style={{width:"100%",borderRadius:4,background:isToday?"#27ae60":"rgba(39,174,96,.3)",height:h,filter:isToday?"drop-shadow(0 0 6px #27ae60)":"none"}}/><span style={{fontFamily:T.fontUI,fontSize:9,color:isToday?"#27ae60":T.textMuted}}>{d}</span></div>;
          })}
        </div>
      </Card>
    </div>
  );
}

function DiaryScreen({user,onUpdate}) {
  const [entries,setEntries]=useState(()=>load().diaryEntries||[]);
  const [writing,setWriting]=useState(false);
  const [text,setText]=useState("");
  const [mood,setMood]=useState(7);
  const [habits,setHabits]=useState({});
  const [auraNote,setAuraNote]=useState("");
  const moods=["😞","😕","😐","🙂","😊","😄","🌟","✨","🔥","💫"];

  function submit() {
    const entry={date:new Date().toLocaleDateString("pt-BR"),time:new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}),text,mood,habits,id:Date.now()};
    const ne=[entry,...entries];
    setEntries(ne);save({diaryEntries:ne.slice(0,30)});
    const kept=Object.values(habits).filter(v=>v==="kept").length;
    const broken=Object.values(habits).filter(v=>v==="broken").length;
    const note=(kept>0?`+${kept*4}pts pelos hábitos cumpridos. `:"")+(broken>0?`-${broken*5}pts pelos hábitos quebrados. `:"")+( mood>=7?`+${Math.round((mood-5)*1.5)}pts pelo bom humor.`:mood<5?`${Math.round((mood-5)*1.5)}pts pelo estado emocional.`:"Aura registrada.");
    setAuraNote(note);
    onUpdate({habitsKept:kept,habitsBroken:broken,emotionalScore:mood});
    setText("");setMood(7);setHabits({});
  }

  return (
    <div style={screenPad}>
      <SectionTitle sub="Registre seu dia, evolua sua aura">Diário</SectionTitle>
      {!writing&&!auraNote&&<button onClick={()=>setWriting(true)} style={{...btnStyle(T.purpleGrad),marginBottom:20}}>✦ Escrever sobre hoje</button>}
      {auraNote&&(
        <Card style={{marginBottom:20,background:"linear-gradient(135deg,rgba(155,109,255,.15),rgba(6,4,15,.95))",borderColor:T.borderPurple,animation:"scale-in .4s ease"}}>
          <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.purple,letterSpacing:2,marginBottom:8}}>AURA ATUALIZADA</div>
          <p style={{fontFamily:T.fontUI,fontSize:14,color:T.textSub,margin:0,lineHeight:1.6}}>{auraNote}</p>
          <button onClick={()=>{setAuraNote("");setWriting(false);}} style={{...btnStyle("transparent",T.textMuted,`1px solid ${T.border}`),marginTop:16,fontSize:12,padding:"8px 16px"}}>Novo registro</button>
        </Card>
      )}
      {writing&&(
        <Card style={{marginBottom:20}}>
          <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.gold,letterSpacing:2,marginBottom:16}}>COMO FOI SEU DIA?</div>
          <div style={{marginBottom:20}}>
            <label style={labelStyle}>Humor</label>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
              {moods.map((e,i)=>(
                <button key={i} onClick={()=>setMood(i+1)} style={{width:32,height:32,borderRadius:"50%",fontSize:15,border:"none",cursor:"pointer",background:mood===i+1?T.purpleSoft:"transparent",border:`1.5px solid ${mood===i+1?T.purple:"transparent"}`,transition:"all .2s"}}>{e}</button>
              ))}
            </div>
          </div>
          {user.habits?.length>0&&(
            <div style={{marginBottom:20}}>
              <label style={labelStyle}>Hábitos de hoje</label>
              {user.habits.map(h=>(
                <div key={h} style={{display:"flex",gap:6,marginBottom:8,alignItems:"center",flexWrap:"wrap"}}>
                  <span style={{fontFamily:T.fontUI,fontSize:13,color:T.textSub,flex:1,minWidth:120}}>{h}</span>
                  {["kept","partial","broken"].map(v=>(
                    <button key={v} onClick={()=>setHabits(hb=>({...hb,[h]:v}))} style={{padding:"4px 10px",borderRadius:T.r.full,cursor:"pointer",fontSize:11,background:habits[h]===v?(v==="kept"?"rgba(39,174,96,.2)":v==="partial"?"rgba(243,156,18,.2)":"rgba(192,57,43,.2)"):"transparent",border:`1px solid ${habits[h]===v?(v==="kept"?"#27ae60":v==="partial"?"#f39c12":"#c0392b"):T.border}`,color:habits[h]===v?(v==="kept"?"#27ae60":v==="partial"?"#f39c12":"#c0392b"):T.textMuted,fontFamily:T.fontUI}}>
                      {v==="kept"?"✓":v==="partial"?"≈":"✕"}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
          <div style={{marginBottom:20}}>
            <label style={labelStyle}>Escreva sobre seu dia</label>
            <textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Como você se sentiu? O que aconteceu?..." rows={5} style={{...inputStyle,resize:"vertical",lineHeight:1.6}}/>
          </div>
          <div style={{display:"flex",gap:10}}>
            <button onClick={()=>setWriting(false)} style={{...btnStyle("transparent",T.textMuted,`1px solid ${T.border}`),flex:1}}>Cancelar</button>
            <button onClick={submit} style={{...btnStyle(T.purpleGrad),flex:2}}>Salvar entrada</button>
          </div>
        </Card>
      )}
      {entries.length>0&&(
        <>
          <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.gold,letterSpacing:2,marginBottom:14}}>HISTÓRICO</div>
          {entries.map(e=>(
            <Card key={e.id} style={{marginBottom:12}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                <div style={{fontFamily:T.fontUI,fontSize:12,color:T.textMuted}}>{e.date} · {e.time}</div>
                <div style={{fontSize:18}}>{moods[(e.mood||7)-1]}</div>
              </div>
              {e.text&&<p style={{fontFamily:T.fontUI,fontSize:14,color:T.textSub,margin:"0 0 8px",lineHeight:1.65,whiteSpace:"pre-wrap"}}>{e.text.slice(0,150)}{e.text.length>150?"...":""}</p>}
              {Object.keys(e.habits||{}).length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:6}}>{Object.entries(e.habits).map(([h,v])=><Badge key={h} color={v==="kept"?"#27ae60":v==="partial"?"#f39c12":"#c0392b"}>{h.split(" ").slice(0,2).join(" ")} {v==="kept"?"✓":v==="partial"?"≈":"✕"}</Badge>)}</div>}
            </Card>
          ))}
        </>
      )}
    </div>
  );
}

function GroupsScreen({user}) {
  const [joined,setJoined]=useState(()=>load().joinedGroups||[]);
  const [tab,setTab]=useState("explore");
  const [showCreate,setShowCreate]=useState(false);
  const [newGroup,setNewGroup]=useState({name:"",desc:"",theme:""});
  const sign=SIGNS.find(s=>s.name===user.signName)||SIGNS[4];
  const defaultGroups=[
    {id:1,name:`${sign.name}s em Evolução`,desc:"Para pessoas do mesmo signo focadas em crescimento pessoal.",theme:"Astrologia",members:847,emoji:sign.emoji,color:sign.color},
    {id:2,name:"Meditação Matinal",desc:"Praticantes de meditação às manhãs.",theme:"Meditação",members:1240,emoji:"🧘",color:T.purple},
    {id:3,name:"Biohackers do Bem",desc:"Otimização de corpo e mente.",theme:"Saúde",members:312,emoji:"⚗️",color:"#27ae60"},
    {id:4,name:"Equilíbrio Emocional",desc:"Espaço seguro para partilhar e curar.",theme:"Emocional",members:589,emoji:"💜",color:"#8e44ad"},
    {id:5,name:"Corredores da Aura",desc:"Bem-estar físico e espiritual juntos.",theme:"Movimento",members:224,emoji:"🏃",color:"#e67e22"},
    {id:6,name:"Lua Cheia Club",desc:"Rituais durante as fases lunares.",theme:"Espiritualidade",members:1830,emoji:"🌕",color:"#3498db"},
  ];
  const [groups,setGroups]=useState(()=>[...defaultGroups,...(load().customGroups||[])]);

  function joinGroup(id){const n=joined.includes(id)?joined.filter(j=>j!==id):[...joined,id];setJoined(n);save({joinedGroups:n});}
  function createGroup(){const ng={id:Date.now(),...newGroup,members:1,emoji:"✦",color:T.purple};const ng2=[...groups,ng];setGroups(ng2);const custom=ng2.filter(g=>!defaultGroups.find(d=>d.id===g.id));save({customGroups:custom});setShowCreate(false);setNewGroup({name:"",desc:"",theme:""});joinGroup(ng.id);}

  return (
    <div style={screenPad}>
      <SectionTitle sub="Comunidade e conexão">Grupos</SectionTitle>
      <div style={{display:"flex",gap:8,marginBottom:20}}>
        {[["explore","Explorar"],["mine","Meus grupos"]].map(([id,label])=>(
          <button key={id} onClick={()=>setTab(id)} style={{flex:1,padding:"10px",borderRadius:T.r.full,cursor:"pointer",background:tab===id?T.purpleGrad:"transparent",border:`1px solid ${tab===id?"transparent":T.border}`,color:tab===id?"#fff":T.textMuted,fontFamily:T.fontUI,fontSize:13}}>{label}</button>
        ))}
      </div>
      {tab==="explore"&&(
        <>
          <button onClick={()=>setShowCreate(true)} style={{...btnStyle("rgba(201,162,39,.15)",T.goldLight,`1px solid ${T.borderGold}`),marginBottom:16,fontSize:13}}>+ Criar novo grupo</button>
          {groups.map(g=>(
            <Card key={g.id} style={{display:"flex",gap:14,marginBottom:12,padding:"16px 18px"}}>
              <div style={{width:48,height:48,borderRadius:T.r.md,background:`${g.color}20`,border:`1px solid ${g.color}30`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,flexShrink:0}}>{g.emoji}</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontFamily:T.fontUI,fontSize:14,color:T.text,marginBottom:3}}>{g.name}</div>
                <div style={{fontFamily:T.fontUI,fontSize:12,color:T.textMuted,marginBottom:6,lineHeight:1.4}}>{g.desc}</div>
                <div style={{display:"flex",gap:8,alignItems:"center"}}><Badge color={g.color}>{g.theme}</Badge><span style={{fontFamily:T.fontUI,fontSize:11,color:T.textMuted}}>{g.members} membros</span></div>
              </div>
              <button onClick={()=>joinGroup(g.id)} style={{padding:"8px 12px",borderRadius:T.r.md,cursor:"pointer",flexShrink:0,alignSelf:"center",background:joined.includes(g.id)?"rgba(155,109,255,.2)":"transparent",border:`1px solid ${joined.includes(g.id)?T.purple:T.border}`,color:joined.includes(g.id)?T.purple:T.textMuted,fontFamily:T.fontUI,fontSize:12}}>{joined.includes(g.id)?"✓":"Entrar"}</button>
            </Card>
          ))}
        </>
      )}
      {tab==="mine"&&(
        groups.filter(g=>joined.includes(g.id)).length===0?(
          <div style={{textAlign:"center",padding:"40px 20px"}}><div style={{fontSize:48,marginBottom:16}}>💫</div><p style={{fontFamily:T.fontUI,fontSize:14,color:T.textMuted}}>Nenhum grupo ainda. Explore e encontre sua comunidade.</p></div>
        ):groups.filter(g=>joined.includes(g.id)).map(g=>(
          <Card key={g.id} style={{display:"flex",gap:14,marginBottom:12,padding:"16px 18px",borderColor:`${g.color}30`}}>
            <div style={{width:48,height:48,borderRadius:T.r.md,background:`${g.color}20`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24}}>{g.emoji}</div>
            <div style={{flex:1}}><div style={{fontFamily:T.fontUI,fontSize:14,color:T.text}}>{g.name}</div><Badge color={g.color} style={{marginTop:4}}>{g.theme}</Badge></div>
          </Card>
        ))
      )}
      {showCreate&&(
        <Modal onClose={()=>setShowCreate(false)}>
          <div style={{fontFamily:T.fontDisplay,fontSize:22,color:T.text,marginBottom:20}}>Criar grupo</div>
          {[{label:"Nome",key:"name",ph:"Ex: Leões meditadores"},{label:"Descrição",key:"desc",ph:"Sobre o que é?"},{label:"Tema",key:"theme",ph:"Ex: Astrologia, Meditação..."}].map(({label,key,ph})=>(
            <div key={key} style={{marginBottom:16}}>
              <label style={labelStyle}>{label}</label>
              <input value={newGroup[key]} onChange={e=>setNewGroup(g=>({...g,[key]:e.target.value}))} placeholder={ph} style={inputStyle}/>
            </div>
          ))}
          <button onClick={createGroup} style={btnStyle(T.purpleGrad)} disabled={!newGroup.name}>Criar grupo</button>
        </Modal>
      )}
    </div>
  );
}

function ProfileScreen({user,onUpdate,auraScore}) {
  const [editing,setEditing]=useState(false);
  const [form,setForm]=useState(user);
  const level=getAuraLevel(auraScore);
  const sign=SIGNS.find(s=>s.name===user.signName)||SIGNS[4];
  const weekData=Array.from({length:7},(_,i)=>({day:["S","T","Q","Q","S","S","D"][i],score:Math.max(20,Math.min(100,(auraScore||55)+Math.round((Math.random()-.5)*30)))}));
  return (
    <div style={screenPad}>
      <div style={{textAlign:"center",marginBottom:24,paddingTop:8}}>
        <div style={{width:76,height:76,borderRadius:"50%",background:`linear-gradient(135deg,${sign.color}40,${T.purpleDeep})`,border:`2px solid ${sign.color}50`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:36,margin:"0 auto 14px",animation:"gentle-glow 4s ease-in-out infinite"}}>{sign.emoji}</div>
        <h1 style={{fontFamily:T.fontDisplay,fontSize:28,fontWeight:400,color:T.text,margin:"0 0 4px"}}>{user.name||"Viajante"}</h1>
        <p style={{fontFamily:T.fontUI,fontSize:13,color:T.textMuted,margin:"0 0 8px"}}>{sign.name} · {user.goal||"Em evolução"}</p>
        <Badge color={level.color}>Aura {level.label}</Badge>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:16}}>
        {[{label:"Aura",val:auraScore,icon:"✦",color:level.color},{label:"Streak",val:`${user.meditationStreak||0}d`,icon:"🔥",color:"#e67e22"},{label:"Entradas",val:(load().diaryEntries||[]).length,icon:"📔",color:T.purple}].map(({label,val,icon,color})=>(
          <Card key={label} style={{textAlign:"center",padding:"14px 10px"}}><div style={{fontSize:18,marginBottom:4}}>{icon}</div><div style={{fontFamily:T.fontDisplay,fontSize:22,color}}>{val}</div><div style={{fontFamily:T.fontUI,fontSize:11,color:T.textMuted}}>{label}</div></Card>
        ))}
      </div>

      {/* FEATURE 2: Aura Timeline */}
      <Card style={{marginBottom:16}}><AuraTimeline user={user}/></Card>

      <Card style={{marginBottom:16}}>
        <div style={{fontFamily:T.fontCeremony,fontSize:11,color:T.gold,letterSpacing:2,marginBottom:14}}>SEMANA EM BARRAS</div>
        <div style={{display:"flex",gap:6,alignItems:"flex-end",height:60}}>
          {weekData.map(({day,score},i)=>{const lv=getAuraLevel(score);const h=(score/100)*56;const isToday=i===6;return(<div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}><div style={{width:"100%",borderRadius:4,background:isToday?lv.color:`${lv.color}50`,height:h,transition:"height .6s ease",filter:isToday?`drop-shadow(0 0 5px ${lv.color})`:"none"}}/><span style={{fontFamily:T.fontUI,fontSize:9,color:isToday?lv.color:T.textMuted}}>{day}</span></div>);})}
        </div>
      </Card>

      <button onClick={()=>setEditing(!editing)} style={{...btnStyle("transparent",T.textSub,`1px solid ${T.border}`),marginBottom:editing?16:0,fontSize:13}}>{editing?"Cancelar":"Editar perfil"}</button>
      {editing&&(
        <Card style={{animation:"slide-up .3s ease",marginTop:16}}>
          {[{label:"Nome",key:"name"},{label:"Objetivo",key:"goal"}].map(({label,key})=>(
            <div key={key} style={{marginBottom:16}}><label style={labelStyle}>{label}</label><input value={form[key]||""} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))} style={inputStyle}/></div>
          ))}
          <button onClick={()=>{onUpdate(form);setEditing(false);}} style={btnStyle(T.goldGrad,"#000")}>Salvar</button>
        </Card>
      )}
    </div>
  );
}

function PremiumScreen({user,isPremium,onSubscribe}) {
  if(isPremium) return (
    <div style={screenPad}>
      <SectionTitle sub="Você tem acesso completo">Premium</SectionTitle>
      <Card style={{textAlign:"center",padding:"48px 20px",background:"linear-gradient(160deg,rgba(201,162,39,.12),rgba(6,4,15,.95))",borderColor:T.borderGold,animation:"gentle-glow 4s ease-in-out infinite"}}>
        <div style={{fontSize:56,marginBottom:16}}>👑</div>
        <div style={{fontFamily:T.fontCeremony,fontSize:22,color:T.goldLight,letterSpacing:2}}>PREMIUM ATIVO</div>
      </Card>
    </div>
  );
  const features=[
    {icon:"🔮",title:"Análise profunda da aura",desc:"Relatório detalhado com fatores e tendências."},
    {icon:"🧠",title:"Oráculo IA avançado",desc:"Respostas mais profundas, contexto personalizado."},
    {icon:"📊",title:"Relatório semanal",desc:"Insights acionáveis sobre seus hábitos."},
    {icon:"✨",title:"Análise emocional",desc:"Padrões emocionais identificados no diário."},
    {icon:"🌙",title:"Mapa astral completo",desc:"Solar, lunar, ascendente e aspectos."},
    {icon:"🎯",title:"Metas inteligentes",desc:"Acompanhamento adaptativo com base na rotina."},
  ];
  return (
    <div style={screenPad}>
      <SectionTitle sub="Eleve sua jornada ao próximo nível">Premium</SectionTitle>
      <Card style={{background:"linear-gradient(135deg,rgba(201,162,39,.15),rgba(90,47,168,.2))",borderColor:T.borderGold,textAlign:"center",padding:"32px 20px",marginBottom:20}}>
        <div style={{fontSize:48,marginBottom:12}}>👑</div>
        <div style={{fontFamily:T.fontCeremony,fontSize:22,color:T.goldLight,letterSpacing:2}}>AUROHEALTH PREMIUM</div>
        <div style={{fontFamily:T.fontDisplay,fontSize:40,color:T.gold,margin:"16px 0 4px"}}>R$ 29<span style={{fontSize:18,color:T.textMuted}}>/mês</span></div>
        <button onClick={onSubscribe} style={{...btnStyle(T.goldGrad,"#000"),marginTop:16}}>Assinar agora</button>
      </Card>
      {features.map(({icon,title,desc})=>(
        <Card key={title} style={{display:"flex",gap:14,marginBottom:10,padding:"16px 18px"}}>
          <span style={{fontSize:24,flexShrink:0}}>{icon}</span>
          <div><div style={{fontFamily:T.fontUI,fontSize:14,color:T.text,marginBottom:3}}>{title}</div><div style={{fontFamily:T.fontUI,fontSize:12,color:T.textMuted,lineHeight:1.5}}>{desc}</div></div>
        </Card>
      ))}
    </div>
  );
}

// ─── NAVIGATION ───────────────────────────────────────────────────────────────
function BottomNav({active,onChange}) {
  const tabs=[{id:"home",icon:"✦",label:"Início"},{id:"oracle",icon:"◎",label:"Oráculo"},{id:"astro",icon:"☽",label:"Astral"},{id:"diary",icon:"◈",label:"Diário"},{id:"profile",icon:"⬡",label:"Perfil"}];
  return (
    <nav style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:430,height:68,background:"rgba(6,4,15,.97)",backdropFilter:"blur(20px)",borderTop:`1px solid ${T.border}`,display:"flex",zIndex:100}}>
      {tabs.map(({id,icon,label})=>{const isA=active===id;return(
        <button key={id} onClick={()=>onChange(id)} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:3,border:"none",background:"transparent",cursor:"pointer",position:"relative",padding:"8px 4px"}}>
          {isA&&<div style={{position:"absolute",top:0,left:"50%",transform:"translateX(-50%)",width:28,height:2,background:T.purple,borderRadius:"0 0 2px 2px"}}/>}
          <span style={{fontSize:18,color:isA?T.purple:T.textMuted,transition:"color .2s",filter:isA?`drop-shadow(0 0 6px ${T.purple})`:"none"}}>{icon}</span>
          <span style={{fontFamily:T.fontUI,fontSize:9,color:isA?T.purple:T.textMuted,letterSpacing:.5}}>{label}</span>
        </button>
      );})}
    </nav>
  );
}

function SecondaryNav({active,onChange}) {
  const tabs=[{id:"meditation",icon:"🧘",label:"Meditação"},{id:"movement",icon:"👣",label:"Movimento"},{id:"groups",icon:"◉",label:"Grupos"},{id:"letter",icon:"✉️",label:"Futuro"},{id:"premium",icon:"👑",label:"Premium"}];
  return (
    <div style={{display:"flex",gap:6,padding:"12px 16px 10px",overflowX:"auto"}}>
      {tabs.map(({id,icon,label})=>(
        <button key={id} onClick={()=>onChange(id===active?null:id)} style={{flexShrink:0,padding:"8px 14px",borderRadius:T.r.full,cursor:"pointer",background:active===id?"rgba(155,109,255,.15)":"rgba(255,255,255,.03)",border:`1px solid ${active===id?T.borderPurple:T.border}`,color:active===id?T.purple:T.textMuted,fontFamily:T.fontUI,fontSize:11,display:"flex",gap:6,alignItems:"center"}}>
          <span>{icon}</span>{label}
        </button>
      ))}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [phase,setPhase]=useState("splash");
  const [user,setUser]=useState(()=>load().user||null);
  const [tab,setTab]=useState("home");
  const [secTab,setSecTab]=useState(null);
  const [isPremium,setIsPremium]=useState(()=>load().isPremium||false);

  function updateUser(data) {
    const nu={...user,...data};
    if(data.meditated!==undefined||data.stepsToday!==undefined||data.habitsKept!==undefined||data.emotionalScore!==undefined){
      nu.auraScore=calcAuraScore({baseAura:nu.baseAura||50,...nu});
    }
    setUser(nu);save({user:nu});
  }

  const handleSplashDone=useCallback(()=>{
    setPhase(user?.name?"main":"onboarding");
  },[user]);

  const handleOnboard=useCallback((data)=>{
    const nu={...data,auraScore:55,baseAura:55};
    setUser(nu);save({user:nu});setPhase("main");
  },[]);

  const active=secTab||tab;
  const aura=user?.auraScore||55;

  function renderScreen() {
    switch(active) {
      case "home": return <HomeScreen user={user} onUpdate={updateUser}/>;
      case "oracle": return <OracleScreen user={user} onUpdate={updateUser}/>;
      case "astro": return <AstrologyScreen user={user}/>;
      case "diary": return <DiaryScreen user={user} onUpdate={updateUser}/>;
      case "profile": return <ProfileScreen user={user} onUpdate={updateUser} auraScore={aura}/>;
      case "meditation": return <MeditationScreen user={user} onUpdate={updateUser}/>;
      case "movement": return <MovementScreen user={user} onUpdate={updateUser}/>;
      case "groups": return <GroupsScreen user={user}/>;
      case "letter": return <FutureLetter user={user} auraScore={aura}/>;
      case "premium": return <PremiumScreen user={user} isPremium={isPremium} onSubscribe={()=>{setIsPremium(true);save({isPremium:true});}}/>;
      default: return <HomeScreen user={user} onUpdate={updateUser}/>;
    }
  }

  return (
    <>
      <GlobalStyles/>
      {phase==="splash"&&<SplashScreen onDone={handleSplashDone}/>}
      {phase==="onboarding"&&(
        <div style={appContainer}><OnboardingScreen onComplete={handleOnboard}/></div>
      )}
      {phase==="main"&&user&&(
        <div style={appContainer}>
          <div style={{position:"fixed",top:0,left:"50%",transform:"translateX(-50%)",width:430,height:"100vh",pointerEvents:"none",zIndex:0,background:"radial-gradient(ellipse at 50% -20%,rgba(90,47,168,.12) 0%,transparent 60%)"}}/>
          <div style={{position:"relative",zIndex:1}}>
            <SecondaryNav active={secTab} onChange={(id)=>{setSecTab(id);}}/>
            {renderScreen()}
          </div>
          <BottomNav active={secTab?null:tab} onChange={(id)=>{setTab(id);setSecTab(null);}}/>
        </div>
      )}
    </>
  );
}
