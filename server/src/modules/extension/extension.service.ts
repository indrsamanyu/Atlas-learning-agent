import * as cheerio from 'cheerio';
import { ResourceType } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../utils/AppError';
import { resourceService } from '../resource/resource.service';

export interface OgMetadata {
  title: string;
  description: string;
  image: string;
  siteName: string;
  url: string;
}

/**
 * Fetch Open Graph and standard meta tags from a URL server-side.
 * Uses Node 18+ native fetch + cheerio for HTML parsing.
 */
const fetchOgMetadata = async (url: string): Promise<OgMetadata> => {
  let html: string;

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; AtlasBot/1.0; +https://atlas-learning.app)',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      throw new AppError(`Failed to fetch URL: HTTP ${response.status}`, 502);
    }

    html = await response.text();
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError('Could not reach the provided URL', 502);
  }

  const $ = cheerio.load(html);

  const title =
    $('meta[property="og:title"]').attr('content') ||
    $('meta[name="twitter:title"]').attr('content') ||
    $('title').text() ||
    '';

  const description =
    $('meta[property="og:description"]').attr('content') ||
    $('meta[name="description"]').attr('content') ||
    '';

  const image =
    $('meta[property="og:image"]').attr('content') ||
    $('meta[name="twitter:image"]').attr('content') ||
    '';

  const siteName = $('meta[property="og:site_name"]').attr('content') || '';

  return {
    title: title.trim(),
    description: description.trim(),
    image: image.trim(),
    siteName: siteName.trim(),
    url,
  };
};

export const extensionService = {
  /** Lightweight workspace list — only id + title (for extension dropdowns). */
  async getWorkspaces(userId: string) {
    return prisma.workspace.findMany({
      where: { userId, status: 'ACTIVE' },
      orderBy: { updatedAt: 'desc' },
      select: { id: true, title: true, color: true },
    });
  },

  /** Quick-save a resource from the browser extension. Optionally links to a workspace. */
  async quickSave(
    userId: string,
    data: {
      title: string;
      url: string;
      type: ResourceType;
      metadata?: Record<string, unknown>;
      workspaceId?: string;
    }
  ) {
    // Create the resource
    const resource = await resourceService.createResource(userId, {
      title: data.title,
      type: data.type,
      url: data.url,
      metadata: data.metadata,
    });

    // Optionally link to a workspace
    if (data.workspaceId) {
      const workspace = await prisma.workspace.findUnique({
        where: { id: data.workspaceId },
      });
      if (workspace && workspace.userId === userId) {
        await prisma.workspaceResource.upsert({
          where: {
            workspaceId_resourceId: {
              workspaceId: data.workspaceId,
              resourceId: resource.id,
            },
          },
          create: { workspaceId: data.workspaceId, resourceId: resource.id },
          update: {},
        });
      }
    }

    return resource;
  },

  /** Check whether a URL is already saved in the user's library. */
  async checkUrl(userId: string, url: string) {
    const resource = await prisma.resource.findFirst({
      where: { userId, url },
      select: {
        id: true,
        title: true,
        type: true,
        currentStatus: true,
        workspaces: {
          include: { workspace: { select: { id: true, title: true } } },
        },
      },
    });
    return { saved: !!resource, resource };
  },

  fetchOgMetadata,
};
