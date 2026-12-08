import {useState} from 'react';
import {readAllData,replaceAllData} from '../db';

const encodeBlob=blob=>new Promise((resolve,reject)=>{
  if(!blob){resolve(null);return;}
  const reader=new FileReader();
  reader.onload=()=>resolve({__blob:true,type:blob.type,data:reader.result});
  reader.onerror=()=>reject(new Error('An image could not be added to the backup.'));
  reader.readAsDataURL(blob);
});
const decodeBlob=value=>{
  if(!value||!value.__blob||typeof value.data!=='string')return null;
  const [header,content]=value.data.split(',');
  const type=value.type||header?.match(/data:(.*?);/)?.[1]||'image/jpeg';
  const binary=atob(content||'');
  const bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  return new Blob([bytes],{type});
};

export default function BackupView({onRestored}){
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const backup=async()=>{
    setBusy(true);setMessage('');
    try{
      const data=await readAllData();
      const menu=await Promise.all(data.menu.map(async item=>({...item,image:await encodeBlob(item.image)})));
      const settings={...data.settings,logo:await encodeBlob(data.settings.logo)};
      const payload={app:'Restaurant POS',backupVersion:1,createdAt:new Date().toISOString(),data:{...data,menu,settings}};
      const file=new Blob([JSON.stringify(payload)],{type:'application/json'});
      const url=URL.createObjectURL(file);
      const link=document.createElement('a');
      link.href=url;link.download=`restaurant-pos-backup-${new Date().toISOString().slice(0,10)}.json`;
      document.body.appendChild(link);link.click();link.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
      setMessage('Backup downloaded. Keep this file in a safe place.');
    }catch(error){setMessage(error.message||'Backup could not be created.');}
    finally{setBusy(false);}
  };
  const restore=async event=>{
    const file=event.target.files?.[0];
    if(!file)return;
    setBusy(true);setMessage('');
    try{
      const payload=JSON.parse(await file.text());
      if(payload.app!=='Restaurant POS'||payload.backupVersion!==1||!payload.data||!Array.isArray(payload.data.orders)||!Array.isArray(payload.data.menu))throw new Error('This file is not a supported Restaurant POS backup.');
      if(!window.confirm('Restore this backup? It will replace the current orders, menu, settings and closing records on this computer.'))return;
      const menu=payload.data.menu.map(item=>({...item,image:decodeBlob(item.image)}));
      const settings={...payload.data.settings,logo:decodeBlob(payload.data.settings?.logo)};
      await replaceAllData({...payload.data,menu,settings,closures:Array.isArray(payload.data.closures)?payload.data.closures:[]});
      setMessage('Backup restored successfully.');
      await onRestored();
    }catch(error){setMessage(error.message||'Backup could not be restored.');}
    finally{setBusy(false);event.target.value='';}
  };
  return <div className="page-stack">
    <section className="card-section">
      <h2>Backup and restore</h2>
      <p>Download a copy of your orders, menu, food photos, restaurant settings (including local role PINs) and daily closing records. Keep backup files private.</p>
      <button className="btn" onClick={backup} disabled={busy}>{busy?'Working…':'Download full backup'}</button>
      <div className="restore-block"><label>Restore from backup file<input type="file" accept="application/json,.json" onChange={restore} disabled={busy}/></label></div>
      {message&&<p className="inline-message">{message}</p>}
    </section>
    <section className="card-section warning-section"><h3>Important data note</h3><p>Records are saved in this browser on this computer. Clearing browser data, changing browser profiles or using another computer does not move the records. Take regular backups. Restore replaces the current local data.</p></section>
  </div>;
}
