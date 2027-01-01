'use client';

import Image from 'next/image';
import { useState } from 'react';

export default function ProductGallery({ name, images }: { name: string; images: string[] }) {
  const [selected, setSelected] = useState(0);

  return (
    <div>
      <div className="relative aspect-[4/5] bg-foam">
        <Image
          src={images[selected]}
          alt={`${name}, foto ${selected + 1} de ${images.length}`}
          fill
          priority
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-3">
          {images.map((image, index) => (
            <button
              key={image}
              onClick={() => setSelected(index)}
              aria-label={`Ver foto ${index + 1}`}
              aria-current={index === selected}
              className={`relative aspect-square ${
                index === selected ? 'ring-2 ring-coral ring-offset-2' : ''
              }`}
            >
              <Image src={image} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
