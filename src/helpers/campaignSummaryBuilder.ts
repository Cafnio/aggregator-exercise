import { Campaign } from '../models/campaign.js';
import { CampaignSummaryDetail, CampaignSummaryResponse } from '../models/campaignResponse.js';
import { ProviderConfig } from '../models/providerConfig.js';
import { CampaignProvider } from '../services/interfaces/ICampaignProvider.js';

export class CampaignSummaryBuilder {
  private totalSpend = 0;
  private totalClicks = 0;
  private totalImpressions = 0;
  private readonly breakdownAccumulator: Record<string, { spend: number; clicks: number; impressions: number }> = {};

  constructor(
    campaigns: Campaign[],
    providers: CampaignProvider[],
    config: ProviderConfig
  ) {
    for (const provider of providers) {
      const name = provider.name;
      const url = config[`${name}Url`];
      const token = config[`${name}Token`];
      if (url && token) {
        this.breakdownAccumulator[name] = { spend: 0, clicks: 0, impressions: 0 };
      }
    }

    for (const campaign of campaigns) {
      const src = campaign.source;

      this.totalSpend += campaign.spendEur;
      this.totalClicks += campaign.clicks;
      this.totalImpressions += campaign.impressions;

      if (!this.breakdownAccumulator[src]) {
        this.breakdownAccumulator[src] = { spend: 0, clicks: 0, impressions: 0 };
      }
      this.breakdownAccumulator[src].spend += campaign.spendEur;
      this.breakdownAccumulator[src].clicks += campaign.clicks;
      this.breakdownAccumulator[src].impressions += campaign.impressions;
    }
  }

  public build(partialFailure: boolean, failedProviders: string[]): CampaignSummaryResponse {
    const breakdown: Record<string, CampaignSummaryDetail> = {};
    for (const [source, metrics] of Object.entries(this.breakdownAccumulator)) {
      breakdown[source] = this.calculateMetrics(metrics.spend, metrics.clicks, metrics.impressions);
    }

    const totals = this.calculateMetrics(this.totalSpend, this.totalClicks, this.totalImpressions);

    return {
      totals,
      breakdown,
      partialFailure,
      failedProviders,
    };
  }

  private calculateMetrics(spend: number, clicks: number, impressions: number): CampaignSummaryDetail {
    const cpc = clicks > 0 ? Number((spend / clicks).toFixed(4)) : 0;
    const ctr = impressions > 0 ? Number((clicks / impressions).toFixed(4)) : 0;
    return {
      totalSpendEur: Number(spend.toFixed(2)),
      totalClicks: clicks,
      totalImpressions: impressions,
      cpc,
      ctr,
    };
  }
}
