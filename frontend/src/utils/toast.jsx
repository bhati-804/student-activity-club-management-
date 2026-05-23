import { useEffect, useState } from 'react';

let pushToast = () => {};

const emit = (type, message) => {
  pushToast({
    id: `${Date.now()}-${Math.random()}`,
    type,
    message,
  });
};

const toast = {
  success: (message) => emit('success', message),
  error: (message) => emit('error', message),
};

export function Toaster({ position = 'top-right', toastOptions = {} }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    pushToast = (item) => {
      setItems((current) => [...current, item]);
      window.setTimeout(() => {
        setItems((current) => current.filter((toastItem) => toastItem.id !== item.id));
      }, toastOptions.duration || 3000);
    };

    return () => {
      pushToast = () => {};
    };
  }, [toastOptions.duration]);

  const isRight = position.includes('right');
  const isTop = position.includes('top');

  return (
    <div
      style={{
        position: 'fixed',
        zIndex: 1000,
        top: isTop ? 16 : 'auto',
        bottom: isTop ? 'auto' : 16,
        right: isRight ? 16 : 'auto',
        left: isRight ? 'auto' : 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        maxWidth: 'min(360px, calc(100vw - 32px))',
      }}
    >
      {items.map((item) => (
        <div
          key={item.id}
          style={{
            ...(toastOptions.style || {}),
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '12px 14px',
            boxShadow: '0 18px 40px rgba(0,0,0,0.22)',
          }}
        >
          <span>{item.type === 'success' ? '✓' : '!'}</span>
          <span>{item.message}</span>
        </div>
      ))}
    </div>
  );
}

export default toast;
