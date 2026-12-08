import {rs,totals} from '../utils';
const TYPES=['Dine-in','Takeaway','Delivery'];
const TABLES=[1,2,3,4,5,6,7,8,9,10];

export default function OrderPanel({form,setForm,items,add,dec,place,clear,sheet,setSheet,storageReady,placing}){
  const T=totals(items,form.disc,form.tax);
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  return (<>
    <div className={'scrim'+(sheet?' open':'')} onClick={()=>setSheet(false)}/>
    <aside className={'panel'+(sheet?' open':'')}>
      <button className="sheetx" onClick={()=>setSheet(false)}>Hide order</button>
      <div className="seg">
        {TYPES.map(t=><button key={t} className={form.type===t?'on':''} onClick={()=>set('type',t)}>{t}</button>)}
      </div>
      {form.type==='Dine-in' &&
        <label className="row">Table
          <select value={form.table} onChange={e=>set('table',+e.target.value)}>
            {TABLES.map(n=><option key={n}>{n}</option>)}
          </select>
        </label>}
      <div className="lines">
        {items.length ? items.map(i=>(
          <div className="line" key={i.id}>
            <div className="nm">{i.n}<small>{rs(i.p)} each</small></div>
            <div className="step">
              <button onClick={()=>dec(i.id)} aria-label="Remove one">−</button><b>{i.q}</b>
              <button onClick={()=>add(i.id)} aria-label="Add one">+</button>
            </div>
            <b>{rs(i.p*i.q)}</b>
          </div>
        )) : <div className="empty">Tap an item to start the order.</div>}
      </div>
      <label className="row">Discount %<input type="number" min="0" max="100" value={form.disc} onChange={e=>set('disc',e.target.value)}/></label>
      <label className="row">Tax %<input type="number" min="0" max="100" value={form.tax} onChange={e=>set('tax',e.target.value)}/></label>
      <div className="tot"><span>Subtotal</span><span>{rs(T.sub)}</span></div>
      <div className="tot"><span>Discount</span><span>− {rs(T.d)}</span></div>
      <div className="tot"><span>Tax</span><span>{rs(T.t)}</span></div>
      <div className="tot g"><span>Total</span><span>{rs(T.total)}</span></div>
      <button className="btn" disabled={!items.length || !storageReady || placing} onClick={place}>{!storageReady ? 'Storage loading…' : placing ? 'Saving order…' : 'Place order & print'}</button>
      {items.length>0 && <button className="btn alt" onClick={clear}>Clear order</button>}
    </aside>
    {items.length>0 &&
      <button className="cartbar" onClick={()=>setSheet(true)}>
        <span>{items.reduce((a,i)=>a+i.q,0)} items</span><span>View order · {rs(T.total)}</span>
      </button>}
  </>);
}
