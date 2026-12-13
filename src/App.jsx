import React,{useCallback,useEffect,useRef,useState} from 'react';
import {Button,Select,Navigation,NavigationLink} from '@ersione/design-system/react';
import {projects} from './projects';
import {personalLinks,siteLinks} from './site';
import {games} from './games';
import Arcade from './Arcade';
import {useLighting} from './use-lighting';
import {stops} from './world/chart';
import {expansion} from './world/expansion';
const destinations=[...stops,...expansion];
import {Sky,Products,Journal,GameShelf,Icon,badges} from './world/Sky';
import './style.css';
import './mini-games.css';
import './studio-layout.css';
import './studio-theme.css';
import './world/sky.css';
import './world/fieldguide.css';
import './world/expedition-theme.css';

const House=React.lazy(()=>import('./House.jsx'));

const campaigns = {
  skydefense: React.lazy(() => import('./skydefense/SkyDefense.jsx')),
  cloudracer: React.lazy(() => import('./cloudracer/CloudRacer.jsx')),
  starsurvival: React.lazy(() => import('./starsurvival/StarSurvival.jsx')),
  railway: React.lazy(() => import('./railway/Railway.jsx')),
  starbound: React.lazy(() => import('./starbound/Starbound.jsx')),
  windward: React.lazy(() => import('./windward/Windward.jsx')),
  garden: React.lazy(() => import('./garden/Garden.jsx'))
};

function Campaign({id,onExit,onComplete}){
  const ref=useRef(null);
  const Game=campaigns[id];
  useEffect(()=>{
    const el=ref.current;
    el.showModal();
    return ()=>el.close();
  },[]);
  return <dialog ref={ref} className="campaign eds-theme" data-brand="blue" aria-label={destinations.find(s=>s.id===id).name} onCancel={e=>e.preventDefault()}>
    <React.Suspense fallback={<button type="button" onClick={onExit}>불러오는 중 · 돌아가기</button>}>
      <Game onExit={onExit} onComplete={onComplete}/>
    </React.Suspense>
  </dialog>;
}

const logKey='ers-studio-constellation-v1';
function readLog(){
  try{
    const stored=JSON.parse(localStorage.getItem(logKey));
    if(Array.isArray(stored))return badges.map(([id])=>id).filter(id=>stored.includes(id));
  }catch{}
  return [];
}

function readRoute(){
  const params=new URLSearchParams(location.search);
  if(Object.hasOwn(campaigns,params.get('game')))return params.get('game');
  return params.get('place')==='house'||params.get('capture')==='house'?'house':'map';
}

