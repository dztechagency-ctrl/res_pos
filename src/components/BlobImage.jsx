import {useEffect, useState} from 'react';

export default function BlobImage({blob,alt='',className=''}){
  const [url,setUrl]=useState('');
  useEffect(()=>{
    if(!blob){setUrl('');return;}
    const next=URL.createObjectURL(blob);
    setUrl(next);
    return ()=>URL.revokeObjectURL(next);
  },[blob]);
  return url?<img src={url} alt={alt} className={className}/>:null;
}
