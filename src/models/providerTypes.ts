export const PROVIDER_NAMES = ['google', 'meta'] as const;
export type ProviderName = typeof PROVIDER_NAMES[number];
