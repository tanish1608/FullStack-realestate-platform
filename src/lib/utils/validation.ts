export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): string[] => {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  return errors;
};

export const validatePropertyData = (data: any): string[] => {
  const errors: string[] = [];
  const requiredFields = [
    'title',
    'property_type',
    'price',
    'address',
    'city',
    'state',
    'zip_code',
    'latitude',
    'longitude',
    'listing_type'
  ];

  requiredFields.forEach(field => {
    if (!data[field]) {
      errors.push(`${field.replace('_', ' ')} is required`);
    }
  });

  if (data.price && isNaN(Number(data.price))) {
    errors.push('Price must be a number');
  }

  if (data.bedrooms && isNaN(Number(data.bedrooms))) {
    errors.push('Bedrooms must be a number');
  }

  if (data.bathrooms && isNaN(Number(data.bathrooms))) {
    errors.push('Bathrooms must be a number');
  }

  if (data.area_sqft && isNaN(Number(data.area_sqft))) {
    errors.push('Area must be a number');
  }

  return errors;
};