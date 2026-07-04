import { NextFunction, Request, Response } from 'express';
import { AggregatorService } from '../services/aggregatorService.js';
import { GoogleProvider } from '../services/googleProvider.js';
import { MetaProvider } from '../services/metaProvider.js';
import { RequestConfigParser } from '../utils/configParser.js';

export class CampaignsController {
  private readonly aggregatorService: AggregatorService;

  constructor(googleProvider: GoogleProvider, metaProvider: MetaProvider) {
    this.aggregatorService = new AggregatorService([googleProvider, metaProvider]);
  }

  public getCampaigns = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const config = RequestConfigParser.parse(req);

      if (!RequestConfigParser.hasAtLeastOneUrl(config)) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'At least one target API URL (googleUrl or metaUrl) must be specified via query parameters or headers.'
        });
        return;
      }

      const response = await this.aggregatorService.getCampaigns(config);
      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  public getSummary = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const config = RequestConfigParser.parse(req);

      if (!RequestConfigParser.hasAtLeastOneUrl(config)) {
        res.status(400).json({
          error: 'Bad Request',
          message: 'At least one target API URL (googleUrl or metaUrl) must be specified via query parameters or headers.'
        });
        return;
      }

      const response = await this.aggregatorService.getSummary(config);
      res.json(response);
    } catch (error) {
      next(error);
    }
  };
}
