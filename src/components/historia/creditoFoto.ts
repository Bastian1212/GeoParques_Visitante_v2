import type { TFunction } from 'i18next';
import type { CapituloHistoria } from '../../helpers/historia/historia.ts';

/** «Foto: autor, licencia.» Sin autor conocido o en dominio público, lo dice con palabras. */
export default function creditoFoto(t: TFunction, { autor, licencia }: Pick<CapituloHistoria['foto'], 'autor' | 'licencia'>): string {
  return t('app.historia.foto', { autor: autor ?? t('app.historia.autorDesconocido'), licencia: licencia ?? t('app.historia.dominioPublico') });
}
