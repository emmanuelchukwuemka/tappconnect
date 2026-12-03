import { WhatsAppIcon } from '@/components/brand-icons';
import { waLink } from '@/lib/whatsapp';

export function WhatsAppButton({ number, message = 'Hi, I have a question about TapConnect.' }: { number: string | null | undefined; message?: string }) {
    if (!number) return null;

    return (
        <a
            href={waLink(number, message)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with us on WhatsApp"
            className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-xl hover:scale-105 transition-transform"
        >
            <WhatsAppIcon className="w-7 h-7" />
        </a>
    );
}
