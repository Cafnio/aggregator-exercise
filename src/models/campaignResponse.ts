import { Campaign } from './campaign.js';

export interface CampaignsResponse {
  data: Campaign[];
  partialFailure: boolean;
  failedProviders: string[];
}

export interface CampaignSummaryResponse {
  totals: CampaignSummaryDetail;
  breakdown: Record<string, CampaignSummaryDetail>;
  partialFailure: boolean;
  failedProviders: string[];
}

export interface CampaignSummaryDetail {
  totalSpendEur: number;
  totalClicks: number;
  totalImpressions: number;
  cpc: number;
  ctr: number;
}
