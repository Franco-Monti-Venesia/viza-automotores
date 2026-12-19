import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const MAX_PHOTOS = 8;
const MAX_FILE_SIZE = 8 * 1024 * 1024;
const MAX_TOTAL_SIZE = 25 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const CATEGORIES = new Set(['Auto', 'Camioneta', 'Moto', 'Utilitario']);
const CONDITIONS = new Set(['Nuevo', 'Usado']);

function jsonError(message, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request) {
  let appraisalId = null;
  const uploadedPaths = [];

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      console.error('Faltan variables de entorno privadas para recibir tasaciones.');
      return jsonError('El servicio de tasaciones no está disponible en este momento.', 500);
    }

    const formData = await request.formData();
    const name = String(formData.get('name') || '').trim();
    const phone = String(formData.get('phone') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const category = String(formData.get('category') || '');
    const brand = String(formData.get('brand') || '').trim();
    const model = String(formData.get('model') || '').trim();
    const yearValue = String(formData.get('year') || '');
    const kilometersValue = String(formData.get('kilometers') || '');
    const conditionValue = String(formData.get('condition') || '');
    const priceValue = String(formData.get('expected_price') || '');
    const currencyValue = String(formData.get('expected_currency') || '');
    const message = String(formData.get('message') || '').trim();
    const photos = formData.getAll('photos').filter((value) => value && typeof value === 'object' && typeof value.arrayBuffer === 'function');

    const year = Number(yearValue);
    const kilometers = kilometersValue === '' ? null : Number(kilometersValue);
    const expectedPrice = priceValue === '' ? null : Number(priceValue);
    const expectedCurrency = expectedPrice === null ? null : currencyValue;

    if (name.length < 2 || name.length > 100) return jsonError('Ingresá un nombre válido.');
    if (phone.length < 6 || phone.length > 40) return jsonError('Ingresá un teléfono válido.');
    if (email.length > 254) return jsonError('El correo electrónico es demasiado largo.');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return jsonError('Ingresá un correo electrónico válido.');
    if (!CATEGORIES.has(category)) return jsonError('Seleccioná un tipo de vehículo válido.');
    if (brand.length < 1 || brand.length > 80) return jsonError('Ingresá una marca válida.');
    if (model.length < 1 || model.length > 120) return jsonError('Ingresá un modelo válido.');
    if (!Number.isInteger(year) || year < 1900 || year > 2100) return jsonError('Ingresá un año válido.');
    if (kilometers !== null && (!Number.isInteger(kilometers) || kilometers < 0)) return jsonError('Ingresá un kilometraje válido.');
    if (conditionValue && !CONDITIONS.has(conditionValue)) return jsonError('Seleccioná una condición válida.');
    if (expectedPrice !== null && (!Number.isFinite(expectedPrice) || expectedPrice < 0)) return jsonError('Ingresá un precio pretendido válido.');
    if (expectedPrice !== null && !['ARS', 'USD'].includes(expectedCurrency)) return jsonError('Seleccioná la moneda del precio pretendido.');
    if (message.length > 5000) return jsonError('El mensaje supera el límite permitido.');
    if (photos.length > MAX_PHOTOS) return jsonError('Podés adjuntar hasta 8 fotografías.');

    let totalSize = 0;
    for (const photo of photos) {
      if (!ALLOWED_TYPES.has(photo.type)) return jsonError('Las fotografías deben estar en formato JPG, PNG o WEBP.');
      if (photo.size <= 0 || photo.size > MAX_FILE_SIZE) return jsonError('Cada fotografía debe pesar como máximo 8 MB.');
      totalSize += photo.size;
    }
    if (totalSize > MAX_TOTAL_SIZE) return jsonError('El peso total de las fotografías no puede superar los 25 MB.');

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: appraisal, error: insertError } = await supabase
      .from('appraisals')
      .insert({
        name,
        phone,
        email: email || null,
        category,
        brand,
        model,
        year,
        kilometers,
        condition: conditionValue || null,
        expected_price: expectedPrice,
        expected_currency: expectedCurrency,
        message,
        status: 'Nueva',
      })
      .select('id')
      .single();

    if (insertError) throw insertError;
    appraisalId = appraisal.id;

    const imageRows = [];
    for (let index = 0; index < photos.length; index += 1) {
      const photo = photos[index];
      const extension = photo.type === 'image/jpeg' ? 'jpg' : photo.type === 'image/png' ? 'png' : 'webp';
      const storagePath = `${appraisalId}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from('appraisal-images')
        .upload(storagePath, await photo.arrayBuffer(), {
          contentType: photo.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;
      uploadedPaths.push(storagePath);
      imageRows.push({
        appraisal_id: appraisalId,
        storage_path: storagePath,
        sort_order: index,
        mime_type: photo.type,
        file_size: photo.size,
      });
    }

    if (imageRows.length) {
      const { error: imagesError } = await supabase.from('appraisal_images').insert(imageRows);
      if (imagesError) throw imagesError;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error al guardar solicitud de tasación:', error);

    if (appraisalId) {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (supabaseUrl && serviceKey) {
        const supabase = createClient(supabaseUrl, serviceKey, {
          auth: { autoRefreshToken: false, persistSession: false },
        });
        if (uploadedPaths.length) {
          await supabase.storage.from('appraisal-images').remove(uploadedPaths);
        }
        await supabase.from('appraisal_images').delete().eq('appraisal_id', appraisalId);
        await supabase.from('appraisals').delete().eq('id', appraisalId);
      }
    }

    return jsonError('No pudimos guardar la solicitud. Revisá los datos e intentá nuevamente.', 500);
  }
}
