import {z} from 'zod';
import type {TFunction} from 'i18next';

import {isValidIin} from '@shared/lib/iin';
import {calculateAge} from '@shared/lib/formatters';
import type {Role} from '@entities/user/types';

const ID_SERIES_RE = /^[A-ZА-Я]{2}\d{7}$/i;
const LICENSE_RE = /^[A-Za-z0-9]{6,12}$/;

export const createRegistrationSchema = (t: TFunction, role: Role) => {
  const baseStringRequired = () =>
    z.string().min(1, t('errors.required')).max(200, t('errors.tooLong'));

  const dateIsoPast = z
    .string()
    .min(1, t('errors.required'))
    .refine(v => !Number.isNaN(new Date(v).getTime()), t('errors.required'))
    .refine(v => new Date(v).getTime() <= Date.now(), t('errors.dateFuture'));

  const base = z.object({
    fullName: baseStringRequired().refine(
      v => v.trim().split(/\s+/).length >= 2,
      t('errors.fullNameInvalid'),
    ),
    dateOfBirth: z
      .string()
      .min(1, t('errors.required'))
      .refine(
        v => !Number.isNaN(new Date(v).getTime()),
        t('errors.required'),
      )
      .refine(
        v => new Date(v).getTime() <= Date.now(),
        t('errors.dobFuture'),
      )
      .refine(v => calculateAge(v) >= 18, t('errors.dobTooYoung'))
      .refine(v => calculateAge(v) < 65, t('errors.dobTooOld')),
    citizenship: z.enum(['KZ', 'RU', 'BY', 'UZ', 'KG', 'TJ', 'OTHER'], {
      errorMap: () => ({message: t('errors.selectValue')}),
    }),
    phone: z.string().min(11).max(11),
    iin: z
      .string()
      .regex(/^\d{12}$/, t('errors.iinFormat'))
      .refine(isValidIin, t('errors.iinChecksum')),
    idSeriesNumber: z
      .string()
      .min(1, t('errors.required'))
      .regex(ID_SERIES_RE, t('errors.idSeriesFormat')),
    idIssueDate: dateIsoPast,
    idIssuedBy: baseStringRequired(),
  });

  if (role === 'carrier') {
    return base.extend({
      licenseNumber: z
        .string()
        .min(1, t('errors.required'))
        .regex(LICENSE_RE, t('errors.licenseNumberFormat')),
      licenseCategory: z.enum(['A', 'B', 'C', 'D', 'BE', 'CE', 'DE'], {
        errorMap: () => ({message: t('errors.selectValue')}),
      }),
      licenseIssueDate: dateIsoPast,
    });
  }
  return base;
};

export type RegistrationSchemaValues = z.infer<
  ReturnType<typeof createRegistrationSchema>
>;
