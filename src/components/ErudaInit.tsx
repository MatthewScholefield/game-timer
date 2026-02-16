'use client';

import { useEffect } from 'react';

export default function ErudaInit() {
  useEffect(() => {
    // Only initialize eruda in development
    if (process.env.NODE_ENV === 'development') {
      import('eruda').then((eruda) => eruda.default.init());
    }
  }, []);

  return null;
}
