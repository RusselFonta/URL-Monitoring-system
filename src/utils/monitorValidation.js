import { z } from "zod";

const createMonitorSchema = z.object({
  name: z.string().trim().min(1, "Name cannot be empty"),

  url: z.string("A URL is required")
    .url("The provided URL is not in the correct format")
    .refine(
      (url) => url.startsWith("https://") || url.startsWith("http://"),
      {
        message: "The URL must start with https:// or http://",
      }
    ),

  interval_seconds: z.number().int().min(10).max(3600).default(60),

  expected_status: z.number().int().min(100).max(599).default(200),
});

export default createMonitorSchema;
