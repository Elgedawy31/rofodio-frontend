import * as yup from "yup";

// Yup validation schemas
export const businessInformationSchema = yup.object({
  attributes: yup
    .object({
      business_type: yup
        .string()
        .oneOf([
          "Co-operative",
          "Corporation",
          "Limited Liability Corporation",
          "Non-profit Corporation",
          "Partnership",
        ])
        .required("Business type is required")
        .default("Limited Liability Corporation"),
      business_identity: yup
        .string()
        .oneOf(["direct_customer", "isv_reseller_or_partner", "unknown"])
        .default("direct_customer"),
      business_industry: yup
        .string()
        .oneOf([
          "AGRICULTURE",
          "AUTOMOTIVE",
          "BANKING",
          "CONSTRUCTION",
          "CONSUMER",
          "EDUCATION",
          "ELECTRONICS",
          "ENGINEERING",
          "ENERGY",
          "FAST_MOVING_CONSUMER_GOODS",
          "FINANCIAL",
          "FINTECH",
          "FOOD_AND_BEVERAGE",
          "GOVERNMENT",
          "HEALTHCARE",
          "HOSPITALITY",
          "INSURANCE",
          "JEWELRY",
          "LEGAL",
          "MANUFACTURING",
          "MEDIA",
          "NOT_FOR_PROFIT",
          "OIL_AND_GAS",
          "ONLINE",
          "PROFESSIONAL_SERVICES",
          "RAW_MATERIALS",
          "REAL_ESTATE",
          "RELIGION",
          "RETAIL",
          "TECHNOLOGY",
          "TELECOMMUNICATIONS",
          "TRANSPORTATION",
          "TRAVEL",
        ])
        .required("Business industry is required"),
      business_name: yup
        .string()
        .trim()
        .max(255, "Business name must be less than 255 characters"),
      business_regions_of_operation: yup
        .string()
        .oneOf(["AFRICA", "ASIA", "EUROPE", "LATIN_AMERICA", "USA_AND_CANADA"])
        .required("Regions of operation are required")
        .default("USA_AND_CANADA"),
      business_registration_identifier: yup
        .string()
        .oneOf([
          "EIN",
          "DUNS",
          "CBN",
          "CN",
          "ACN",
          "CIN",
          "VAT",
          "VATRN",
          "RN",
          "Other",
        ]),
      business_registration_number: yup.string().trim(),
      // social_media_profile_urls: yup
      //   .array()
      //   .of(yup.string().url("Must be a valid URL").trim())
      //   .optional(),
      social_media_profile_urls: yup
        .string()
        .url("Must be a valid URL")
        .trim()
        .optional(),
      website_url: yup.string().url("Must be a valid URL").trim(),
    })
    .required(),
  friendlyName: yup
    .string()
    .trim()
    .max(255, "Friendly name must be less than 255 characters"),
});

export const authorizedRepSchema = yup.object({
  attributes: yup
    .object({
      first_name: yup
        .string()
        .required("First name is required")
        .trim()
        .max(50, "First name must be less than 50 characters"),
      last_name: yup
        .string()
        .required("Last name is required")
        .trim()
        .max(50, "Last name must be less than 50 characters"),
      business_title: yup
        .string()
        .required("Business title is required")
        .trim()
        .max(100, "Business title must be less than 100 characters"),
      job_position: yup
        .string()
        .oneOf([
          "Director",
          "GM",
          "VP",
          "CEO",
          "CFO",
          "General Counsel",
          "Other",
        ])
        .required("Job position is required"),
      phone_number: yup.string().required("Phone number is required").trim(),
      email: yup
        .string()
        .required("Email is required")
        .email("Must be a valid email")
        .trim()
        .lowercase(),
    })
    .required(),
  friendlyName: yup
    .string()
    .trim()
    .max(255, "Friendly name must be less than 255 characters"),
});

export const addressSchema = yup.object({
  customerName: yup
    .string()
    .required("Customer name is required")
    .trim()
    .max(255, "Customer name must be less than 255 characters"),
  street: yup
    .string()
    .required("Street is required")
    .trim()
    .max(255, "Street must be less than 255 characters"),
  streetSecondary: yup
    .string()
    .trim()
    .max(255, "Street secondary must be less than 255 characters"),
  city: yup
    .string()
    .required("City is required")
    .trim()
    .max(100, "City must be less than 100 characters"),
  region: yup
    .string()
    .required("Region is required")
    .trim()
    .max(2, "Region must be 2 characters"),
  postalCode: yup
    .string()
    .required("Postal code is required")
    .trim()
    .max(20, "Postal code must be less than 20 characters"),
  isoCountry: yup
    .string()
    .required("Country is required")
    .trim()
    .max(2, "Country must be 2 characters")
    .default("US"),
});

export const usMessagingProfileInformationSchema = yup.object({
  company_type: yup
    .string()
    .oneOf(["government", "non-profit", "private", "public"])
    .required(),
  stock_exchange: yup
    .string()
    .oneOf([
      "AMEX",
      "AMX",
      "ASX",
      "B3",
      "BME",
      "BSE",
      "FRA",
      "ICEX",
      "JPX",
      "JSE",
      "KRX",
      "LON",
      "NASDAQ",
      "NONE",
      "NYSE",
      "NSE",
      "OMX",
      "OTHER",
      "SEHK",
      "SGX",
      "SSE",
      "STO",
      "SWX",
      "SZSE",
      "TSX",
      "TWSE",
      "VSE",
    ])
    .when("company_type", {
      is: "public",
      then: (schema) =>
        schema.required("Stock exchange is required for public companies"),
    }),
  stock_ticker: yup
    .string()
    .trim()
    .max(10, "Stock ticker must be less than 10 characters")
    .when("company_type", {
      is: "public",
      then: (schema) =>
        schema.required("Stock ticker is required for public companies"),
      otherwise: (schema) => schema.optional(),
    }),
  friendlyName: yup
    .string()
    .trim()
    .max(255, "Friendly name must be less than 255 characters")
    .required("Friendly name is required"),
});

export const mainSchema = yup.object({
  businessName: yup
    .string()
    .required("Business name is required")
    .trim()
    .max(255, "Business name must be less than 255 characters"),
  businessInformation: businessInformationSchema.required(),
  authorizedRep: authorizedRepSchema.required(),
  businessAddress: addressSchema.required(),
  usMessagingProfileInformation: usMessagingProfileInformationSchema.required(),
  submittedAt: yup.string().optional(),
});

export type FormData = yup.InferType<typeof mainSchema>;
