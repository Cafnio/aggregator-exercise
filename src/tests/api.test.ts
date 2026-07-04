import { Server } from 'http';
import assert from 'node:assert';
import { after, before, describe, test } from 'node:test';
import app from '../index.js';

describe('Aggregator API Integration Tests', () => {
  let server: Server;
  let baseUrl: string;

  before(() => {
    return new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const address = server.address();
        if (address && typeof address === 'object') {
          baseUrl = `http://127.0.0.1:${address.port}`;
        }
        resolve();
      });
    });
  });

  after(() => {
    return new Promise<void>((resolve) => {
      server.close(() => resolve());
    });
  });

  test('GET /api/campaigns - 400 Bad Request when query is empty', async () => {
    const res = await fetch(`${baseUrl}/api/campaigns`);
    assert.strictEqual(res.status, 400);

    const json = await res.json() as any;
    assert.strictEqual(json.error, 'Bad Request');
    assert.match(json.message, /At least one target API URL/);
  });

  test('GET /api/campaigns - successful fetch and combined data returns 200', async () => {
    const googleUrl = 'http://127.0.0.1:8080/google/campaigns';
    const googleToken = 'demo-token';
    const metaUrl = 'http://127.0.0.1:8080/meta/campaigns';
    const metaToken = 'demo-token';

    const url = `${baseUrl}/api/campaigns?googleUrl=${googleUrl}&googleToken=${googleToken}&metaUrl=${metaUrl}&metaToken=${metaToken}`;
    const res = await fetch(url);
    assert.strictEqual(res.status, 200);

    const json = await res.json() as any;
    assert.strictEqual(json.partialFailure, false);
    assert.strictEqual(json.failedProviders.length, 0);
    assert.ok(Array.isArray(json.data));
    assert.ok(json.data.length > 0);

    const googleItem = json.data.find((item: any) => item.source === 'google');
    if (googleItem) {
      assert.ok(googleItem.campaignId);
      assert.ok(googleItem.campaignName);
      assert.strictEqual(typeof googleItem.spendEur, 'number');
    }

    const metaItem = json.data.find((item: any) => item.source === 'meta');
    if (metaItem) {
      assert.ok(metaItem.campaignId);
      assert.ok(metaItem.campaignName);
      assert.strictEqual(typeof metaItem.spendEur, 'number');
      assert.strictEqual(typeof metaItem.clicks, 'number');
    }

    const metaWithClicks = json.data.find((item: any) => item.source === 'meta' && item.clicks > 0);
    assert.ok(metaWithClicks, 'Should find at least one Meta campaign with non-zero clicks');
  });

  test('GET /api/campaigns/summary - successful calculation returns 200', async () => {
    const googleUrl = 'http://127.0.0.1:8080/google/campaigns';
    const googleToken = 'demo-token';
    const metaUrl = 'http://127.0.0.1:8080/meta/campaigns';
    const metaToken = 'demo-token';

    const url = `${baseUrl}/api/campaigns/summary?googleUrl=${googleUrl}&googleToken=${googleToken}&metaUrl=${metaUrl}&metaToken=${metaToken}`;
    const res = await fetch(url);
    assert.strictEqual(res.status, 200);

    const json = await res.json() as any;
    assert.strictEqual(json.partialFailure, false);
    assert.ok(json.totals);
    assert.ok(json.breakdown);
    assert.strictEqual(typeof json.totals.totalSpendEur, 'number');
    assert.strictEqual(typeof json.totals.cpc, 'number');
    assert.strictEqual(typeof json.totals.ctr, 'number');
    assert.ok(json.breakdown.google);
    assert.ok(json.breakdown.meta);
    assert.ok(json.breakdown.meta.totalClicks > 0, 'Meta total clicks should be greater than 0');
    assert.ok(json.breakdown.meta.cpc > 0, 'Meta CPC should be greater than 0');
    assert.ok(json.breakdown.meta.ctr > 0, 'Meta CTR should be greater than 0');
  });

  test('GET /api/campaigns/summary - excludes provider in breakdown if token is missing', async () => {
    const googleUrl = 'http://127.0.0.1:8080/google/campaigns';
    const metaUrl = 'http://127.0.0.1:8080/meta/campaigns';
    const metaToken = 'demo-token';

    // googleToken is missing, only googleUrl is provided
    const url = `${baseUrl}/api/campaigns/summary?googleUrl=${googleUrl}&metaUrl=${metaUrl}&metaToken=${metaToken}`;
    const res = await fetch(url);
    assert.strictEqual(res.status, 200);

    const json = await res.json() as any;
    assert.ok(json.breakdown);
    assert.ok(json.breakdown.meta);
    assert.ok(!json.breakdown.google, 'Google should be excluded from the breakdown since token was missing');
  });
});
