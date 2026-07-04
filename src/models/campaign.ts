import { ProviderName } from './providerTypes.js';

export interface Campaign {
  source: ProviderName;
  campaignId: string;
  campaignName: string;
  date: string;
  spendEur: number;
  clicks: number;
  impressions: number;
  conversions: number | null;
}
