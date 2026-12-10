// Personalized guest links: {baseURL}/{guestName}[?p={prefixKey}]
// The guest name lives in the path (URL-encoded). The prefix travels as a short
// query key so the invitation can show "Mr. Sanjaya" or "Sanjaya and Family".
// "Dear" is the default and adds no query, so its link is just {baseURL}/{guestName}.

export const PREFIX_OPTIONS = [
  { key: 'mr', label: 'Mr.' },
  { key: 'mrs', label: 'Mrs.' },
  { key: 'miss', label: 'Miss' },
  { key: 'mrmrs', label: 'Mr. & Mrs.' },
  { key: 'family', label: 'Family' },
  { key: 'dear', label: 'Dear' },
] as const;

export type PrefixKey = (typeof PREFIX_OPTIONS)[number]['key'];

const DEFAULT_PREFIX: PrefixKey = 'dear';

const isPrefixKey = (value: string | null): value is PrefixKey =>
  PREFIX_OPTIONS.some((option) => option.key === value);

const cleanName = (name: string) => name.trim().replace(/\s+/g, ' ');

/** "Mr. Sanjaya", "Sanjaya and Family", or just "Sanjaya" for Dear. Never includes "Dear". */
export const formatDisplayName = (prefix: PrefixKey, guestName: string) => {
  const name = cleanName(guestName);
  if (!name) return '';
  switch (prefix) {
    case 'mr':
      return `Mr. ${name}`;
    case 'mrs':
      return `Mrs. ${name}`;
    case 'miss':
      return `Miss ${name}`;
    case 'mrmrs':
      return `Mr. & Mrs. ${name}`;
    case 'family':
      return `${name} and Family`;
    case 'dear':
    default:
      return name;
  }
};

/** The greeting always supplies "Dear" itself, so the display name must not repeat it. */
export const guestGreeting = (displayName: string) => `Dear ${displayName}`;

export const buildGuestUrl = (baseUrl: string, prefix: PrefixKey, guestName: string) => {
  const base = baseUrl.replace(/\/+$/, '');
  const path = encodeURIComponent(cleanName(guestName));
  return prefix === DEFAULT_PREFIX ? `${base}/${path}` : `${base}/${path}?p=${prefix}`;
};

/** Reads the guest from the current URL; null on the plain invitation page. */
export const readGuestFromLocation = (location: Location): { name: string; displayName: string } | null => {
  const segment = location.pathname.replace(/^\/+|\/+$/g, '').split('/')[0] ?? '';
  if (!segment) return null;

  let name: string;
  try {
    name = cleanName(decodeURIComponent(segment));
  } catch {
    return null;
  }
  if (!name) return null;

  const param = new URLSearchParams(location.search).get('p');
  const prefix = isPrefixKey(param) ? param : DEFAULT_PREFIX;
  return { name, displayName: formatDisplayName(prefix, name) };
};
