import { Campaign } from '../models/campaign.js';
import { GoogleApiResponse, GoogleCampaignRaw } from '../models/providers/googleApi.js';
import { BaseProvider } from './baseProvider.js';

export class GoogleProvider extends BaseProvider<GoogleApiResponse, GoogleCampaignRaw> {
  public readonly name = 'google' as const;
  protected readonly paginationParamName = 'pageToken';

  protected getItems(data: GoogleApiResponse): GoogleCampaignRaw[] | undefined {
    return data.results;
  }

  protected getNextCursor(data: GoogleApiResponse): string | undefined {
    return data.nextPageToken;
  }

  protected normalize(raw: GoogleCampaignRaw): Campaign {
    const spendEur = Number(raw.metrics.costMicros || 0) / 1_000_000;
    const clicks = parseInt(raw.metrics.clicks || '0', 10);
    const impressions = parseInt(raw.metrics.impressions || '0', 10);
    const conversions = raw.metrics.conversions !== undefined && raw.metrics.conversions !== null
      ? Number(raw.metrics.conversions)
      : null;

    return {
      source: 'google',
      campaignId: raw.campaign.id,
      campaignName: raw.campaign.name,
      date: raw.segments.date,
      spendEur,
      clicks,
      impressions,
      conversions,
    };
  }
}
