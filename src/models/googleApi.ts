export interface GoogleCampaignRaw {
  campaign: {
    id: string;
    name: string;
    status: string;
  };
  metrics: {
    costMicros: string;
    clicks: string;
    impressions: string;
    conversions?: number | null;
  };
  segments: {
    date: string;
  };
}

export interface GoogleApiResponse {
  results?: GoogleCampaignRaw[];
  nextPageToken?: string;
}
