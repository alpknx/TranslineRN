export type Role = 'customer' | 'carrier';

export type Language = 'ru' | 'en';

export type Citizenship = 'KZ' | 'RU' | 'BY' | 'UZ' | 'KG' | 'TJ' | 'OTHER';

export type LicenseCategory = 'A' | 'B' | 'C' | 'D' | 'BE' | 'CE' | 'DE';

export interface BaseRegistrationForm {
  fullName: string;
  dateOfBirth: string;
  citizenship: Citizenship;
  phone: string;
  iin: string;
  idSeriesNumber: string;
  idIssueDate: string;
  idIssuedBy: string;
}

export interface CarrierExtras {
  licenseNumber: string;
  licenseCategory: LicenseCategory;
  licenseIssueDate: string;
}

export type RegistrationForm = BaseRegistrationForm & Partial<CarrierExtras>;

export interface Profile extends BaseRegistrationForm {
  role: Role;
  licenseNumber?: string;
  licenseCategory?: LicenseCategory;
  licenseIssueDate?: string;
  createdAt: string;
}
