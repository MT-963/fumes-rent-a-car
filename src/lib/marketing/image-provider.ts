import "server-only";

/**
 * Integration point for an external image generation service.
 *
 * No service is connected. The studio says so and works entirely from the
 * company's own vehicle photos. To connect one, see docs/MARKETING-STUDIO.md:
 * implement ImageProvider in this folder and return it from getImageProvider().
 */
export type BackgroundRequest = { prompt: string; width: number; height: number };

export interface ImageProvider {
  readonly name: string;
  /** Returns an empty background scene. It must never generate or alter a vehicle or the logo. */
  generateBackground(request: BackgroundRequest): Promise<{ bytes: Uint8Array; contentType: "image/png" | "image/jpeg" | "image/webp" }>;
}

export function getImageProvider(): ImageProvider | null {
  return null;
}
