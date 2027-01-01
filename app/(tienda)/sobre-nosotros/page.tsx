import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

export const metadata: Metadata = { title: 'La marca' };

const STEPS = [
  {
    title: 'Diseño',
    text: 'Buscamos formas, colores y texturas que funcionen juntos.',
    image: '/marina/WhatsApp Image 2025-12-13 at 12.00.50 AM (17).jpeg',
  },
  {
    title: 'Confección',
    text: 'Se corta y se cose la prenda, cuidando cada terminación.',
    image: '/marina/WhatsApp Image 2025-12-13 at 12.00.50 AM (15).jpeg',
  },
  {
    title: 'Bordado',
    text: 'Cada piedra, caracol o canutillo se cose a mano.',
    image: '/marina/WhatsApp Image 2025-12-13 at 12.00.50 AM (2).jpeg',
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-2 md:items-center md:gap-14 md:py-16">
        <div>
          <h1 className="text-5xl md:text-7xl">Bikinis que no se repiten</h1>
          <p className="mt-6 max-w-prose text-lg text-ink-soft">
            Marina Bikinis nace de las ganas de hacer piezas únicas. Cada una se diseña y se
            confecciona a mano, buscando que sea linda, cómoda y que dure.
          </p>
          <p className="mt-4 max-w-prose text-lg text-ink-soft">
            Trabajamos de a pocas prendas. Si querés algo especial, también hacemos diseños a
            pedido.
          </p>
        </div>
        <Image
          src="/marina/WhatsApp Image 2025-12-13 at 12.00.50 AM (3).jpeg"
          alt="Bikini celeste con dos abanicos bordados en rojo y dorado"
          width={960}
          height={1280}
          priority
          sizes="(min-width: 768px) 50vw, 100vw"
          className="aspect-[4/5] w-full object-cover"
        />
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <h2 className="text-4xl md:text-5xl">Cómo trabajamos</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.title}>
              <Image
                src={step.image}
                alt=""
                width={960}
                height={1280}
                sizes="(min-width: 768px) 33vw, 100vw"
                className="aspect-square w-full object-cover"
              />
              <h3 className="mt-4 text-2xl">{step.title}</h3>
              <p className="mt-2 text-ink-soft">{step.text}</p>
            </li>
          ))}
        </ol>
        <Link href="/productos" className="button mt-12">
          Ver la colección
        </Link>
      </section>
    </>
  );
}
