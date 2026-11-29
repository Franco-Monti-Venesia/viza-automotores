'use client';

import { useEffect, useState } from 'react';
import { siteConfig } from '@/data/site';
import { createClient } from '@/utils/supabase/client';

export default function UpdatePasswordPage() {
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isUpdated, setIsUpdated] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let isMounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!isMounted) return;
      setHasRecoverySession(Boolean(data?.session) && !error);
      setIsCheckingSession(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');

    if (password.length < 8) {
      setErrorMessage('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Las contraseñas no coinciden.');
      return;
    }

    setIsSaving(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        setErrorMessage('No pudimos actualizar la contraseña. El enlace puede haber vencido; solicitá uno nuevo desde Supabase.');
        return;
      }

      await supabase.auth.signOut({ scope: 'local' });
      setIsUpdated(true);
      setPassword('');
      setConfirmPassword('');
    } catch {
      setErrorMessage('Ocurrió un error al actualizar la contraseña. Intentá nuevamente.');
    } finally {
      setIsSaving(false);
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
          {isUpdated ? 'Contraseña actualizada' : 'Elegir nueva contraseña'}
        </h1>

        {isCheckingSession ? (
          <p>Verificando el enlace de recuperación...</p>
        ) : isUpdated ? (
          <>
            <p>Tu contraseña se actualizó correctamente. Ya podés ingresar al panel con tu correo y la nueva contraseña.</p>
            <a className="button button-primary button-wide" href="/administracion">
              Volver al inicio de sesión <span>↗</span>
            </a>
          </>
        ) : !hasRecoverySession ? (
          <>
            <p>Este enlace no es válido o ya venció. Solicitá un nuevo correo de recuperación desde Supabase.</p>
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
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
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
              disabled={isSaving}
            >
              {isSaving ? 'Actualizando...' : 'Guardar nueva contraseña'}
              <span>↗</span>
            </button>
          </form>
        )}

        <a className="admin-login-back" href="/">← Volver al sitio</a>
      </section>
    </main>
  );
}
