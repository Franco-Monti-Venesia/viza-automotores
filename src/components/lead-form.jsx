'use client';

import { useState } from 'react';
import StyledSelect from './styled-select';
import { createClient } from '@/utils/supabase/client';

export default function LeadForm({ type = 'contact' }) {
  const isAppraisal = type === 'appraisal';
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [photoFiles, setPhotoFiles] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries());

    if (isAppraisal) {
      setIsSubmitting(true);
      try {
        const payload = new FormData();
        Object.entries(data).forEach(([key, value]) => {
          if (key !== 'photos') payload.append(key, String(value));
        });
        photoFiles.forEach((file) => payload.append('photos', file));

        const response = await fetch('/api/appraisals', { method: 'POST', body: payload });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || 'No pudimos enviar la solicitud.');
      } catch (submitError) {
        console.error('Error al enviar tasación:', submitError);
        setError(submitError.message || 'No pudimos enviar la solicitud en este momento. Revisá tu conexión e intentá nuevamente.');
        setIsSubmitting(false);
        return;
      }
      setIsSubmitting(false);
    } else {
      setIsSubmitting(true);
      try {
        const supabase = createClient();
        const { error: insertError } = await supabase.from('inquiries').insert({
          name: String(data.name || '').trim(),
          phone: String(data.phone || '').trim(),
          email: String(data.email || '').trim() || null,
          subject: String(data.subject || '').trim() || null,
          message: String(data.message || '').trim(),
        });
        if (insertError) throw insertError;
      } catch (submitError) {
        console.error('Error al enviar consulta a Supabase:', submitError);
        setError('No pudimos enviar tu consulta en este momento. Revisá tu conexión e intentá nuevamente.');
        setIsSubmitting(false);
        return;
      }
      setIsSubmitting(false);
    }

    setSent(true);
    form.reset();
    setPhotoFiles([]);
  }

  if (sent) {
    return (
      <div className="form-success" role="status">
        <span className="success-mark">✓</span>
        <h3>{isAppraisal ? '¡Solicitud enviada correctamente!' : '¡Mensaje enviado correctamente!'}</h3>
        <p>{isAppraisal ? 'Recibimos los datos de tu vehículo. El equipo de Viza Automotores podrá revisar tu propuesta.' : 'Gracias por comunicarte con Viza Automotores. Recibimos tu consulta.'}</p>
        {!isAppraisal && <small>Tu consulta fue recibida por el equipo de Viza Automotores.</small>}
        <button className="button button-dark" type="button" onClick={() => setSent(false)}>Enviar otra solicitud</button>
      </div>
    );
  }

  return (
    <form className="lead-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label className="field"><span>Nombre y apellido *</span><input name="name" required placeholder="Tu nombre" autoComplete="name" /></label>
        <label className="field"><span>WhatsApp o teléfono *</span><input name="phone" required type="tel" placeholder="Código de área + número" autoComplete="tel" /></label>
        <label className="field"><span>Email</span><input name="email" type="email" placeholder="nombre@email.com" autoComplete="email" /></label>
        {isAppraisal ? (
          <>
            <label className="field"><span>Tipo de vehículo *</span><StyledSelect name="category" required className="styled-select-field" defaultValue="" placeholder="Seleccionar" options={['Auto', 'Camioneta', 'Moto', 'Utilitario']} /></label>
            <label className="field"><span>Marca *</span><input name="brand" required placeholder="Ej. Ford" /></label>
            <label className="field"><span>Modelo y versión *</span><input name="model" required placeholder="Ej. Focus SE Plus" /></label>
            <label className="field"><span>Año *</span><input name="year" required inputMode="numeric" pattern="[0-9]{4}" placeholder="Ej. 2019" /></label>
            <label className="field"><span>Kilometraje</span><input name="kilometers" inputMode="numeric" placeholder="Ej. 85000" /></label>
            <label className="field"><span>Condición</span><StyledSelect name="condition" className="styled-select-field" defaultValue="" placeholder="Seleccionar" options={['Usado', 'Nuevo']} /></label>
            <label className="field"><span>Precio pretendido (opcional)</span><input name="expected_price" type="number" min="0" step="0.01" inputMode="decimal" placeholder="Ej. 15000000" /></label>
            <label className="field"><span>Moneda</span><StyledSelect name="expected_currency" className="styled-select-field" defaultValue="ARS" placeholder="Seleccionar" options={[{ value: 'ARS', label: 'Pesos argentinos (ARS)' }, { value: 'USD', label: 'Dólares (USD)' }]} /></label>
          </>
        ) : (
          <label className="field"><span>Asunto *</span><StyledSelect name="subject" required className="styled-select-field" defaultValue="" placeholder="Seleccionar motivo" options={['Consulta por un vehículo', 'Financiación', 'Permuta', 'Otro']} /></label>
        )}
        <label className="field field-full"><span>{isAppraisal ? 'Equipamiento, detalles u observaciones' : 'Mensaje'} *</span><textarea name="message" required rows={5} placeholder={isAppraisal ? 'Contanos más sobre el vehículo, su equipamiento y estado...' : 'Escribinos tu consulta...'} /></label>
        {isAppraisal && (
          <label className="field field-full upload-field">
            <span>Fotografías del vehículo</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => {
              const files = Array.from(event.target.files || []);
              if (files.length > 8) { setError('Podés seleccionar hasta 8 fotografías.'); event.target.value = ''; setPhotoFiles([]); return; }
              const invalidType = files.some((file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type));
              if (invalidType) { setError('Las fotografías deben estar en formato JPG, PNG o WEBP.'); event.target.value = ''; setPhotoFiles([]); return; }
              const tooLarge = files.some((file) => file.size <= 0 || file.size > 8 * 1024 * 1024);
              if (tooLarge) { setError('Cada fotografía debe pesar como máximo 8 MB.'); event.target.value = ''; setPhotoFiles([]); return; }
              const totalSize = files.reduce((total, file) => total + file.size, 0);
              if (totalSize > 25 * 1024 * 1024) { setError('El peso total de las fotografías no puede superar los 25 MB.'); event.target.value = ''; setPhotoFiles([]); return; }
              setError(''); setPhotoFiles(files);
            }} />
            <small>Hasta 8 imágenes JPG, PNG o WEBP. Máximo 8 MB por imagen y 25 MB en total.</small>
            {photoFiles.length > 0 && <small className="file-list">Seleccionadas: {photoFiles.map((file) => file.name).join(', ')}</small>}
          </label>
        )}
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-submit-row">
        <p>Los campos marcados con * son obligatorios.</p>
        <button className="button button-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Enviando...' : isAppraisal ? 'Enviar solicitud de tasación' : 'Enviar mensaje'} <span>→</span></button>
      </div>
      
    </form>
  );
}
