import { Campaign } from '../../models/campaign.js';
import { ProviderName } from '../../models/providerTypes.js';

export interface CampaignProvider {
  name: ProviderName;
  fetchCampaigns(url: string, token: string, pageSize?: number): Promise<Campaign[]>;
}
