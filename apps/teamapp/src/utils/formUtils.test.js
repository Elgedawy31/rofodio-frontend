// Test file to demonstrate the change detection logic
// This shows exactly what gets sent to the API in different scenarios

// Since this is a TypeScript project, let's create a simple demonstration
// Copy the functions here for testing purposes

function getChangedFields(original, updated) {
  const changes = {};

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

function isValueChanged(original, updated) {
  if (original === updated) return false;
  if (original == null && updated == null) return false;
  if (original == null || updated == null) return true;

  if (Array.isArray(original) && Array.isArray(updated)) {
    if (original.length !== updated.length) return true;
    return original.some((item, index) => isValueChanged(item, updated[index]));
  }

  if (typeof original === 'object' && typeof updated === 'object') {
    const originalKeys = Object.keys(original);
    const updatedKeys = Object.keys(updated);
    
    if (originalKeys.length !== updatedKeys.length) return true;
    
    return originalKeys.some(key => isValueChanged(original[key], updated[key]));
  }

  return original !== updated;
}

function transformUserToFormData(user) {
  return {
    name: {
      first: user?.name?.first || '',
      last: user?.name?.last || '',
    },
    email: user?.email || '',
    jobTitle: user?.jobTitle || [],
    department: user?.department || '',
    role: user?.role || '',
    phone: {
      number: user?.phone?.number || '',
      forwardingNumber: user?.phone?.forwardingNumber || '',
      personal: user?.phone?.personal || '',
    },
  };
}

function transformFormDataToUser(formData, originalUser) {
  const changes = {};
  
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
  
  if (changedFields.phone) {
    const phoneChanges = {};
    const originalPhone = originalUser?.phone || {};
    const formPhone = changedFields.phone;
    
    if (formPhone.number !== undefined && formPhone.number !== originalPhone.number) {
      phoneChanges.number = formPhone.number;
    }
    
    if (formPhone.forwardingNumber !== undefined && formPhone.forwardingNumber !== originalPhone.forwardingNumber) {
      phoneChanges.forwardingNumber = formPhone.forwardingNumber;
    }
    
    if (formPhone.personal !== undefined && formPhone.personal !== originalPhone.personal) {
      phoneChanges.personal = formPhone.personal;
    }
    
    if (Object.keys(phoneChanges).length > 0) {
      changes.phone = phoneChanges;
    }
  }
  
  return changes;
}

// Mock user data
const mockUser = {
  id: '123',
  name: { first: 'John', last: 'Doe' },
  email: 'john@example.com',
  jobTitle: ['Developer', 'Team Lead'],
  department: 'engineering',
  role: 'senior-dev',
  phone: {
    number: '+1234567890',
    forwardingNumber: '+0987654321',
    personal: '+1111111111',
    status: 'available',
    lastCallTime: '2024-01-01T00:00:00Z',
    numbers: ['+1234567890', '+5555555555']
  }
};

console.log('=== CHANGE DETECTION TESTS ===\n');

// Test 1: Only change forwarding number
console.log('Test 1: Only change forwarding number');
const formData1 = transformUserToFormData(mockUser);
formData1.phone.forwardingNumber = '+9999999999';
const changes1 = transformFormDataToUser(formData1, mockUser);
console.log('Changes sent to API:', JSON.stringify(changes1, null, 2));
console.log('Expected: Only phone.forwardingNumber should be included\n');

// Test 2: Only change name
console.log('Test 2: Only change first name');
const formData2 = transformUserToFormData(mockUser);
formData2.name.first = 'Jane';
const changes2 = transformFormDataToUser(formData2, mockUser);
console.log('Changes sent to API:', JSON.stringify(changes2, null, 2));
console.log('Expected: Only name object should be included\n');

// Test 3: Change multiple phone fields
console.log('Test 3: Change multiple phone fields');
const formData3 = transformUserToFormData(mockUser);
formData3.phone.forwardingNumber = '+8888888888';
formData3.phone.personal = '+7777777777';
const changes3 = transformFormDataToUser(formData3, mockUser);
console.log('Changes sent to API:', JSON.stringify(changes3, null, 2));
console.log('Expected: Phone object with only changed fields + existing fields\n');

// Test 4: Change job titles
console.log('Test 4: Change job titles');
const formData4 = transformUserToFormData(mockUser);
formData4.jobTitle = ['Developer', 'Senior Developer', 'Architect'];
const changes4 = transformFormDataToUser(formData4, mockUser);
console.log('Changes sent to API:', JSON.stringify(changes4, null, 2));
console.log('Expected: Only jobTitle array should be included\n');

// Test 5: No changes
console.log('Test 5: No changes');
const formData5 = transformUserToFormData(mockUser);
const changes5 = transformFormDataToUser(formData5, mockUser);
console.log('Changes sent to API:', JSON.stringify(changes5, null, 2));
console.log('Expected: Empty object (no changes)\n');

// Test 6: Change department
console.log('Test 6: Change department');
const formData6 = transformUserToFormData(mockUser);
formData6.department = 'marketing';
const changes6 = transformFormDataToUser(formData6, mockUser);
console.log('Changes sent to API:', JSON.stringify(changes6, null, 2));
console.log('Expected: department and id should be included\n');
