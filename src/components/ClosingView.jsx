import {useEffect, useMemo, useState} from 'react';
import {localDateKey,paidDateKey,rs,totals} from '../utils';

export default function ClosingView({orders,closures,onSave}){
  const today=localDateKey(new Date());
  const [date,setDate]=useState(today);
  const [opening,setOpening]=useState('0');
  const [counted,setCounted]=useState('0');
  const [message,setMessage]=useState('');
  const saved=closures.find(item=>item.date===date);
  useEffect(()=>{
    setOpening(String(saved?.openingCash??0));
    setCounted(String(saved?.countedCash??0));
    setMessage('');
  },[date,saved?.openingCash,saved?.countedCash]);
  const figures=useMemo(()=>orders.filter(order=>order.st==='Paid'&&paidDateKey(order)===date).reduce((acc,order)=>{
    const value=totals(order.items,order.disc,order.tax).total;
    if(order.paid==='Cash')acc.cash+=value;else acc.nonCash+=value;
    acc.orders+=1;acc.sales+=value;return acc;
  },{cash:0,nonCash:0,orders:0,sales:0}),[orders,date]);
  const expected=(Number(opening)||0)+figures.cash;
  const difference=(Number(counted)||0)-expected;
  const close=async()=>{
    const closure={date,openingCash:Number(opening)||0,cashSales:figures.cash,nonCashSales:figures.nonCash,totalSales:figures.sales,orderCount:figures.orders,expectedCash:expected,countedCash:Number(counted)||0,difference,closedAt:new Date().toISOString()};
    try{await onSave(closure);setMessage('Daily closing saved.');}
    catch(error){setMessage(error.message||'Could not save daily closing.');}
  };
  return <div className="page-stack">
    <section className="card-section">
      <div className="section-heading"><h2>Daily cash closing</h2><input type="date" value={date} max={today} onChange={e=>setDate(e.target.value)}/></div>
      <div className="form-grid">
        <label>Opening cash (Rs)<input type="number" min="0" value={opening} onChange={e=>setOpening(e.target.value)}/></label>
        <label>Counted cash (Rs)<input type="number" min="0" value={counted} onChange={e=>setCounted(e.target.value)}/></label>
      </div>
      <div className="report-lines closing-lines">
        <div className="report-line"><span>Cash sales</span><b>{rs(figures.cash)}</b></div>
        <div className="report-line"><span>Card / online sales</span><b>{rs(figures.nonCash)}</b></div>
        <div className="report-line"><span>Total paid sales ({figures.orders} orders)</span><b>{rs(figures.sales)}</b></div>
        <div className="report-line"><span>Expected cash (opening + cash sales)</span><b>{rs(expected)}</b></div>
        <div className="report-line closing-difference"><span>Cash difference</span><b>{difference>=0?'+':''}{rs(difference)}</b></div>
      </div>
      <button className="btn" onClick={close}>Save daily closing</button>
      {message&&<p className="inline-message">{message}</p>}
      {saved&&<p className="helper-text">Last saved: {new Date(saved.closedAt).toLocaleString('en-PK')}</p>}
    </section>
    <p className="helper-text">Only orders marked Paid on the selected local computer date are included. Cash difference = counted cash − expected cash.</p>
  </div>;
}
