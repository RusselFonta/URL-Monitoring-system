import { z } from "zod";

const updateMonitorSchema = z.object({
  name: z.string().trim().min(1, "Name cannot be empty").optional(),

  url: z.string("A URL is required")
    .url("The provided URL is not in the correct format")
    .refine(
      (url) => url.startsWith("https://") || url.startsWith("http://"),
      {
        message: "The URL must start with https:// or http://",
      }
    ).optional(),

  interval_seconds: z.number().int().min(10).max(3600).optional(),

  expected_status: z.number().int().min(100).max(599).optional(),
}).refine((data) => Object.keys(data).length > 0 , {
    message: "At least one field must be provided for the update",
}
);

export default updateMonitorSchema;
