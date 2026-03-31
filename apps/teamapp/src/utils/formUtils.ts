import { z } from 'zod';
import { Resolver } from 'react-hook-form';

// Validation schema for user profile (admin editing other users)
export const userProfileSchema = z.object({
  name: z.object({
    first: z.string().min(1, 'First name is required'),
    last: z.string().min(1, 'Last name is required'),
  }),
  email: z.string().email('Invalid email format'),
  jobTitle: z.array(z.string()).optional(),
  department: z.string().optional(),
  role: z.string().optional(),
  phone: z.object({
    number: z.string().optional(),
    forwardingNumber: z.string().optional(),
    personal: z.string().optional(),
  }).optional(),
});

// Validation schema for self profile editing
export const selfProfileSchema = z.object({
  name: z.object({
    first: z.string().min(1, 'First name is required'),
    last: z.string().min(1, 'Last name is required'),
  }),
  email: z.string().email('Invalid email format'),
  phone: z.object({
    number: z.string().optional(),
    forwardingNumber: z.string().optional(),
    personal: z.string().optional(),
  }).optional(),
});

// Define explicit types to avoid deep inference
export interface UserProfileFormData {
  name: {
    first: string;
    last: string;
  };
  email: string;
  jobTitle?: string[];
  department?: string;
  role?: string;
  phone?: {
    number?: string;
    forwardingNumber?: string;
    personal?: string;
  };
}

export interface SelfProfileFormData {
  name: {
    first: string;
    last: string;
  };
  email: string;
  phone?: {
    number?: string;
    forwardingNumber?: string;
    personal?: string;
  };
}

// Create typed resolvers to avoid TypeScript inference issues
export const createUserProfileResolver = (): Resolver<UserProfileFormData> => {
  return async (values) => {
    try {
      const result = userProfileSchema.parse(values);
      return { values: result, errors: {} };
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, any> = {};
        error.errors.forEach((err) => {
          const path = err.path.join('.');
          fieldErrors[path] = { message: err.message };
        });
        return { values: {}, errors: fieldErrors };
      }
      return { values: {}, errors: {} };
    }
  };
};

export const createSelfProfileResolver = (): Resolver<SelfProfileFormData> => {
  return async (values) => {
    try {
      const result = selfProfileSchema.parse(values);
      return { values: result, errors: {} };
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, any> = {};
        error.errors.forEach((err) => {
          const path = err.path.join('.');
          fieldErrors[path] = { message: err.message };
        });
        return { values: {}, errors: fieldErrors };
      }
      return { values: {}, errors: {} };
    }
  };
};

// Deep comparison utility to detect changes
export function getChangedFields<T extends Record<string, any>>(
  original: T,
  updated: T
): Partial<T> {
  const changes: Partial<T> = {};

  for (const key in updated) {
    if (Object.prototype.hasOwnProperty.call(updated, key)) {
      const originalValue = original[key];
      const updatedValue = updated[key];

      if (isValueChanged(originalValue, updatedValue)) {
        changes[key] = updatedValue;
      }
    }
  }

  return changes;
}

// Transform user data for self profile form
export function transformUserToSelfFormData(user: any): SelfProfileFormData {
  return {
    name: {
      first: user?.name?.first || '',
      last: user?.name?.last || '',
    },
    email: user?.email || '',
    phone: {
      number: user?.phone?.number || '',
      forwardingNumber: user?.phone?.forwardingNumber || '',
      personal: user?.phone?.personal || '',
    },
  };
}

