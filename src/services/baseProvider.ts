import { Campaign } from '../models/campaign.js';
import { ProviderName } from '../models/providerTypes.js';
import { fetchWithRetry } from '../utils/fetchWithRetry.js';
import { CampaignProvider } from './interfaces/ICampaignProvider.js';

const DEFAULT_PAGE_SIZE = 10;

export abstract class BaseProvider<TRawResponse, TRawItem> implements CampaignProvider {
  public abstract readonly name: ProviderName;
  protected abstract readonly paginationParamName: string;

  public async fetchCampaigns(apiUrl: string, apiToken: string, pageSize: number = DEFAULT_PAGE_SIZE): Promise<Campaign[]> {
    console.log(`[${this.name}] Starting to fetch campaigns from URL: ${apiUrl}`);
    const campaigns: Campaign[] = [];
    let cursor = '';
    let hasNextPage = true;

    while (hasNextPage) {
      const url = new URL(apiUrl);
      url.searchParams.set('pageSize', pageSize.toString());
      if (cursor) {
        url.searchParams.set(this.paginationParamName, cursor);
      }

      console.log(`[${this.name}] Fetching page with ${this.paginationParamName}: "${cursor || 'initial'}"`);

      const response = await fetchWithRetry(url.toString(), {
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `${this.name} API request failed with status ${response.status}: ${errorText}`
        );
      }

      const data = (await response.json()) as TRawResponse;

      const items = this.getItems(data);
      if (items && Array.isArray(items)) {
        for (const item of items) {
          campaigns.push(this.normalize(item));
        }
        console.log(`[${this.name}] Normalized ${items.length} campaigns from current page.`);
      } else {
        console.log(`[${this.name}] No campaigns found in current page response.`);
      }

      const nextCursor = this.getNextCursor(data);
      if (nextCursor) {
        cursor = nextCursor;
      } else {
        hasNextPage = false;
      }
    }

    console.log(`[${this.name}] Finished fetching all pages. Total campaigns gathered: ${campaigns.length}`);
    return campaigns;
  }

  protected abstract getItems(data: TRawResponse): TRawItem[] | undefined;
  protected abstract getNextCursor(data: TRawResponse): string | undefined;
  protected abstract normalize(raw: TRawItem): Campaign;
}
