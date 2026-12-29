import { Component, type ErrorInfo, type ReactNode } from 'react';
import i18n from 'i18next';
import { Boton } from './ui/index.ts';

/** Si una pantalla falla (o no se pudo descargar sin señal), lo dice en vez de quedar en blanco. */
export default class LimiteErrores extends Component<{ children: ReactNode }, { fallo: boolean }> {
  state = { fallo: false };

  static getDerivedStateFromError() { return { fallo: true }; }

  componentDidCatch(error: Error, info: ErrorInfo) { console.error('[pantalla]', error, info.componentStack); }

  render() {
    if (!this.state.fallo) return this.props.children;
    return (
      <div role="alert" className="grid min-h-screen content-center justify-items-center gap-5 bg-liquen px-6 text-center text-tinta">
        <p className="max-w-sm text-lg leading-relaxed">{i18n.t('app.general.errorCarga')}</p>
        <Boton onClick={() => window.location.reload()}>{i18n.t('app.general.reintentar')}</Boton>
      </div>
    );
  }
}
