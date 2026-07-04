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

      config[urlKey] = (req.query[urlKey] as string);
      config[tokenKey] = (req.query[tokenKey] as string)
    }

    return config as ProviderConfig;
  }

  public static hasAtLeastOneUrl(config: ProviderConfig): boolean {
    return Object.keys(config).some(
      (key) => key.endsWith('Url') && !!(config as any)[key]
    );
  }
}
