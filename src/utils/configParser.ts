import { Request } from 'express';
import { ProviderConfig } from '../models/providerConfig.js';
import { PROVIDER_NAMES } from '../models/providerTypes.js';

export class RequestConfigParser {
  private static readonly PROVIDERS = PROVIDER_NAMES;

  public static parse(req: Request): ProviderConfig {
    const config: any = {};

    for (const provider of this.PROVIDERS) {
      const urlKey = `${provider}Url`;
      const tokenKey = `${provider}Token`;

      config[provider] = {
        url: (req.query[urlKey] as string),
        token: (req.query[tokenKey] as string)
      }
    }

    return config as ProviderConfig;
  }

  public static hasAtLeastOneUrl(config: ProviderConfig): boolean {
    return Object.values(config).some(
      (providerConfig) => !!providerConfig.url
    );
  }
}
