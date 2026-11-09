import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import useEventos from '../../hooks/eventos/useEventos';
import { fechaEvento } from './contenidoInicio';
import Revelar from '../movimiento/Revelar';

interface EventoInicio {
  _id: string;
  nombreEvento: string;
  descripcion?: string;
  fechaHoraEvento?: { fechaInicio?: string };
}

export default function Eventos() {
  const { t, i18n } = useTranslation();
  const { eventosData } = useEventos();
  const eventos: EventoInicio[] = Array.isArray(eventosData) ? eventosData : [];
  const [mostrarTodos, setMostrarTodos] = useState(false);
  const idioma = i18n.resolvedLanguage === 'en' ? 'en' : 'es';

  return (
    <Revelar as="section" aria-labelledby="eventos-inicio">
      <h2 id="eventos-inicio" className="font-display text-[32px] font-bold leading-tight font-stretch-75%">{t('app.inicio.eventosTitulo')}</h2>
      {eventos.length === 0 && <p className="mt-4 text-tinta-suave">{t('app.inicio.sinEventos')}</p>}
      <div className="mt-4 divide-y divide-borde">
        {eventos.slice(0, mostrarTodos ? undefined : 3).map((evento) => {
          const fecha = fechaEvento(evento.fechaHoraEvento?.fechaInicio, idioma);
          return (
            <article key={evento._id} data-escalon className="flex gap-5 py-5">
              {fecha && <div className="flex w-14 shrink-0 flex-col items-center text-bosque-700"><span className="font-display text-5xl font-bold leading-none font-stretch-75%">{fecha.dia}</span><span className="mt-1 text-sm">{fecha.mes}</span></div>}
              <div><h3 className="font-display text-2xl font-bold leading-tight font-stretch-75%">{evento.nombreEvento}</h3>{evento.descripcion && <p className="mt-2 text-sm leading-relaxed text-tinta-suave">{evento.descripcion}</p>}</div>
            </article>
          );
        })}
      </div>
      {!mostrarTodos && eventos.length > 3 && <button type="button" onClick={() => setMostrarTodos(true)} className="mov-enlace min-h-11 font-bold text-bosque-700 underline underline-offset-4">{t('app.inicio.verTodos')}</button>}
    </Revelar>
  );
}
