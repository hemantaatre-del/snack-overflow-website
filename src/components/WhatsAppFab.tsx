import { WhatsAppIcon } from './Icons';
import { waLink } from '@/lib/whatsapp';

export default function WhatsAppFab({ number }: { number: string }) {
  return (
    <a href={waLink(number, 'Hi Snack Overflow!')} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"
      className="fixed bottom-4 right-4 z-30 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105">
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
