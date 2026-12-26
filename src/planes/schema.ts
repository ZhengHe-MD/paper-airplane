import { z } from 'zod';
import { parse as parseYaml } from 'yaml';

export const FlightPurposeIdSchema = z.enum(['distance', 'glide', 'stunt', 'indoor']);
export type FlightPurposeId = z.infer<typeof FlightPurposeIdSchema>;

export const PlaneRatingsSchema = z.object({
  distance: z.number().int().min(1).max(5),
  time: z.number().int().min(1).max(5),
  stability: z.number().int().min(1).max(5),
  durability: z.number().int().min(1).max(5),
});

const stringOrStringArray = z.union([z.string(), z.array(z.string())]).transform((v) =>
  Array.isArray(v) ? v : [v],
);

export const PlaneFrontmatterSchema = z.object({
  name: z.string().min(1),
  en: z.string().min(1),
  jp: z.string().optional(),
  alias: z.string().optional(),
  purpose: FlightPurposeIdSchema,
  difficulty: z.number().int().min(1).max(5),
  ratings: PlaneRatingsSchema,
  one: z.string().min(1),
  lede: z.string().min(1),
  paper: z.string().optional(),
  designer: z.string().optional(),
  record: z.string().optional(),
  lab: z.string().optional(),
  needs: z.string().optional(),
  finish: z.string().optional(),
  pros: z.array(z.string().min(1)).min(1),
  cons: z.array(z.string().min(1)).min(1),
  throw: stringOrStringArray,
  trim: z.array(z.string().min(1)).optional(),
});

export type PlaneFrontmatter = z.infer<typeof PlaneFrontmatterSchema>;

export interface PlaneGuide extends PlaneFrontmatter {
  story: string[];
}

export function parsePlaneMarkdown(raw: string, planeId: string): PlaneGuide {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    throw new Error(`Plane "${planeId}" index.md is missing YAML frontmatter`);
  }
  const frontmatterRaw = parseYaml(match[1]!);
  const parsed = PlaneFrontmatterSchema.safeParse(frontmatterRaw);
  if (!parsed.success) {
    throw new Error(
      `Invalid frontmatter in plane "${planeId}": ${parsed.error.issues
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .join('; ')}`,
    );
  }
  const body = match[2]!.trim();
  const story = body
    ? body
        .split(/\r?\n\s*\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];
  return { ...parsed.data, story };
}
