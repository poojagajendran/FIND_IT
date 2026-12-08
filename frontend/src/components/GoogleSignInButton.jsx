import { useEffect, useRef, useState } from 'react';
import API from '../api/axios';

const DEFAULT_GOOGLE_CLIENT_ID = '568148915092-2fum875qjute6t8fmca6bvvov89hn4vh.apps.googleusercontent.com';
const envClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || DEFAULT_GOOGLE_CLIENT_ID).trim();

export default function GoogleSignInButton({ onCredential }) {
  const buttonRef = useRef(null);
  const callbackRef = useRef(onCredential);
  const [clientId, setClientId] = useState(envClientId);
  const [configChecked, setConfigChecked] = useState(Boolean(envClientId));
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    callbackRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (envClientId) return undefined;
    let active = true;
    API.get('/auth/google-config')
      .then((res) => {
        const fetchedId = typeof res.data?.clientId === 'string' ? res.data.clientId.trim() : '';
        if (active && fetchedId) {
          setClientId(fetchedId);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setConfigChecked(true);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!clientId) return undefined;

    let active = true;
    const renderButton = () => {
      if (!active || !window.google?.accounts?.id || !buttonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response.credential) callbackRef.current(response.credential);
        },
      });
      buttonRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'rectangular',
        text: 'continue_with',
        width: Math.max(200, Math.min(buttonRef.current.clientWidth || 320, 400)),
      });
    };

    const script = document.querySelector('script[data-google-identity]');
    if (window.google?.accounts?.id) {
      renderButton();
    } else if (script) {
      script.addEventListener('load', renderButton, { once: true });
      script.addEventListener('error', () => setLoadError('Google sign-in could not be loaded.'), { once: true });
    } else {
      const identityScript = document.createElement('script');
      identityScript.src = 'https://accounts.google.com/gsi/client';
      identityScript.async = true;
      identityScript.defer = true;
      identityScript.dataset.googleIdentity = 'true';
      identityScript.addEventListener('load', renderButton, { once: true });
      identityScript.addEventListener('error', () => setLoadError('Google sign-in could not be loaded.'), { once: true });
      document.head.appendChild(identityScript);
    }

    return () => { active = false; };
  }, [clientId]);

  if (!clientId) {
    if (!configChecked) {
      return <p className="text-center text-xs text-slate-400">Checking Google sign-in...</p>;
    }
    return <p className="text-center text-xs text-slate-500">Google sign-in is unavailable until configured.</p>;
  }

  return (
    <div>
      <div ref={buttonRef} className="flex justify-center min-h-10 w-full" />
      {loadError && <p role="status" className="mt-2 text-center text-xs text-red-600">{loadError}</p>}
    </div>
  );
}
