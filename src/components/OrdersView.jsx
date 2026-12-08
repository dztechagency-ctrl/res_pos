import {rs,totals,where} from '../utils';
const ACTION={New:'Mark preparing',Preparing:'Mark served'};

export default function OrdersView({orders,next,openBill}){
  if(!orders.length) return <div className="empty">No orders yet. Place one from New order.</div>;
  return (
    <div className="orders">
      {[...orders].reverse().map(o=>{
        const T=totals(o.items,o.disc,o.tax);
        return (
          <div className="ord" key={o.no}>
            <h3>Order #{o.no}<span className={'badge '+o.st}>{o.st}</span></h3>
            <p>{where(o)} · {o.time}</p>
            <p>{o.items.map(x=>x.q+'× '+x.n).join(', ')}</p>
            <p><b style={{color:'var(--ink)'}}>{rs(T.total)}</b>{o.paid&&' paid by '+o.paid}</p>
            {ACTION[o.st]
              ? <button className="btn" onClick={()=>next(o.no)}>{ACTION[o.st]}</button>
              : <button className={'btn'+(o.st==='Paid'?' alt':'')} onClick={()=>openBill(o.no)}>
                  {o.st==='Paid'?'View receipt':'Bill and take payment'}
                </button>}
          </div>
        );
      })}
    </div>
  );
}
