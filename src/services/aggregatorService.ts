import { CampaignSummaryBuilder } from '../helpers/campaignSummaryBuilder.js';
import { Campaign } from '../models/campaign.js';
import { CampaignsResponse, CampaignSummaryResponse } from '../models/campaignResponse.js';
import { ProviderConfig } from '../models/providerConfig.js';
import { CampaignProvider } from './interfaces/ICampaignProvider.js';

interface ProviderTask {
  provider: CampaignProvider;
  promise: Promise<Campaign[]>;
}

export class AggregatorService {
  private readonly providers: CampaignProvider[];

  constructor(providers: CampaignProvider[]) {
    this.providers = providers;
  }

  public async getCampaigns(config: ProviderConfig): Promise<CampaignsResponse> {
    console.log(`[AggregatorService] Starting aggregation fetch...`);
    const tasks: ProviderTask[] = [];

    for (const provider of this.providers) {
      const name = provider.name;
      const url = config[`${name}Url` as keyof ProviderConfig];
      const token = config[`${name}Token` as keyof ProviderConfig];

      if (url && token) {
        tasks.push({
          provider,
          promise: provider.fetchCampaigns(url, token)
        });
      }
    }

    if (tasks.length === 0) {
      console.log(`[AggregatorService] No active provider configurations found in the request parameters.`);
      return { data: [], partialFailure: false, failedProviders: [] };
    }

    const results = await Promise.allSettled(tasks.map((t) => t.promise));

    const data: Campaign[] = [];
    const failedProviders: string[] = [];
    let partialFailure = false;

    results.forEach((result, idx) => {
      const task = tasks[idx];
      if (result.status === 'fulfilled') {
        data.push(...result.value);
      } else {
        console.error(
          `[AggregatorService] Provider ${task.provider.name} failed to fetch data:`,
          result.reason
        );
        partialFailure = true;
        failedProviders.push(task.provider.name);
      }
    });

    console.log(`[AggregatorService] Aggregation complete. Total campaigns: ${data.length}, Partial failure: ${partialFailure}, Failed providers: [${failedProviders.join(', ')}]`);

    return {
      data,
      partialFailure,
      failedProviders,
    };
  }

  public async getSummary(config: ProviderConfig): Promise<CampaignSummaryResponse> {
    const { data, partialFailure, failedProviders } = await this.getCampaigns(config);
    const builder = new CampaignSummaryBuilder(data, this.providers, config);
    return builder.build(partialFailure, failedProviders);
  }
}
