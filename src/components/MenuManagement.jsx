import {useEffect, useState} from 'react';
import {compressImage, rs} from '../utils';
import BlobImage from './BlobImage';

const blank={n:'',p:'',c:'Mains',available:true,image:null};

export default function MenuManagement({menu,onSave,onDelete}){
  const [form,setForm]=useState(blank);
  const [editing,setEditing]=useState(null);
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  useEffect(()=>{if(!editing)setForm(blank);},[editing]);
  const update=(key,value)=>setForm(current=>({...current,[key]:value}));
  const edit=item=>{
    setEditing(item.id);
    setForm({n:item.n,p:String(item.p),c:item.c||'Mains',available:item.available!==false,image:item.image||null});
    setMessage('');
    window.scrollTo({top:0,behavior:'smooth'});
  };
  const submit=async event=>{
    event.preventDefault();
    const name=form.n.trim(),price=Number(form.p),category=form.c.trim();
    if(!name||!category||!Number.isFinite(price)||price<=0){setMessage('Enter a valid item name, category and price.');return;}
    setBusy(true);setMessage('');
    const item={id:editing??Math.max(0,...menu.map(m=>m.id))+1,n:name,p:price,c:category,available:form.available,image:form.image||null};
    try{await onSave(item);setForm(blank);setEditing(null);setMessage('Menu item saved.');}
    catch(error){setMessage(error.message||'Could not save menu item.');}
    finally{setBusy(false);}
  };
  const photo=async event=>{
    const file=event.target.files?.[0];
    if(!file)return;
    try{update('image',await compressImage(file));setMessage('Photo added and compressed.');}
    catch(error){setMessage(error.message);}
    event.target.value='';
  };
  const remove=async item=>{
    if(!window.confirm(`Delete ${item.n} from the current menu? Old orders will remain unchanged.`))return;
    try{await onDelete(item.id);if(editing===item.id){setEditing(null);setForm(blank);}setMessage('Menu item deleted.');}
    catch(error){setMessage(error.message||'Could not delete item.');}
  };
  return <div className="page-stack">
    <section className="card-section">
      <h2>{editing?'Edit menu item':'Add menu item'}</h2>
      <form className="form-grid" onSubmit={submit}>
        <label>Item name<input value={form.n} onChange={e=>update('n',e.target.value)} maxLength="70" required/></label>
        <label>Price (Rs)<input type="number" min="1" step="1" value={form.p} onChange={e=>update('p',e.target.value)} required/></label>
        <label>Category<input value={form.c} onChange={e=>update('c',e.target.value)} list="menu-categories" maxLength="40" required/><datalist id="menu-categories">{[...new Set(menu.map(m=>m.c))].map(c=><option key={c} value={c}/>)}</datalist></label>
        <label className="check-label"><input type="checkbox" checked={form.available} onChange={e=>update('available',e.target.checked)}/> Available for ordering</label>
        <label>Food photo<input type="file" accept="image/*" onChange={photo}/></label>
        {form.image&&<div className="photo-edit"><BlobImage blob={form.image} alt="Menu preview" className="menu-photo"/><button type="button" className="small-btn" onClick={()=>update('image',null)}>Remove photo</button></div>}
        <div className="form-actions"><button className="btn" disabled={busy}>{busy?'Saving…':editing?'Save changes':'Add item'}</button>{editing&&<button type="button" className="btn alt" onClick={()=>{setEditing(null);setForm(blank);}}>Cancel edit</button>}</div>
      </form>
      {message&&<p className="inline-message">{message}</p>}
    </section>
    <section className="card-section">
      <h2>Current menu ({menu.length})</h2>
      <div className="manage-list">
        {menu.map(item=><div className="manage-row" key={item.id}>
          {item.image?<BlobImage blob={item.image} alt={item.n} className="manage-photo"/>:<div className="manage-photo photo-placeholder">No photo</div>}
          <div className="manage-info"><b>{item.n}</b><span>{item.c} · {rs(item.p)} · {item.available===false?'Unavailable':'Available'}</span></div>
          <button className="small-btn" onClick={()=>edit(item)}>Edit</button>
          <button className="small-btn danger" onClick={()=>remove(item)}>Delete</button>
        </div>)}
      </div>
    </section>
  </div>;
}