// Transform self profile form data back to API format
export function transformSelfFormDataToUser(formData: SelfProfileFormData, originalUser: any) {
  const changes: Record<string, any> = {};
  
  // Compare and build changes object
  const original = transformUserToSelfFormData(originalUser);
  const changedFields = getChangedFields(original, formData);
  
  if (changedFields.name) {
    changes.name = changedFields.name;
  }
  
  if (changedFields.email) {
    changes.email = changedFields.email;
  }
  
  // Handle phone changes more precisely - only include changed phone fields
  if (changedFields.phone) {
    const phoneChanges: Record<string, any> = {};
    const originalPhone = originalUser?.phone || {};
    const formPhone = changedFields.phone;
    
    // Only include phone fields that actually changed
    if (formPhone.number !== undefined && formPhone.number !== originalPhone.number) {
      phoneChanges.number = formPhone.number;
    }
    
    if (formPhone.forwardingNumber !== undefined && formPhone.forwardingNumber !== originalPhone.forwardingNumber) {
      phoneChanges.forwardingNumber = formPhone.forwardingNumber;
    }
    
    if (formPhone.personal !== undefined && formPhone.personal !== originalPhone.personal) {
      phoneChanges.personal = formPhone.personal;
    }
    
    // Only add phone to changes if there are actual phone field changes
    if (Object.keys(phoneChanges).length > 0) {
      changes.phone = phoneChanges;
    }
  }
  
  return changes;
}

function isValueChanged(original: any, updated: any): boolean {
  // Handle null/undefined cases
  if (original === updated) return false;
  if (original == null && updated == null) return false;
  if (original == null || updated == null) return true;

  // Handle arrays
  if (Array.isArray(original) && Array.isArray(updated)) {
    if (original.length !== updated.length) return true;
    return original.some((item, index) => isValueChanged(item, updated[index]));
  }

  // Handle objects
  if (typeof original === 'object' && typeof updated === 'object') {
    const originalKeys = Object.keys(original);
    const updatedKeys = Object.keys(updated);
    
    if (originalKeys.length !== updatedKeys.length) return true;
    
    return originalKeys.some(key => isValueChanged(original[key], updated[key]));
  }

  // Handle primitives
  return original !== updated;
}

// Transform user data for form
export function transformUserToFormData(user: any, departments?: any[]): UserProfileFormData {
  // Find department ID if departments array is provided
  let departmentId = user?.department || '';
  if (departments && user?.department) {
    const dept = departments.find(
      (d) => d.name === user.department || d._id === user.department
    );
    departmentId = dept?._id || user.department;
  }

  return {
    name: {
      first: user?.name?.first || '',
      last: user?.name?.last || '',
    },
    email: user?.email || '',
    jobTitle: user?.jobTitle || [],
    department: departmentId,
    role: user?.role || '',
    phone: {
      number: user?.phone?.number || '',
      forwardingNumber: user?.phone?.forwardingNumber || '',
      personal: user?.phone?.personal || '',
    },
  };
}

// Transform form data back to API format
export function transformFormDataToUser(formData: UserProfileFormData, originalUser: any) {
  const changes: Record<string, any> = {};
  
  // Compare and build changes object
  const original = transformUserToFormData(originalUser);
  const changedFields = getChangedFields(original, formData);
  
  if (changedFields.name) {
    changes.name = changedFields.name;
  }
  
  if (changedFields.email) {
    changes.email = changedFields.email;
  }
  
  if (changedFields.jobTitle) {
    changes.jobTitle = changedFields.jobTitle;
  }
  
  if (changedFields.department) {
    changes.department = changedFields.department;
    changes.id = originalUser.id;
  }
  
  if (changedFields.role) {
    changes.role = changedFields.role;
  }
  
  // Handle phone changes more precisely - only include changed phone fields
  if (changedFields.phone) {
    const phoneChanges: Record<string, any> = {};
    const originalPhone = originalUser?.phone || {};
    const formPhone = changedFields.phone;
    
    // Only include phone fields that actually changed
    if (formPhone.number !== undefined && formPhone.number !== originalPhone.number) {
      phoneChanges.number = formPhone.number;
    }
    
    if (formPhone.forwardingNumber !== undefined && formPhone.forwardingNumber !== originalPhone.forwardingNumber) {
      phoneChanges.forwardingNumber = formPhone.forwardingNumber;
    }
    
    if (formPhone.personal !== undefined && formPhone.personal !== originalPhone.personal) {
      phoneChanges.personal = formPhone.personal;
    }
    
    // Only add phone to changes if there are actual phone field changes
    // Send ONLY the changed fields, not the entire phone object
    if (Object.keys(phoneChanges).length > 0) {
      changes.phone = phoneChanges;
    }
  }
  
  return changes;
}
