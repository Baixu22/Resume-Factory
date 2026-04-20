declare module "next" {
  interface Metadata {
    title?: string;
    description?: string;
    metadataBase?: URL;
    icons?: {
      icon?: string;
      shortcut?: string;
      apple?: string;
    };
    robots?:
      | boolean
      | {
          index?: boolean;
          follow?: boolean;
          googleBot?: {
            index?: boolean;
            follow?: boolean;
            "max-video-preview"?: number;
            "max-image-preview"?: string;
            "max-snippet"?: number;
          };
        };
    openGraph?: Record<string, unknown>;
    alternates?: Record<string, unknown>;
    [key: string]: unknown;
  }

  namespace MetadataRoute {
    interface SitemapEntry {
      url: string;
      lastModified?: Date;
      changeFrequency?: string;
      priority?: number;
    }
    type Sitemap = SitemapEntry[];

    interface Manifest {
      name?: string;
      short_name?: string;
      description?: string;
      start_url?: string;
      display?: string;
      background_color?: string;
      theme_color?: string;
      icons?: Array<{
        src: string;
        sizes?: string;
        type?: string;
      }>;
    }
  }
}

declare module "next/server" {
  export class NextRequest {
    constructor(input: RequestInfo | URL, init?: RequestInit);
  }
  export class NextResponse {
    static json(body: unknown, init?: ResponseInit): NextResponse;
    static redirect(url: string | URL, status?: number): NextResponse;
    body: unknown;
    status: number;
  }
}
