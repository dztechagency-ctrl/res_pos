import {useEffect, useMemo, useState} from 'react';
import {FLOW,pct} from './utils';
import {deleteMenuItem,initializeDatabase,saveDailyClosure,saveMenuItem,saveOrder,saveSettings,updateSavedOrder} from './db';
import MenuGrid from './components/MenuGrid';
import OrderPanel from './components/OrderPanel';
import OrdersView from './components/OrdersView';
import Receipt from './components/Receipt';
import MenuManagement from './components/MenuManagement';
import ReportsView from './components/ReportsView';
import ClosingView from './components/ClosingView';
import SettingsView from './components/SettingsView';
import BackupView from './components/BackupView';
import BlobImage from './components/BlobImage';

const NAV=[
  {id:'pos',label:'New order',roles:['Admin','Cashier']},
  {id:'orders',label:'Orders',roles:['Admin','Cashier']},
  {id:'menu',label:'Menu management',roles:['Admin']},
  {id:'reportsClosing',label:'Reports & closing',roles:['Admin','Cashier']},
  {id:'settings',label:'Settings',roles:['Admin']}
];

export default function App(){
  const [view,setView]=useState('pos');
  const [menu,setMenu]=useState([]);
  const [cart,setCart]=useState({});
  const [form,setForm]=useState({type:'Dine-in',table:1,disc:0,tax:13});
  const [orders,setOrders]=useState([]);
  const [closures,setClosures]=useState([]);
  const [settings,setSettings]=useState(null);
  const [billNo,setBillNo]=useState(null);
  const [sheet,setSheet]=useState(false);
  const [navOpen,setNavOpen]=useState(false);
  const [placing,setPlacing]=useState(false);
  const [autoPrintReceipt,setAutoPrintReceipt]=useState(false);
  const [storageReady,setStorageReady]=useState(false);
  const [storageError,setStorageError]=useState('');
  const [role,setRole]=useState('');
  const [loginRole,setLoginRole]=useState('Admin');
  const [loginPin,setLoginPin]=useState('');
  const [loginError,setLoginError]=useState('');

  const loadData=async()=>{
    const data=await initializeDatabase();
    setOrders(data.orders);setMenu(data.menu);setSettings(data.settings);setClosures(data.closures);
    setForm(current=>({...current,tax:data.settings.taxPercent??13}));
    setStorageReady(true);setStorageError('');
  };

  useEffect(()=>{
    let active=true;
    initializeDatabase().then(data=>{
      if(!active)return;
      setOrders(data.orders);setMenu(data.menu);setSettings(data.settings);setClosures(data.closures);
      setForm(current=>({...current,tax:data.settings.taxPercent??13}));
      setStorageReady(true);
    }).catch(error=>{
      if(!active)return;
      setStorageError(error.message||'Local storage could not be initialized.');
    });
    return ()=>{active=false;};
  },[]);

  const items=useMemo(()=>Object.entries(cart).map(([id,q])=>{
    const item=menu.find(entry=>entry.id===Number(id));
    return item?{id:item.id,n:item.n,p:item.p,q}:null;
  }).filter(Boolean),[cart,menu]);

  const add=id=>{
    const item=menu.find(entry=>entry.id===id);
    if(!item||item.available===false)return;
    setCart(current=>({...current,[id]:(current[id]||0)+1}));
  };
  const dec=id=>setCart(current=>{
    const next={...current,[id]:(current[id]||0)-1};
    if(next[id]<=0)delete next[id];
    return next;
  });

  const place=async()=>{
    if(!storageReady||!items.length||placing)return;
    setPlacing(true);
    const now=new Date();
    const time=now.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
    const no=orders.reduce((max,order)=>Math.max(max,order.no),0)+1;
    const order={no,type:form.type,table:form.table,items,disc:pct(form.disc),tax:pct(form.tax),st:'New',time,createdAt:now.toISOString()};
    try{
      await saveOrder(order);
      setOrders(current=>[...current,order]);setCart({});setForm(current=>({...current,disc:0}));
      setSheet(false);setStorageError('');setBillNo(no);setAutoPrintReceipt(true);
    }catch(error){setStorageError(error.message||'Order could not be saved. Please try again.');}
    finally{setPlacing(false);}
  };

  const changeOrder=async(no,changes)=>{
    const current=orders.find(order=>order.no===no);
    if(!current)return;
    const updated={...current,...changes};
    try{
      await updateSavedOrder(updated);
      setOrders(list=>list.map(order=>order.no===no?updated:order));setStorageError('');
    }catch(error){setStorageError(error.message||'Order update could not be saved. Please try again.');}
  };
  const next=no=>{
    const order=orders.find(item=>item.no===no);
    if(!order)return;
    const index=FLOW.indexOf(order.st);
    if(index>=0&&index<FLOW.length-1)changeOrder(no,{st:FLOW[index+1]});
  };
  const pay=(no,method)=>changeOrder(no,{st:'Paid',paid:method,paidAt:new Date().toISOString()});
  const open=orders.filter(order=>order.st!=='Paid').length;
  const bill=orders.find(order=>order.no===billNo);

  const retryStorage=async()=>{
    try{await loadData();}
    catch(error){setStorageError(error.message||'Local storage could not be initialized.');}
  };

  const login=event=>{
    event.preventDefault();
    if(!settings||!loginPin.trim())return;
    const expected=loginRole==='Admin'?settings.adminPin:settings.cashierPin;
    if(loginPin===String(expected)){
      setRole(loginRole);setLoginPin('');setLoginError('');setView('pos');
    }else setLoginError('Incorrect PIN. Please try again.');
  };
  const logout=()=>{setRole('');setLoginPin('');setLoginError('');setBillNo(null);setCart({});setView('pos');};

  const saveMenu=async item=>{
    await saveMenuItem(item);
    setMenu(current=>[...current.filter(entry=>entry.id!==item.id),item].sort((a,b)=>a.id-b.id));
  };
  const removeMenu=async id=>{
    await deleteMenuItem(id);
    setMenu(current=>current.filter(item=>item.id!==id));
    setCart(current=>{const next={...current};delete next[id];return next;});
  };
  const saveRestaurantSettings=async next=>{
    await saveSettings(next);setSettings(next);
    if(!items.length)setForm(current=>({...current,tax:next.taxPercent??0}));
  };
  const saveClosure=async closure=>{
    await saveDailyClosure(closure);
    setClosures(current=>[...current.filter(item=>item.date!==closure.date),closure].sort((a,b)=>a.date.localeCompare(b.date)));
  };

  if(!storageReady&&!storageError)return <main><p className="storage-message">Preparing local POS storage…</p></main>;
  if(storageError&&!settings)return <main><p className="storage-error" role="alert">Local storage issue: {storageError}</p><button className="btn" onClick={retryStorage}>Retry storage setup</button></main>;
  if(!role)return <main className="login-wrap">
    <section className="login-card">
      <h1>{settings?.restaurantName||'Restaurant POS'}</h1>
      <p>Sign in to continue</p>
      {settings?.logo&&<div className="login-logo"><BlobImage blob={settings.logo} alt="Restaurant logo"/></div>}
      <form onSubmit={login}>
        <label>Role<select value={loginRole} onChange={event=>setLoginRole(event.target.value)}><option>Admin</option><option>Cashier</option></select></label>
        <label>PIN<input type="password" inputMode="numeric" autoComplete="current-password" value={loginPin} onChange={event=>setLoginPin(event.target.value)} placeholder="Enter PIN" required/></label>
        {loginError&&<p className="storage-error" role="alert">{loginError}</p>}
        <button className="btn" disabled={!storageReady}>Sign in</button>
      </form>
      <p className="helper-text">{settings?.adminPin==='1234'&&settings?.cashierPin==='0000'?'First-time demo PINs: Admin 1234 · Cashier 0000. Change them in Settings after signing in as Admin.':'Enter the PIN assigned to your role. An Admin can update PINs in Settings.'}</p>
      {storageError&&<p className="storage-error">{storageError}</p>}
    </section>
  </main>;

  const visibleNav=NAV.filter(item=>item.roles.includes(role));
  const navigate=nextView=>{setView(nextView);setBillNo(null);setNavOpen(false);};
  return <>
    <header className="app-header">
      <div className="brand-head">
        <button className="nav-toggle" aria-label="Open navigation" aria-expanded={navOpen} onClick={()=>setNavOpen(true)}>☰</button>
        {settings?.logo&&<BlobImage blob={settings.logo} alt=""/>}<h1>{settings?.restaurantName||'Restaurant POS'}</h1>
      </div>
      <div className={'nav-backdrop'+(navOpen?' open':'')} onClick={()=>setNavOpen(false)}/>
      <nav className={'main-nav'+(navOpen?' open':'')} aria-label="Main navigation">
        <button className="nav-close" onClick={()=>setNavOpen(false)} aria-label="Close navigation">×</button>
        {visibleNav.map(item=><button key={item.id} className={'tab'+(view===item.id?' on':'')} onClick={()=>navigate(item.id)}>{item.id==='orders'?`${item.label} (${open})`:item.label}</button>)}
        <div className="mobile-session"><span>{role}</span><button className="small-btn" onClick={logout}>Logout</button></div>
      </nav>
      <div className="session desktop-session"><span>{role}</span><button className="small-btn" onClick={logout}>Logout</button></div>
    </header>
    <main>
      {storageError&&<p className="storage-error" role="alert">Local storage issue: {storageError}</p>}
      {view==='pos'&&<div className="pos">
        <MenuGrid menu={menu} cart={cart} add={add}/>
        <OrderPanel form={form} setForm={setForm} items={items} add={add} dec={dec}
          place={place} clear={()=>setCart({})} sheet={sheet} setSheet={setSheet} storageReady={storageReady} placing={placing}/>
      </div>}
      {view==='orders'&&<OrdersView orders={orders} next={next} openBill={setBillNo}/>}
      {view==='menu'&&role==='Admin'&&<MenuManagement menu={menu} onSave={saveMenu} onDelete={removeMenu}/>}
      {view==='reportsClosing'&&<div className="reports-closing-grid">
        {role==='Admin'&&<ReportsView orders={orders}/>}
        <ClosingView orders={orders} closures={closures} onSave={saveClosure}/>
      </div>}
      {view==='settings'&&role==='Admin'&&<div className="settings-stack"><SettingsView settings={settings} onSave={saveRestaurantSettings}/><BackupView onRestored={loadData}/></div>}
      <p className="note">Saved on this computer · Local IndexedDB storage · {role} session</p>
    </main>
    {bill&&<Receipt order={bill} onPay={pay} onClose={()=>{setBillNo(null);setAutoPrintReceipt(false);}} settings={settings} autoPrint={autoPrintReceipt} onAfterPrint={()=>{setBillNo(null);setAutoPrintReceipt(false);}}/>}
  </>;
}
