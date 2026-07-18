import { z } from "zod";

/**
 * Validated at the API boundary before anything touches the AI provider or
 * the database. Keeping this in one file makes it easy to see, at a glance,
 * exactly what untrusted input the app accepts.
 */

export const assistantRequestSchema = z.object({
  message: z.string().trim().min(1, "Message can't be empty").max(2000, "Message is too long"),
  tripContext: z
    .object({
      destination: z.enum(["disneyland", "walt-disney-world"]).optional(),
      numAdults: z.number().int().min(0).max(20).optional(),
      numChildren: z.number().int().min(0).max(20).optional(),
      numNights: z.number().int().min(0).max(60).optional(),
      numParkDays: z.number().int().min(0).max(60).optional(),
      targetBudget: z.number().min(0).max(1_000_000).optional(),
    })
    .passthrough() // trip context has many optional fields; passthrough avoids re-listing every one
    .optional(),
});

export type AssistantRequest = z.infer<typeof assistantRequestSchema>;
