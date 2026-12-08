import {useState} from 'react';
import {rs} from '../utils';
import BlobImage from './BlobImage';

export default function MenuGrid({menu,cart,add}){
  const [cat,setCat]=useState('All');
  const available=menu.filter(item=>item.available!==false&&!/bread|dessert/i.test(item.c||''));
  const cats=['All',...new Set(available.map(item=>item.c).filter(Boolean))];
  return (
    <section>
      <div className="chips">
        {cats.map(c=><button key={c} className={'chip'+(cat===c?' on':'')} onClick={()=>setCat(c)}>{c}</button>)}
      </div>
      <div className="grid">
        {available.filter(m=>cat==='All'||m.c===cat).map(m=>(
          <button key={m.id} className="item" onClick={()=>add(m.id)}>
            {m.image?<BlobImage blob={m.image} alt={m.n} className="menu-photo"/>:<div className="menu-photo photo-placeholder">No photo</div>}
            <b>{m.n}</b><span>{rs(m.p)}</span>
            {cart[m.id]&&<em className="q">{cart[m.id]} added</em>}
          </button>
        ))}
        {!available.length&&<div className="empty">No available menu items. Ask an admin to update the menu.</div>}
      </div>
    </section>
  );
}
