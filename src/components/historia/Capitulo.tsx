import { useTranslation } from 'react-i18next';
import type { CapituloHistoria } from '../../helpers/historia/historia.ts';
import { Headphones, Pause } from '../ui/iconos.ts';
import creditoFoto from './creditoFoto.ts';

const FOTOS = import.meta.glob<string>('../../assets/historia/*.webp', { eager: true, query: '?url', import: 'default' });
export const fotoHistoria = (archivo: string) => FOTOS[`../../assets/historia/${archivo}`];

interface Props {
  capitulo: CapituloHistoria;
  /** Es el que se está contando, aunque esté en pausa. */
  actual: boolean;
  sonando: boolean;
  onEscuchar: () => void;
  onPausar: () => void;
}

/** Un capítulo: la foto se queda fija mientras pasa su texto, y la del siguiente la tapa. */
export default function Capitulo({ capitulo, actual, sonando, onEscuchar, onPausar }: Props) {
  const { t } = useTranslation();
  const { id, anio, nombre, relato, tono, foto } = capitulo;
  const suena = actual && sonando;
  const Icono = suena ? Pause : Headphones;
  return (
    <section id={`historia-${id}`} aria-labelledby={`titulo-${id}`} className={`hi-capitulo hi-${tono}`} data-suena={suena || undefined}>
      <div className="hi-foto">
        <img src={fotoHistoria(foto.archivo)} alt={foto.pie} loading="lazy" decoding="async" style={{ objectPosition: foto.foco }} />
        {anio && <p className={anio.length > 7 ? 'hi-anio hi-anio-largo' : 'hi-anio'}>{anio}</p>}
      </div>
      <div className="hi-texto">
        <h2 id={`titulo-${id}`} className="hi-titulo">{nombre}</h2>
        <p className="hi-relato">{relato}</p>
        <button type="button" onClick={suena ? onPausar : onEscuchar} aria-label={suena ? undefined : t('app.historia.escucharDesdeNombre', { nombre })} className="hi-escuchar mov-control">
          <Icono aria-hidden="true" size={20} />{t(suena ? 'app.historia.pausar' : 'app.historia.escucharDesde')}
        </button>
        <p className="hi-pie">{foto.pie} {creditoFoto(t, foto)}</p>
      </div>
    </section>
  );
}
