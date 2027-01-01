'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/track';

export default function TrackEvent({ type, productId }: { type: 'visit' | 'view'; productId?: string }) {
  useEffect(() => trackEvent(type, productId), [type, productId]);
  return null;
}
