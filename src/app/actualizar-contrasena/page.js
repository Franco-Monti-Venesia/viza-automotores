'use client';

import { useEffect, useState } from 'react';
import { siteConfig } from '@/data/site';
import { createClient } from '@/utils/supabase/client';

export default function UpdatePasswordPage() {
  const [checking, setChecking] = useState(true);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      setHasRecoverySession(Boolean(data?.session) && !error);
      setChecking(false);
    });

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');

    if (password.length < 8) {
      setErrorMessage('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (password !== confirmation) {
      setErrorMessage('Las contraseñas no coinciden.');
      return;
    }

    setSaving(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        setErrorMessage('No pudimos actualizar la contraseña. El enlace puede haber vencido; solicitá otro desde Supabase.');
        return;
      }

      await supabase.auth.signOut({ scope: 'local' });
      setUpdated(true);
      setPassword('');
      setConfirmation('');
    } catch {
      setErrorMessage('Ocurrió un error al actualizar la contraseña. Intentá nuevamente.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="admin-login-screen">
      <section className="admin-login-card" aria-labelledby="password-title">
        <img
          className="admin-login-logo"
          src={siteConfig.logoPath}
          alt="Logo de Viza Automotores"
          onError={(event) => { event.currentTarget.style.display = 'none'; }}
        />
        <span className="admin-login-eyebrow">ÁREA PRIVADA</span>
        <h1 id="password-title">
          {updated ? 'Contraseña actualizada' : 'Elegir nueva contraseña'}
        </h1>

        {checking ? (
          <p>Verificando el enlace de recuperación...</p>
        ) : updated ? (
          <>
            <p>Tu contraseña se actualizó correctamente. Ya podés ingresar al panel con tu correo y la nueva contraseña.</p>
            <a className="button button-primary button-wide" href="/administracion">
              Volver al inicio de sesión <span>↗</span>
            </a>
          </>
        ) : !hasRecoverySession ? (
          <>
            <p>Este enlace no es válido o ya venció. Solicitá uno nuevo desde Supabase.</p>
            <a className="button button-primary button-wide" href="/administracion">
              Volver al inicio de sesión <span>↗</span>
            </a>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <p>Ingresá y confirmá la nueva contraseña de tu cuenta administradora.</p>
            <label className="field admin-login-field">
              <span>Nueva contraseña</span>
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Mínimo 8 caracteres"
                minLength={8}
                required
              />
            </label>
            <label className="field admin-login-field">
              <span>Confirmar contraseña</span>
              <input
                type="password"
                autoComplete="new-password"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                placeholder="Repetí la nueva contraseña"
                minLength={8}
                required
              />
            </label>
            {errorMessage && (
              <p className="admin-login-error" role="alert">{errorMessage}</p>
            )}
            <button
              className="button button-primary button-wide"
              type="submit"
              disabled={saving}
            >
              {saving ? 'Actualizando...' : 'Guardar nueva contraseña'}
              <span>↗</span>
            </button>
          </form>
        )}

        <a className="admin-login-back" href="/">← Volver al sitio</a>
      </section>
    </main>
  );
}
