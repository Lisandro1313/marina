import Link from 'next/link';
import CartLink from './CartLink';

export default function Header({ bannerText }: { bannerText: string }) {
  const notices = bannerText
    .split('✦')
    .map((notice) => notice.trim())
    .filter(Boolean)
    .slice(0, 3);

  return (
    <header className="sticky top-0 z-40 bg-white">
      {notices.length > 0 && (
        <ul className="flex justify-center gap-8 bg-ink px-4 py-2 text-sm text-white">
          {notices.map((notice, index) => (
            <li key={notice} className={index > 0 ? 'hidden md:block' : undefined}>
              {notice}
            </li>
          ))}
        </ul>
      )}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="font-display leading-none">
          <span className="block text-3xl font-extrabold [font-stretch:75%]">MARINA</span>
          <span className="block text-xs text-ink-soft">Bikinis de autora</span>
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-4 font-semibold sm:gap-8">
          <Link href="/productos" className="py-2 hover:text-coral">
            Colección
          </Link>
          <Link href="/sobre-nosotros" className="py-2 hover:text-coral">
            La marca
          </Link>
          <CartLink />
        </nav>
      </div>
      <div className="stitch" />
    </header>
  );
}
