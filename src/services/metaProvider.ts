import { Campaign } from '../models/campaign.js';
import { MetaApiResponse, MetaCampaignRaw } from '../models/providers/metaApi.js';
import { BaseProvider } from './baseProvider.js';

export class MetaProvider extends BaseProvider<MetaApiResponse, MetaCampaignRaw> {
  public readonly name = 'meta' as const;
  protected readonly paginationParamName = 'after';

  protected getItems(data: MetaApiResponse): MetaCampaignRaw[] | undefined {
    return data.data;
  }

  protected getNextCursor(data: MetaApiResponse): string | undefined {
    return data.paging?.next && data.paging?.cursors?.after
      ? data.paging.cursors.after
      : undefined;
  }

  protected normalize(raw: MetaCampaignRaw): Campaign {
    const spendEur = Number(raw.spend || 0);
    const clicks = parseInt(raw.clicks || '0', 10) || 0;
    const impressions = parseInt(raw.impressions || '0', 10);
    const conversions = null;

    return {
      source: 'meta',
      campaignId: raw.campaign_id,
      campaignName: raw.campaign_name,
      date: raw.date_start,
      spendEur,
      clicks,
      impressions,
      conversions,
    };
  }
}
