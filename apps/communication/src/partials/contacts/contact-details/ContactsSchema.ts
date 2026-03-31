import * as yup from "yup";

const phoneRegex = /^\+\d+$/;

export const schema = yup.object({
  title: yup
    .string()
    .oneOf(
      ["Mr", "Mrs", "Ms", "Miss", "Dr", "Prof", "Rev", "Hon"],
      "Invalid title"
    )
    .required("Title is required"),
  groupType: yup
    .string()
    .oneOf(["GC", "Adjuster", "Vendor", "Supplier", ""], "Invalid group type")
    .optional(),
  firstName: yup.string().required("First name is required"),
  lastName: yup.string().required("Last name is required"),
  phoneNumbers: yup
    .array()
    .of(
      yup.object({
        phone: yup
          .string()
          .required("Phone number is required")
          .matches(
            phoneRegex,
            "Phone number must start with '+' and contain only numbers"
          ),
        phoneType: yup.string().required("Phone type is required"),
      })
    )
    .min(1, "At least one phone number is required")
    .default([]),
  emails: yup
    .array()
    .of(
      yup.object({
        email: yup
          .string()
          .email("Please enter a valid email")
          .required("Email is required"),
        emailType: yup.string().required("Email type is required"),
      })
    )
    .default([]),
  addresses: yup
    .array()
    .of(
      yup.object({
        street: yup.string().required("Street address is required"),
        city: yup.string().required("City is required"),
        state: yup.string().required("State is required"),
        zipCode: yup.string().required("Zip code is required"),
        country: yup.string().required("Country is required"),
        addressType: yup.string().required("Address type is required"),
      })
    )
    .default([]),
  phonetic: yup.string().optional(),
  nickname: yup.string().optional(),
});

export const addressSchema = yup.object({
  street: yup.string().required("Street address is required"),
  city: yup.string().required("City is required"),
  state: yup.string().required("State is required"),
  zipCode: yup.string().required("Zip code is required"),
  country: yup.string().required("Country is required"),
});
