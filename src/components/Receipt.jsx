import {useEffect, useRef, useState} from 'react';
import {rs,totals,where} from '../utils';
import BlobImage from './BlobImage';

export default function Receipt({order:o,onPay,onClose,settings,autoPrint=false,onAfterPrint}){
  const [method,setMethod]=useState('Cash');
  const printStarted=useRef(false);
  useEffect(()=>{
    if(!autoPrint||printStarted.current)return;
    const afterPrint=()=>onAfterPrint?.();
    const timer=window.setTimeout(()=>{
      if(printStarted.current)return;
      printStarted.current=true;
      window.print();
    },250);
    window.addEventListener('afterprint',afterPrint);
    return ()=>{window.clearTimeout(timer);window.removeEventListener('afterprint',afterPrint);};
  },[autoPrint,onAfterPrint]);
  const T=totals(o.items,o.disc,o.tax);
  const printReceipt=()=>window.print();
  const date=new Date(o.createdAt || Date.now()).toLocaleDateString('en-PK',{day:'2-digit',month:'short',year:'numeric'});
  return (
    <div className="modal"><div className="rc" role="dialog" aria-label="Receipt">
      <div className="receipt-head">
        {settings?.logo&&<BlobImage blob={settings.logo} alt="Restaurant logo" className="receipt-logo"/>}
        <h2>{settings?.restaurantName||'Restaurant POS'}</h2>
        {settings?.address&&<div className="c">{settings.address}</div>}
        {settings?.phone&&<div className="c">{settings.phone}</div>}
        <div className="c">{settings?.thankYou||'Thank you for dining with us'}</div>
      </div>
      <hr/>
      <div className="receipt-meta">
        <div><b>Receipt:</b> #{o.no}</div>
        <div><b>Date:</b> {date} · {o.time}</div>
        <div><b>Order:</b> {where(o)}</div>
        <div><b>Type:</b> {o.type}</div>
      </div>
      <hr/>
      <div className="receipt-items">
        <div className="receipt-cols"><b>Item</b><b>Amount</b></div>
        {o.items.map(i=><div className="r" key={i.id}><span>{i.q} × {i.n}<small>{rs(i.p)} each</small></span><span>{rs(i.p*i.q)}</span></div>)}
      </div>
      <hr/>
      <div className="r"><span>Subtotal</span><span>{rs(T.sub)}</span></div>
      <div className="r"><span>Discount ({o.disc}%)</span><span>− {rs(T.d)}</span></div>
      <div className="r"><span>Tax ({o.tax}%)</span><span>{rs(T.t)}</span></div>
      <div className="r receipt-total"><span>Total</span><span>{rs(T.total)}</span></div>
      <hr/>
      {o.st==='Paid'
        ? <div className="c receipt-thanks">Paid by {o.paid}. Thank you!</div>
        : <div className="payment-controls">
            <label className="row">Payment method
              <select value={method} onChange={e=>setMethod(e.target.value)} style={{width:120}}>
                {['Cash','Card','Online'].map(p=><option key={p}>{p}</option>)}
              </select>
            </label>
            <button className="btn" onClick={()=>onPay(o.no,method)}>Confirm payment</button>
          </div>}
      <button className="btn print-btn" onClick={printReceipt}>Print receipt</button>
      <button className="btn alt close-btn" onClick={onClose}>Close</button>
    </div></div>
  );
}
