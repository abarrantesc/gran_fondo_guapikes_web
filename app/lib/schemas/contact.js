import { z } from 'zod';

// Límites compartidos con el backend (el servidor debe volver a validarlos).
export const CONTACT_LIMITS = { name: 100, email: 254, subject: 120, messageMin: 10, message: 2000 };

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Escribí tu nombre.')
    .max(CONTACT_LIMITS.name, `El nombre no puede superar ${CONTACT_LIMITS.name} caracteres.`),
  email: z
    .string()
    .trim()
    .min(1, 'Escribí tu correo electrónico.')
    .max(CONTACT_LIMITS.email, 'El correo es demasiado largo.')
    .pipe(z.email('Revisá el correo: debe tener un formato como nombre@ejemplo.com.')),
  subject: z
    .string()
    .trim()
    .min(1, 'Escribí el asunto de tu mensaje.')
    .max(CONTACT_LIMITS.subject, `El asunto no puede superar ${CONTACT_LIMITS.subject} caracteres.`),
  message: z
    .string()
    .trim()
    .min(1, 'Escribí tu mensaje.')
    .min(CONTACT_LIMITS.messageMin, `El mensaje debe tener al menos ${CONTACT_LIMITS.messageMin} caracteres.`)
    .max(CONTACT_LIMITS.message, `El mensaje no puede superar ${CONTACT_LIMITS.message} caracteres.`),
  // Honeypot: debe llegar vacío. Los humanos no lo ven ni lo alcanzan con teclado.
  website: z.string().max(0).optional(),
});

export const contactDefaults = { name: '', email: '', subject: '', message: '', website: '' };
