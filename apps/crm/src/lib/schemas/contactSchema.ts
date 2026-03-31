import { z } from "zod";

export const contactSchema = z
  .object({
    name: z.object({
      title: z.string().optional().nullable(),
      // title: z.enum(["Mr", "Mrs", "Ms", "Dr", "Eng", "Prof"]),
      first: z.string().min(1, "First name is required"),
      second: z.string().optional().nullable(),
      last: z.string().min(1, "Last name is required"),
    }),
    address: z.object({
      line1: z.string().optional().nullable(),
      line2: z.string().optional().nullable(),
      zipCode: z.string().optional().nullable(),
      city: z.string().optional().nullable(),
      state: z.string().optional().nullable(),
      country: z.string().optional().nullable(),
    }),
    contacts: z.object({
      email: z
        .string()
        .regex(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, "Email must be a valid email address"),
      phone: z.string().optional().nullable(),
      //   .regex(
      //     /^(\+1)?\d{10}$/,
      //     "Phone number must be a valid 10-digit number with optional +1 country code"
      //   ).optional().nullable()
      //   .transform(val => val === "" ? undefined : val),
      // mobile: z.string().min(1, "Mobile number is required"),
      work: z.string().optional().nullable(),
    }),
    type: z.enum(["LEAD", "PROSPECT", "CLIENT"]),
    tags: z.array(z.string()).optional().nullable(),
    status: z.string().optional().nullable(),
    milestone: z.string().optional().nullable(),
    industry: z.string().optional().nullable(),
    position: z.string().optional().nullable(),
    company: z.string().optional().nullable(),
    image: z.unknown().optional().nullable(),
  })
  .refine(
    (data) => {
      if (data.contacts.phone) {
        return /^(\+1)?\d{10}$/.test(data.contacts.phone);
      }
      return true;
    },
    {
      message: "Phone number must be a valid 10-digit number with optional +1 country code",
      path: ["contacts.phone"], // path of error
    }
  );

export type contactInputs = z.infer<typeof contactSchema>;
