import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import useEventos from '../../hooks/eventos/useEventos';
import { fechaEvento } from './contenidoInicio';
import SinEventos from './SinEventos';

interface EventoInicio {
  _id: string;
  nombreEvento: string;
  descripcion?: string;
  fechaHoraEvento?: { fechaInicio?: string };
}

/** Próximos eventos: la fecha en grande y el sendero pasando entre uno y otro. */
export default function Eventos() {
  const { t, i18n } = useTranslation();
  const { eventosData, errorEventos } = useEventos();
  const eventos: EventoInicio[] = Array.isArray(eventosData) ? eventosData : [];
  const [mostrarTodos, setMostrarTodos] = useState(false);
  const idioma = i18n.resolvedLanguage === 'en' ? 'en' : 'es';

  return (
    <section aria-labelledby="eventos-inicio" className="sd-eventos">
      <h2 id="eventos-inicio" className="sd-titulo">{t('app.inicio.eventosTitulo')}</h2>
      <div className="sd-eventos-lista">
        {eventos.length === 0 && (errorEventos ? <p className="sd-bajada">{t('app.general.errorCarga')}</p> : <SinEventos />)}
        {eventos.slice(0, mostrarTodos ? undefined : 3).map((evento) => {
          const fecha = fechaEvento(evento.fechaHoraEvento?.fechaInicio, idioma);
          return (
            <article key={evento._id} className="sd-evento">
              {fecha && <time dateTime={evento.fechaHoraEvento?.fechaInicio}>{fecha.dia} <small>{fecha.mes}</small></time>}
              <div className="min-w-0"><h3>{evento.nombreEvento}</h3>{evento.descripcion && <p>{evento.descripcion}</p>}</div>
            </article>
          );
        })}
        {!mostrarTodos && eventos.length > 3 && <button type="button" onClick={() => setMostrarTodos(true)} className="mov-enlace mt-10 min-h-11 justify-self-start font-bold underline underline-offset-4">{t('app.inicio.verTodos')}</button>}
      </div>
    </section>
  );
}
