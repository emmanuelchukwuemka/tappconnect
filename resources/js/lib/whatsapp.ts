// wa.me requires full international format. Users naturally type local
// Nigerian format (leading 0, e.g. 08102510452) — normalize that to 234
// rather than silently producing a dead link, since that's the common case.
function toInternational(digits: string): string {
    if (digits.startsWith('0')) return '234' + digits.slice(1);
    return digits;
}

export function waLink(phone: string, message: string): string {
    const digits = toInternational(phone.replace(/\D/g, ''));
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
