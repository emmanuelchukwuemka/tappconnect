import { InstagramIcon, XIcon, FacebookIcon, LinkedInIcon, TikTokIcon, YouTubeIcon } from '@/components/brand-icons';

export function SocialLinksRow({
    instagramUrl,
    twitterUrl,
    facebookUrl,
    linkedinUrl,
    tiktokUrl,
    youtubeUrl,
    className = 'flex items-center gap-3',
    iconClassName = 'w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors',
}: {
    instagramUrl?: string | null;
    twitterUrl?: string | null;
    facebookUrl?: string | null;
    linkedinUrl?: string | null;
    tiktokUrl?: string | null;
    youtubeUrl?: string | null;
    className?: string;
    iconClassName?: string;
}) {
    const links = [
        { url: instagramUrl, Icon: InstagramIcon, label: 'Instagram' },
        { url: twitterUrl, Icon: XIcon, label: 'X (Twitter)' },
        { url: facebookUrl, Icon: FacebookIcon, label: 'Facebook' },
        { url: linkedinUrl, Icon: LinkedInIcon, label: 'LinkedIn' },
        { url: tiktokUrl, Icon: TikTokIcon, label: 'TikTok' },
        { url: youtubeUrl, Icon: YouTubeIcon, label: 'YouTube' },
    ].filter((l) => l.url);

    if (links.length === 0) return null;

    return (
        <div className={className}>
            {links.map(({ url, Icon, label }) => (
                <a key={label} href={url!} target="_blank" rel="noopener noreferrer" aria-label={label} className={iconClassName}>
                    <Icon className="w-4 h-4" />
                </a>
            ))}
        </div>
    );
}