// The static render always starts with the public map. Defer interactive
// scene creation until we know which destination the visitor linked to.
export default function App(){
  const [route,setRoute]=useState(null);
  const [last,setLast]=useState('house');
  const [doorReturn,setDoorReturn]=useState(false);
  const [selected,setSelected]=useState(null),[collected,setCollected]=useState([]);
  const {mode,night,choose}=useLighting();
  const dialog=useRef(null),priorFocus=useRef(null),fromMarket=useRef(false);
  const collect=useCallback(id=>{
    setCollected(old=>old.includes(id)?old:[...old,id]);
  },[]);
  useEffect(()=>{
    const sync=()=>{
      setSelected(null);
      const next=readRoute();
      setRoute(next);
      if(next!=='map')setLast(next);
      if(next==='house')collect('house');
    };
    setCollected(readLog());
    sync();
    window.addEventListener('popstate',sync);
    return ()=>window.removeEventListener('popstate',sync);
  },[collect]);
  useEffect(()=>{
    if(!collected.length)return;
    try{localStorage.setItem(logKey,JSON.stringify(collected));}catch{}
  },[collected]);
  useEffect(()=>{
    const el=dialog.current;
    if(!el)return;
    if(selected){
      if(!el.open){
        priorFocus.current=document.activeElement;
        el.showModal();
      }
      el.scrollTop=0;
      if(selected!=='game')el.querySelector('.close')?.focus({preventScroll:true});
    }else if(el.open){
      el.close();
      priorFocus.current?.focus({preventScroll:true});
    }
  },[selected]);

  function travel(id){
    setSelected(null);
    setDoorReturn(id==='map'&&route==='house');
    const url=new URL(location.href);
    url.search='';
    if(id==='house')url.searchParams.set('place',id);
    else if(id!=='map')url.searchParams.set('game',id);
    if(id==='map')history.replaceState(null,'',url);
    else history.pushState(null,'',url);
    setRoute(id);
    if(id!=='map')setLast(id);
    if(id==='house')collect(id);
    window.scrollTo(0,0);
  }
  function open(id){
    if(id==='house'||Object.hasOwn(campaigns,id)){travel(id);return;}
    if(projects.some(p=>p.id===id))collect(id);
    fromMarket.current=selected==='market';
    setSelected(id);
  }
  const close=()=>setSelected(null);
  const p=projects.find(p=>p.id===selected);
  const home=route==='house';
  if(Object.hasOwn(campaigns,route)){
    return <Campaign key={route} id={route} onExit={()=>travel('map')} onComplete={()=>collect(route)}/>;
  }
  return <main className={'app eds-theme islands'+(night?' night':'')+(home?' indoors':'')} data-brand="blue" data-dark={String(night)} data-lighting-preference={mode}>
    <header className="studio-header">
      <a className="wordmark" href={import.meta.env.BASE_URL}><Icon id="star"/>ersione<span>/</span>studio</a>
      <div className="lighting-controls">
        <label className="visually-hidden" htmlFor="studio-lighting">작업실 조명</label>
        <Select id="studio-lighting" controlSize="sm" value={mode} onChange={e=>choose(e.target.value)} aria-describedby="lighting-help">
          <option value="auto">자동</option><option value="day">낮</option><option value="night">밤</option>
        </Select>
        <span id="lighting-help" className="visually-hidden">자동은 현지 시간 오전 7시부터 오후 7시까지 낮, 그 밖에는 밤입니다.</span>
      </div>
      <Navigation size="sm" className="common-links" aria-label="사이트 바로가기">{siteLinks.map(link=><NavigationLink key={link.id} href={link.url} active={link.id==='studio'} target={link.id==='studio'?undefined:'_blank'} rel={link.id==='studio'?undefined:'noreferrer'}>{link.name}</NavigationLink>)}</Navigation>

    </header>
    {home?<React.Suspense fallback={<p>작업실 불을 켜는 중…</p>}>
      <House night={night} selected={selected} setSelected={open} onExit={()=>travel('map')}/>
    </React.Suspense>:<Sky key={route||'preview'} active={Boolean(route)} onVisit={open} paused={Boolean(selected)} start={last} doorReturn={doorReturn} badges={collected}/>}
    <div id="studio-directory" className="studio-directory"><GameShelf open={open}/>
    <section className="travel-section market-shelf"><div className="shelf-head">
      <h2>구름 시장</h2><span>Louis Kim의 프로젝트</span>
    </div><Products open={open}/></section>
    </div><section className="studio-about" aria-labelledby="studio-about-title"><details><summary id="studio-about-title">작업실과 프로젝트 소개</summary><div className="studio-about-content"><p>Louis Kim의 개인 작업실이자 플레이그라운드입니다. Ersione이라는 이름으로 만드는 개인 프로젝트와 실험을 모으고, 구름섬의 구름 급행, 별무리 원정대, 바람의 항로와 별빛 정원, 작업실의 레트로 게임기를 즐길 수 있습니다.</p><div className="project-descriptions">{projects.map(project=><article key={project.id}><h3>{project.name}</h3><p>{project.description}</p><a href={project.url} target="_blank" rel="noreferrer">{project.name} 서비스 둘러보기 ↗</a>{project.repo&&<a href={project.repo} target="_blank" rel="noreferrer">{project.name} 공개 소스 ↗</a>}</article>)}</div><p className="games-description">게임 콘솔에서 {games.map(game=>game.name).join(' · ')}를 만나보세요.</p></div></details></section>
    <footer><div className="footer-credit"><span>만들고, 다듬고, 다시 만들기.</span><span>© {new Date().getFullYear()} Louis Kim · Ersione’s Studio</span></div><nav className="footer-links" aria-label="Louis Kim 바로가기">{personalLinks.map(link=><a key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.name} ↗</a>)}</nav></footer>

    <dialog ref={dialog} data-panel={selected} aria-label={p?.name||({game:'레트로 게임기',market:'구름 시장',journal:'별자리 수첩'})[selected]}
        onCancel={close} onClick={e=>{if(e.target===dialog.current)close();}}>
      <Button variant="ghost" size="sm" className="close" onClick={close} aria-label="닫기">×</Button>
      {selected==='game'&&<Arcade/>}
      {selected==='market'&&<><p className="chart-kicker">CLOUD MARKET</p><h2>구름 시장</h2><Products open={open}/></>}
      {selected==='journal'&&<Journal open={open} collected={collected}/>}
      {p&&<>
        <div className="project-poster" data-stall={p.id}><Icon id={p.id}/></div>
<p className="eyebrow" style={{color:p.color}}>{p.category}</p><h2>{p.name}</h2><p className="dialog-subtitle">{p.subtitle}</p><p>{p.description}</p><div className="dialog-actions"><a className="action eds-button eds-button--primary eds-control--sm" href={p.url} target="_blank" rel="noreferrer">프로젝트 둘러보기 ↗</a>{p.repo&&<a className="action secondary eds-button eds-button--secondary eds-control--sm" href={p.repo} target="_blank" rel="noreferrer">소스 코드 ↗</a>}</div>
        {fromMarket.current&&<button className="market-return" onClick={()=>open('market')}>← 구름 시장으로</button>}
      </>}
    </dialog>
  </main>;
}
