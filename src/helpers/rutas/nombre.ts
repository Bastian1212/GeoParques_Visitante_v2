// Las paradas vienen con todo en el nombre: «Jardín Selva Valdiviana - Olivillo (Aextoxicon
// punctatum)» o «Alerce Patagónico (Fitzroya cupressoides) - En Peligro». En una lista se leen mejor
// con el árbol primero y lo demás debajo.

export interface PartesNombre {
  titulo: string;
  /** Nombre científico, o '' si la parada no es una especie. */
  cientifico: string;
  /** El resto del nombre: el sector del jardín o el estado de conservación. */
  detalle: string;
}

const CON_ESPECIE = /^(.*\S)\s*\((\p{Lu}\p{Ll}+(?: [\p{Ll}×.-]+)+)\)(.*)$/u;

/** Separa el nombre de una parada. Si no trae nombre científico, queda completo en `titulo`. */
export function partesNombre(nombre: string): PartesNombre {
  const calce = CON_ESPECIE.exec(nombre);
  if (!calce) return { titulo: nombre, cientifico: '', detalle: '' };
  const [, antes, cientifico, despues] = calce;
  const corte = antes.lastIndexOf(' - ');
  const sector = corte > 0 ? antes.slice(0, corte) : '';
  return {
    titulo: corte > 0 ? antes.slice(corte + 3) : antes,
    cientifico,
    detalle: [sector, despues.replace(/^[\s-]+/, '')].map((parte) => parte.trim()).filter(Boolean).join(' - '),
  };
}
