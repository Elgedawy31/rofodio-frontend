import { z } from "zod";
import { sc } from "@rofodio/types/productivity-constants";
import { count } from "console";
// enum: [
//     'residential',
//     'commercial',
//     'industrial',
//     'retail',
//     'warehouse',
//     'office',
//   ],

export const locationSchema = z.object({
  owner: z.string().min(1, "Contact is required"),
  name: z.string().min(1, "Name is required"),
  type: z.enum(
    [
      "residential",
      "commercial",
      "industrial",
      "retail",
      "warehouse",
      "office",
    ],
    {
      required_error: "Please select a type",
    }
  ),
  address: z.object({
    line1: z.string().min(1, "Address line 1 is required"),
    country: z.string().min(1, "Country is required"),
    line2: z.string().optional(),
    state: z.enum(Object.keys(sc) as [string, ...string[]], {
      required_error: "Please select a state",
    }),
    city: z
      .string()
      .min(1, "City is required")
      .refine(
        (val: string) => {
          const states = Object.keys(sc) as Array<keyof typeof sc>;
          return states.some((state) => sc[state]?.includes(val));
        },
        {
          message: "City must be valid for selected state",
        }
      ),
    zipCode: z.string().min(1, "Zip code is required"),
  }),
  accessInstructions: z.string().min(1, "Instructions is required"),
  workingHours: z.object({
    monday: z.object({
      open: z.string(),
      close: z.string(),
      closed: z.boolean().default(false),
    }),
    tuesday: z.object({
      open: z.string(),
      close: z.string(),
      closed: z.boolean().default(false),
    }),
    wednesday: z.object({
      open: z.string(),
      close: z.string(),
      closed: z.boolean().default(false),
    }),
    thursday: z.object({
      open: z.string(),
      close: z.string(),
      closed: z.boolean().default(false),
    }),
    friday: z.object({
      open: z.string(),
      close: z.string(),
      closed: z.boolean().default(false),
    }),
    saturday: z.object({
      open: z.string(),
      close: z.string(),
      closed: z.boolean().default(false),
    }),
    sunday: z.object({
      open: z.string(),
      close: z.string(),
      closed: z.boolean().default(false),
    }),
  }),
  parkingAvailability: z.boolean().default(false),
});

export type LocationFormData = z.infer<typeof locationSchema>;
