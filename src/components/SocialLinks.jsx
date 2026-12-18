import { Facebook, Instagram, MapPin } from 'lucide-react';

// Shfaq vetëm lidhjet që janë plotësuar (Facebook, Instagram, Google Maps).
export default function SocialLinks({ pro, className = '' }) {
  const items = [
    { href: pro.facebook_url, label: 'Facebook', Icon: Facebook, cls: 'bg-[#1877f2]' },
    { href: pro.instagram_url, label: 'Instagram', Icon: Instagram, cls: 'bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af]' },
    { href: pro.google_maps_url, label: 'Google Maps', Icon: MapPin, cls: 'bg-[#ea4335]' },
  ].filter((i) => i.href);
  if (!items.length) return null;
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {items.map(({ href, label, Icon, cls }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer nofollow" className={`${cls} text-white text-sm font-semibold px-3.5 py-2 rounded-2xl flex items-center gap-1.5 hover:opacity-90 transition-opacity`}>
          <Icon className="w-4 h-4" /> {label}
        </a>
      ))}
    </div>
  );
}
