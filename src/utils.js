export const FLOW=['New','Preparing','Served','Paid'];
export const rs=n=>'Rs '+Math.round(Number(n)||0).toLocaleString('en-PK');
export const pct=v=>Math.min(100,Math.max(0,+v||0));
export const where=o=>o.type==='Dine-in'?'Table '+o.table:o.type;
export const totals=(items=[],disc=0,tax=0)=>{
  const sub=items.reduce((a,i)=>a+(Number(i.p)||0)*(Number(i.q)||0),0);
  const d=sub*pct(disc)/100,t=(sub-d)*pct(tax)/100;
  return {sub,d,t,total:sub-d+t};
};
export const localDateKey=value=>{
  const date=value instanceof Date?value:new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
};
export const paidDateKey=order=>localDateKey(order.paidAt || order.createdAt);
export const compressImage=file=>new Promise((resolve,reject)=>{
  if(!file || !file.type.startsWith('image/')){reject(new Error('Please choose an image file.'));return;}
  const reader=new FileReader();
  reader.onerror=()=>reject(new Error('Image could not be read.'));
  reader.onload=()=>{
    const image=new Image();
    image.onerror=()=>reject(new Error('Image could not be opened.'));
    image.onload=()=>{
      const scale=Math.min(1,900/Math.max(image.width,image.height));
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(image.width*scale));
      canvas.height=Math.max(1,Math.round(image.height*scale));
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
      canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Image compression failed.')),'image/jpeg',0.78);
    };
    image.src=reader.result;
  };
  reader.readAsDataURL(file);
});
