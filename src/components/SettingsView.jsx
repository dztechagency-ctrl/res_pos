import {useEffect, useState} from 'react';
import {compressImage} from '../utils';
import BlobImage from './BlobImage';

export default function SettingsView({settings,onSave}){
  const [form,setForm]=useState(settings);
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  useEffect(()=>setForm(settings),[settings]);
  const update=(key,value)=>setForm(current=>({...current,[key]:value}));
  const submit=async event=>{
    event.preventDefault();
    if(!form.restaurantName.trim()){setMessage('Restaurant name is required.');return;}
    if(!/^\d{4,8}$/.test(form.adminPin)||!/^\d{4,8}$/.test(form.cashierPin)){setMessage('Use a 4 to 8 digit PIN for each role.');return;}
    setBusy(true);setMessage('');
    try{await onSave({...form,restaurantName:form.restaurantName.trim(),phone:form.phone.trim(),address:form.address.trim(),taxPercent:Math.min(100,Math.max(0,Number(form.taxPercent)||0))});setMessage('Settings saved on this computer.');}
    catch(error){setMessage(error.message||'Settings could not be saved.');}
    finally{setBusy(false);}
  };
  const photo=async event=>{
    const file=event.target.files?.[0];
    if(!file)return;
    try{update('logo',await compressImage(file));setMessage('Logo added and compressed.');}
    catch(error){setMessage(error.message);}
    event.target.value='';
  };
  return <section className="card-section">
    <h2>Restaurant and receipt settings</h2>
    <form className="form-grid" onSubmit={submit}>
      <label>Restaurant name<input value={form.restaurantName||''} onChange={e=>update('restaurantName',e.target.value)} maxLength="80" required/></label>
      <label>Phone<input value={form.phone||''} onChange={e=>update('phone',e.target.value)} maxLength="30"/></label>
      <label className="full-field">Address<input value={form.address||''} onChange={e=>update('address',e.target.value)} maxLength="140"/></label>
      <label>Default tax %<input type="number" min="0" max="100" value={form.taxPercent??0} onChange={e=>update('taxPercent',e.target.value)}/></label>
      <label>Receipt paper<select value={form.paperWidth||'80mm'} onChange={e=>update('paperWidth',e.target.value)}><option>80mm</option></select></label>
      <label className="full-field">Receipt thank-you line<input value={form.thankYou||''} onChange={e=>update('thankYou',e.target.value)} maxLength="100"/></label>
      <label>Restaurant logo<input type="file" accept="image/*" onChange={photo}/></label>
      {form.logo&&<div className="photo-edit"><BlobImage blob={form.logo} alt="Restaurant logo" className="logo-preview"/><button type="button" className="small-btn" onClick={()=>update('logo',null)}>Remove logo</button></div>}
      <div className="pin-note"><b>Demo PINs</b><span>Admin and Cashier PINs are stored locally in this browser. This is a single-computer demo login, not production-grade security.</span></div>
      <label>Admin PIN<input type="password" inputMode="numeric" minLength="4" maxLength="8" value={form.adminPin||''} onChange={e=>update('adminPin',e.target.value)} required/></label>
      <label>Cashier PIN<input type="password" inputMode="numeric" minLength="4" maxLength="8" value={form.cashierPin||''} onChange={e=>update('cashierPin',e.target.value)} required/></label>
      <div className="form-actions"><button className="btn" disabled={busy}>{busy?'Saving…':'Save settings'}</button></div>
    </form>
    {message&&<p className="inline-message">{message}</p>}
  </section>;
}
