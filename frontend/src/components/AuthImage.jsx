import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function AuthImage({ src, alt = 'Proof', className = '' }) {
  const [imgUrl, setImgUrl] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let objectUrl = null;
    if (!src) return;
    const apiPath = src.startsWith('/api') ? src.replace('/api', '') : src;
    API.get(apiPath, { responseType: 'blob' })
      .then((res) => {
        objectUrl = URL.createObjectURL(res.data);
        setImgUrl(objectUrl);
      })
      .catch(() => setError(true));

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  if (error) {
    return (
      <div className={`flex items-center justify-center bg-slate-100 text-slate-400 text-xs ${className}`}>
        Restricted / Unavailable
      </div>
    );
  }
  if (!imgUrl) {
    return <div className={`animate-pulse bg-slate-200 ${className}`} />;
  }
  return <img src={imgUrl} alt={alt} className={className} />;
}
