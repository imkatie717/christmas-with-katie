import { useEffect, useRef, useState } from 'react'
import './WishBubbles.css'

type Wish = {id:string; nickname:string; message:string; sent_at:string}
const url = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '')
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '').trim()
const storageKey = (id:string) => 'katie-wish:' + url + ':' + id
function tokenFor(id:string) {
  try { return localStorage.getItem(storageKey(id)) || '' } catch { return '' }
}
async function call<T>(action:string, data:object):Promise<T> {
  if (!url.startsWith('https://') || !key.startsWith('sb_publishable_'))
    throw new Error('请配置 .env.local 中的项目网址和 Publishable key，再重启 Vite。')
  const r = await fetch(url + '/rest/v1/rpc/katie_' + action + '_v1', {
    method:'POST', headers:{apikey:key,'Content-Type':'application/json'},
    body:JSON.stringify(data), cache:'no-store', signal:AbortSignal.timeout(15000)
  })
  if (!r.ok) throw new Error('请求失败（' + r.status + '），请检查项目网址、公开密钥和 SQL 配置。')
  return r.json()
}
const notice = (e:unknown) => e instanceof Error ? e.message : '连接失败，请重试'
export default function WishBubbles(){
  const dialog = useRef<HTMLDialogElement>(null)
  const [latest,setLatest] = useState<Wish[]>([])
  const [page,setPage] = useState(0)
  const [older,setOlder] = useState<Wish[]>([])
  const [tick,setTick] = useState(0)
  const [refresh,reload] = useState(0)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [loadError,setLoadError] = useState('')
  const [name,setName] = useState('')
  const [message,setMessage] = useState('')
  const [receipt,setReceipt] = useState('')
  const [focus,setFocus] = useState<Wish|null>(null)
  const [removing,setRemoving] = useState('')
  const [code,setCode] = useState('')
  const [open,setOpen] = useState(false)
  const [paused,setPaused] = useState(false)
  const rows = page ? older : latest
  useEffect(()=>{
    let alive = true, loading = false
    async function sync(){
      if (loading || document.hidden) return
      loading = true
      try {
        const first = await call<Wish[]>('list',{page_no:0})
        if(alive) setLatest(first)
        if(page){
          const next = await call<Wish[]>('list',{page_no:page})
          if(alive) setOlder(next)
        }
        if(alive) setLoadError('')
      } catch(e) { if(alive) setLoadError(notice(e)) }
      finally { loading=false }
    }
    void sync()
    const timer = window.setInterval(sync,10000)
    document.addEventListener('visibilitychange',sync)
    return ()=>{alive=false;clearInterval(timer);document.removeEventListener('visibilitychange',sync)}
  },[page,refresh])
  useEffect(()=>{
    if(open || paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(()=>setTick(t=>t+1),8000)
    return ()=>clearInterval(timer)
  },[open,paused])
  function show(w:Wish|null){
    setFocus(w);setRemoving('');setError('');setPage(0);setOpen(true)
    dialog.current?.showModal()
  }
  async function send(){
    if (busy || !message.trim()) return
    setBusy(true);setError('')
    const token=Array.from(crypto.getRandomValues(new Uint8Array(24)), n=>n.toString(16).padStart(2,'0')).join('')
    try {
      const id=await call<string>('send',{author_name:name.trim()||'匿名朋友',body_text:message.trim(),removal_key:token})
      try {localStorage.setItem(storageKey(id),token)} catch { /* receipt remains visible */ }
      setReceipt(token);setMessage('');setTick(0);setPage(0);setFocus(null);reload(n=>n+1)
    } catch(e){setError(notice(e)+' 若已发出，请保留本次删除码并刷新确认：'+token)}
    finally {setBusy(false)}
  }
  async function remove(id:string){
    if(busy) return
    setBusy(true);setError('')
    try{
      const ok=await call<boolean>('remove',{wish_id:id,removal_key:code.trim()})
      if(!ok){setError('删除码不匹配，或这条祝福已被删除。');return}
      try {localStorage.removeItem(storageKey(id))}catch{ /* storage may be unavailable */ }
      setLatest(a=>a.filter(w=>w.id!==id));setOlder(a=>a.filter(w=>w.id!==id))
      if(receipt===code.trim()) setReceipt('')
      setFocus(null);setRemoving('');setCode('');reload(n=>n+1)
    }catch(e){setError(notice(e))}finally{setBusy(false)}
  }
  const pool=latest.slice(0,20)
  const list=focus?[focus]:rows.slice(0,20)
  return <div className="kw">
    {Array.from({length:Math.min(4,pool.length)},(_,i)=>{
      const w=pool[((pool.length>2?tick:0)+i)%pool.length]
      return <button type="button" className={'kw-bubble kw-slot'+i} key={i}
        onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}
        onClick={()=>show(w)}><strong>✦ {w.nickname}</strong><span>{w.message}</span></button>
    })}
    <button className="kw-launch" type="button" onClick={()=>show(null)}>✧ 写wishes · 看全部</button>
    <dialog ref={dialog} aria-label="圣诞wishes墙" onClose={()=>{setOpen(false);setPaused(false);setRemoving('');setCode('');setError('')}}>
      <header><h2>wishes</h2><button type="button" onClick={()=>dialog.current?.close()}>关闭</button></header>
      {focus ? <button onClick={()=>show(null)}>← 全部wishes / 写一条</button> :
      <form onSubmit={e=>{e.preventDefault();void send()}}>
        <input aria-label="昵称" maxLength={20} value={name} placeholder="昵称（选填）" onChange={e=>setName(e.target.value)}/>
        <textarea aria-label="祝福" rows={3} required maxLength={200} placeholder="想对大家说的话…" value={message} onChange={e=>setMessage(e.target.value)}/>
        <footer><small>所有人可见 · {message.length}/200</small><button disabled={busy||!message.trim()}>送出祝福</button></footer>
      </form>}
      {receipt && <section className="kw-note">已送出！请私下保存删除码，换设备时可用。<code>{receipt}</code>
        <button onClick={()=>setReceipt('')}>已保存，隐藏</button></section>}
      {(error||loadError) && <p role="alert">{error||loadError}</p>}
      {!list.length&&!loadError&&<p>这里还没有祝福，写下第一句吧。</p>}
      {list.map(w=><article key={w.id}>
        <strong>{w.nickname}</strong> <small>{new Date(w.sent_at).toLocaleString('zh-CN')}</small>
        <p>{w.message}</p>
        {removing===w.id ? <section>
          <input type="password" autoComplete="off" aria-label="删除码" placeholder="输入这条祝福的删除码" value={code} onChange={e=>setCode(e.target.value)}/>
          <footer><button disabled={busy} onClick={()=>{setRemoving('');setCode('');setError('')}}>取消</button>
          <button disabled={busy||!code.trim()} onClick={()=>void remove(w.id)}>确认删除</button></footer>
        </section>:<button onClick={()=>{setRemoving(w.id);setCode(tokenFor(w.id));setError('')}}>{tokenFor(w.id)?'删除我的祝福':'凭删除码删除'}</button>}
      </article>)}
      {!focus&&<footer><button disabled={!page} onClick={()=>{setOlder([]);setPage(page-1)}}>上一页</button>
        第 {page+1} 页<button disabled={rows.length<=20} onClick={()=>{setOlder([]);setPage(page+1)}}>下一页</button></footer>}
    </dialog>
  </div>
}
