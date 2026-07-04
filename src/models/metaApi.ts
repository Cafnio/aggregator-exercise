export interface MetaCampaignRaw {
  campaign_id: string;
  campaign_name: string;
  spend: string;
  impressions: string;
  reach: string;
  date_start: string;
  date_stop: string;
  clicks?: string;
}

export interface MetaApiResponse {
  data?: MetaCampaignRaw[];
  paging?: {
    cursors?: {
      before?: string;
      after?: string;
    };
    next?: string;
  };
}
