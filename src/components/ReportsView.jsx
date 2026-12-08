import {useMemo, useState} from 'react';
import {paidDateKey,rs,totals} from '../utils';

function within(order,range,today){
  const key=paidDateKey(order);
  if(range==='Today')return key===today;
  const date=new Date(`${key}T00:00:00`),now=new Date(`${today}T00:00:00`);
  if(range==='Last 7 days'){const start=new Date(now);start.setDate(start.getDate()-6);return date>=start&&date<=now;}
  return date.getFullYear()===now.getFullYear()&&date.getMonth()===now.getMonth();
}

export default function ReportsView({orders}){
  const [range,setRange]=useState('Today');
  const today=useMemo(()=>paidDateKey({createdAt:new Date().toISOString()}),[]);
  const paid=orders.filter(order=>order.st==='Paid'&&within(order,range,today));
  const summary=paid.reduce((acc,order)=>{
    const total=totals(order.items,order.disc,order.tax).total;
    acc.sales+=total;acc.count+=1;acc[order.paid||'Other']=(acc[order.paid||'Other']||0)+total;
    order.items.forEach(item=>{const name=item.n;acc.items[name]=(acc.items[name]||0)+item.q;});
    return acc;
  },{sales:0,count:0,Cash:0,Card:0,Online:0,items:{}});
  const best=Object.entries(summary.items).sort((a,b)=>b[1]-a[1]).slice(0,6);
  return <div className="page-stack">
    <section className="card-section">
      <div className="section-heading"><h2>Sales overview</h2><select value={range} onChange={e=>setRange(e.target.value)}><option>Today</option><option>Last 7 days</option><option>This month</option></select></div>
      <div className="stats-grid">
        <div className="stat"><span>Paid sales</span><b>{rs(summary.sales)}</b></div>
        <div className="stat"><span>Paid orders</span><b>{summary.count}</b></div>
        <div className="stat"><span>Average order</span><b>{rs(summary.count?summary.sales/summary.count:0)}</b></div>
      </div>
      <h3>Payment breakdown</h3>
      <div className="report-lines">{['Cash','Card','Online'].map(method=><div className="report-line" key={method}><span>{method}</span><b>{rs(summary[method]||0)}</b></div>)}</div>
    </section>
    <section className="card-section">
      <h2>Best sellers</h2>
      {best.length?<div className="report-lines">{best.map(([name,quantity])=><div className="report-line" key={name}><span>{name}</span><b>{quantity} sold</b></div>)}</div>:<p className="empty">No paid orders in this period yet.</p>}
    </section>
    <p className="helper-text">Reports are calculated from orders marked Paid. Unpaid orders are not counted as sales.</p>
  </div>;
}
