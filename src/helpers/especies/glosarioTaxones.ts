// Explicaciones en palabras simples de los grupos taxonómicos (reino a familia) que aparecen en las
// fichas del jardín. Por ahora viven en el frontend; la idea es pasarlas después a la base de datos
// con esta misma forma: nombre del grupo → { es, en }.
//
// Redactadas el 2026-12-06 a partir de la clasificación botánica vigente (APG IV y, para coníferas,
// Christenhusz et al. 2011). Algunas fichas usan nombres antiguos o de otro rango (p. ej.
// «Taxodiaceae», «Pinidae», «Angiospermas»): sus textos lo aclaran en vez de corregir la ficha.
// Género y especie no tienen entrada: su explicación es la del rango.

export interface Explicacion { es: string; en: string }

export const GLOSARIO_TAXONES: Record<string, Explicacion> = {
  // ── Reino ────────────────────────────────────────────────────────────────
  Plantae: {
    es: 'El reino de las plantas: seres vivos que fabrican su propio alimento con la luz del sol (fotosíntesis). Va desde los musgos y helechos hasta los árboles más grandes.',
    en: 'The plant kingdom: living things that make their own food from sunlight (photosynthesis). It ranges from mosses and ferns to the largest trees.',
  },

  // ── División ─────────────────────────────────────────────────────────────
  Magnoliophyta: {
    es: 'Las plantas con flor (angiospermas). Sus semillas se forman dentro de un fruto que las protege. Es el grupo de plantas con más especies del planeta.',
    en: 'Flowering plants (angiosperms). Their seeds grow inside a fruit that protects them. It is the plant group with the most species on Earth.',
  },
  Angiospermas: {
    es: 'Nombre común de las plantas con flor (Magnoliophyta): sus semillas se forman dentro de un fruto que las protege.',
    en: 'Common name for flowering plants (Magnoliophyta): their seeds grow inside a fruit that protects them.',
  },
  Pinophyta: {
    es: 'Las coníferas: árboles y arbustos sin flores que forman sus semillas en conos o piñas, sin un fruto que las envuelva. Sus hojas suelen ser agujas o escamas.',
    en: 'Conifers: flowerless trees and shrubs that form their seeds in cones, with no fruit around them. Their leaves are usually needles or scales.',
  },
  Pteridophyta: {
    es: 'Los helechos y sus parientes: plantas sin flores ni semillas que se reproducen por esporas, un polvo diminuto que se forma bajo sus hojas.',
    en: 'Ferns and their relatives: plants with no flowers or seeds that reproduce by spores, a tiny dust that forms under their leaves.',
  },
  Tracheophyta: {
    es: 'Las plantas vasculares: tienen «cañerías» internas (vasos) que llevan agua y alimento por toda la planta. Reúne helechos, coníferas y plantas con flor.',
    en: 'Vascular plants: they have internal "pipes" (vessels) that carry water and food through the plant. It includes ferns, conifers and flowering plants.',
  },

  // ── Clase ────────────────────────────────────────────────────────────────
  Magnoliopsida: {
    es: 'Las dicotiledóneas: plantas con flor cuya semilla, al germinar, abre dos hojitas iniciales (cotiledones). Sus hojas suelen tener nervios ramificados, como una red.',
    en: 'Dicots: flowering plants whose seed opens two first leaves (cotyledons) when it sprouts. Their leaves usually have branching veins, like a net.',
  },
  Eudicotyledoneae: {
    es: 'Las eudicotiledóneas: el grupo más grande de plantas con flor. Su semilla abre dos hojitas al germinar y su polen tiene tres pequeñas aberturas. Incluye la mayoría de los árboles con flores.',
    en: 'Eudicots: the largest group of flowering plants. Their seed opens two first leaves and their pollen has three small openings. It includes most flowering trees.',
  },
  'Eudicotiledóneas': {
    es: 'Las eudicotiledóneas: el grupo más grande de plantas con flor. Su semilla abre dos hojitas al germinar y su polen tiene tres pequeñas aberturas. Incluye la mayoría de los árboles con flores.',
    en: 'Eudicots: the largest group of flowering plants. Their seed opens two first leaves and their pollen has three small openings. It includes most flowering trees.',
  },
  Pinopsida: {
    es: 'Las coníferas: árboles y arbustos que forman sus semillas en conos o piñas, como pinos, cipreses, araucarias y mañíos.',
    en: 'Conifers: trees and shrubs that form their seeds in cones, such as pines, cypresses, monkey puzzles and podocarps.',
  },
  Liliopsida: {
    es: 'Las monocotiledóneas: plantas con flor cuya semilla abre una sola hojita al germinar. Suelen tener hojas largas con nervios paralelos, como los pastos, las bromelias y el copihue.',
    en: 'Monocots: flowering plants whose seed opens a single first leaf. They usually have long leaves with parallel veins, like grasses, bromeliads and the copihue.',
  },
  Filicopsida: {
    es: 'Los helechos «verdaderos»: plantas sin flores ni semillas, con hojas grandes (frondas) que nacen enrolladas, y que se reproducen por esporas.',
    en: 'True ferns: plants with no flowers or seeds, with large leaves (fronds) that unroll as they grow, reproducing by spores.',
  },

  // ── Orden ────────────────────────────────────────────────────────────────
  Fagales: {
    es: 'Orden de los robles, las hayas, los nogales y los abedules. Sus flores son pequeñas y muchas se polinizan con el viento. En Chile incluye a coigües, raulíes y robles del sur.',
    en: 'Order of oaks, beeches, walnuts and birches. Their flowers are small and many are wind-pollinated. In Chile it includes the southern beeches (coigüe, raulí, roble).',
  },
  Myrtales: {
    es: 'Orden de los arrayanes, las lumas y los eucaliptos, y también de las fucsias como el chilco. Muchas de sus especies tienen hojas aromáticas.',
    en: 'Order of myrtles, lumas and eucalyptus, and also fuchsias such as the chilco. Many of its species have aromatic leaves.',
  },
  Pinales: {
    es: 'Orden de las coníferas: pinos, cedros, abetos, cipreses y mañíos. Forman sus semillas en conos y casi siempre tienen hojas como agujas o escamas.',
    en: 'Order of conifers: pines, cedars, firs, cypresses and podocarps. They form seeds in cones and almost always have needle- or scale-like leaves.',
  },
  Pinidae: {
    es: 'Grupo que reúne a todas las coníferas: pinos, cipreses, araucarias, alerces y secuoyas. En rigor es una subclase, un grupo más amplio que un orden.',
    en: 'Group that brings together all conifers: pines, cypresses, monkey puzzles, alerces and sequoias. Strictly speaking it is a subclass, broader than an order.',
  },
  Araucariales: {
    es: 'Orden de las araucarias y los mañíos: coníferas muy antiguas, que ya existían en tiempos de los dinosaurios.',
    en: 'Order of monkey puzzles and podocarps: very ancient conifers that already existed in the age of dinosaurs.',
  },
  Cupressales: {
    es: 'Orden de los cipreses, las secuoyas y los tejos: coníferas de hojas pequeñas como escamas o agujas planas.',
    en: 'Order of cypresses, sequoias and yews: conifers with small scale-like leaves or flat needles.',
  },
  Sapindales: {
    es: 'Orden de los arces, el litre, el molle, el mango y los cítricos. Es un grupo grande de árboles y arbustos de flores pequeñas.',
    en: 'Order of maples, litre, Peruvian pepper, mango and citrus. It is a large group of trees and shrubs with small flowers.',
  },
  Laurales: {
    es: 'Orden del laurel, el peumo, el boldo y el palto. Sus hojas suelen ser aromáticas, con aceites esenciales.',
    en: 'Order of the bay laurel, peumo, boldo and avocado. Their leaves are usually aromatic, with essential oils.',
  },
  Proteales: {
    es: 'Orden del avellano chileno, el notro y el radal, y también de los plátanos orientales. Muchas tienen flores vistosas en forma de tubo.',
    en: 'Order of the Chilean hazel, the firebush (notro) and radal, and also plane trees. Many have showy, tube-shaped flowers.',
  },
  Fabales: {
    es: 'Orden de las leguminosas, cuyos frutos son vainas como las de porotos y arvejas. Incluye acacias, aromos y el pilo, y también al quillay.',
    en: 'Order of legumes, whose fruits are pods like those of beans and peas. It includes acacias, wattles and pilo, and also the soapbark tree (quillay).',
  },
  Oxalidales: {
    es: 'Orden del maqui, el ulmo, la patagua y las vinagrillas. En Chile reúne varios árboles nativos del bosque templado.',
    en: 'Order of maqui, ulmo, patagua and wood sorrels. In Chile it includes several native trees of the temperate forest.',
  },
  Ranunculales: {
    es: 'Orden de los ranúnculos, las amapolas y el calafate. Es un grupo antiguo de plantas con flor; muchas producen sustancias amargas o tóxicas.',
    en: 'Order of buttercups, poppies and the calafate. It is an old group of flowering plants; many produce bitter or toxic substances.',
  },
  Malpighiales: {
    es: 'Orden enorme y variado que reúne a los álamos, los sauces, las violetas y el lilén. Es uno de los grupos de plantas con flor con más especies.',
    en: 'A huge, varied order that includes poplars, willows, violets and the lilén. It is one of the flowering plant groups with the most species.',
  },
  Poales: {
    es: 'Orden de los pastos, los cereales y las bromelias: plantas de hojas largas y angostas, como la cortadera y el chupón.',
    en: 'Order of grasses, cereals and bromeliads: plants with long, narrow leaves, such as pampas grass and the chupón.',
  },
  Magnoliales: {
    es: 'Orden de las magnolias y el tulipero: plantas con flor muy antiguas, de flores grandes y vistosas.',
    en: 'Order of magnolias and the tulip tree: very ancient flowering plants with large, showy flowers.',
  },
  Rosales: {
    es: 'Orden de las rosas, los manzanos, los cerezos, los olmos y las higueras. Muchas especies dan frutos comestibles.',
    en: 'Order of roses, apple and cherry trees, elms and figs. Many species bear edible fruit.',
  },
  Lamiales: {
    es: 'Orden de la menta, la lavanda, el olivo y el fresno. Muchas tienen flores con forma de tubo o de boca.',
    en: 'Order of mint, lavender, olive and ash. Many have tube- or mouth-shaped flowers.',
  },
  Berberidopsidales: {
    es: 'Orden pequeño y antiguo, propio de bosques del sur de Chile y de Australia. Reúne muy pocas especies, como el aceitunillo y el michay rojo.',
    en: 'A small, ancient order from the forests of southern Chile and Australia. It has very few species, such as the aceitunillo and the coral plant (michay rojo).',
  },
  Vitales: {
    es: 'Orden de la vid y sus parientes: plantas trepadoras que se sujetan con zarcillos, como el voqui colorado.',
    en: 'Order of the grapevine and its relatives: climbing plants that hold on with tendrils, such as the voqui colorado.',
  },
  Liliales: {
    es: 'Orden de los lirios y los tulipanes: plantas de flores vistosas con seis piezas. Incluye al copihue, la flor nacional de Chile.',
    en: 'Order of lilies and tulips: plants with showy flowers made of six parts. It includes the copihue, Chile\'s national flower.',
  },
  Asparagales: {
    es: 'Orden de las orquídeas, los ajos y los espárragos, y de flores como la calle-calle.',
    en: 'Order of orchids, garlic and asparagus, and of flowers such as the calle-calle.',
  },
  Polypodiales: {
    es: 'El orden más grande de helechos: incluye a la mayoría de los helechos que conocemos.',
    en: 'The largest order of ferns: it includes most of the ferns we know.',
  },
  Celastrales: {
    es: 'Orden de árboles y arbustos como el maitén. Muchos tienen semillas con una cubierta de color (arilo) que atrae a las aves.',
    en: 'Order of trees and shrubs such as the maitén. Many have seeds with a colourful coat (aril) that attracts birds.',
  },
  Apiales: {
    es: 'Orden de la zanahoria, el perejil y la hiedra. Sus flores suelen agruparse en forma de paraguas (umbelas).',
    en: 'Order of carrot, parsley and ivy. Their flowers are usually grouped in umbrella shapes (umbels).',
  },
  Ericales: {
    es: 'Orden muy variado: incluye el té y las camelias, los arándanos, el kiwi y las prímulas.',
    en: 'A very varied order: it includes tea and camellias, blueberries, kiwi and primroses.',
  },
  Dipsacales: {
    es: 'Orden de las madreselvas, el sauco y los viburnos como el copo de nieve. Suelen tener hojas opuestas y flores en grupos.',
    en: 'Order of honeysuckles, elder and viburnums such as the snowball bush. They usually have opposite leaves and clustered flowers.',
  },

  // ── Familia ──────────────────────────────────────────────────────────────
  Myrtaceae: {
    es: 'Familia de los arrayanes, las lumas, los eucaliptos y las guayabas. Sus hojas suelen tener puntitos de aceite que dan aroma al frotarlas.',
    en: 'Family of myrtles, lumas, eucalyptus and guavas. Their leaves usually have tiny oil dots that release a scent when rubbed.',
  },
  Nothofagaceae: {
    es: 'Familia de los robles del sur: coigües, raulíes, robles y lengas. Solo crecen en el hemisferio sur, en Sudamérica y Oceanía.',
    en: 'Family of the southern beeches: coigüe, raulí, roble and lenga. They grow only in the southern hemisphere, in South America and Oceania.',
  },
  Proteaceae: {
    es: 'Familia del avellano chileno, el notro y la macadamia. Es muy antigua y vive casi solo en el hemisferio sur.',
    en: 'Family of the Chilean hazel, the firebush (notro) and macadamia. It is very ancient and lives almost only in the southern hemisphere.',
  },
  Fabaceae: {
    es: 'Familia de las leguminosas: porotos, arvejas, acacias y aromos. Sus frutos son vainas, y muchas enriquecen el suelo con nitrógeno.',
    en: 'The legume family: beans, peas, acacias and wattles. Their fruits are pods, and many enrich the soil with nitrogen.',
  },
  Sapindaceae: {
    es: 'Familia de los arces, el castaño de Indias y el lichi. Los arces se reconocen por sus frutos con «alas» que giran al caer.',
    en: 'Family of maples, horse chestnut and lychee. Maples are known for their winged fruits that spin as they fall.',
  },
  Cupressaceae: {
    es: 'Familia de los cipreses, el alerce y las secuoyas: coníferas de hojas pequeñas como escamas. Incluye algunos de los árboles más grandes y longevos del mundo.',
    en: 'Family of cypresses, the alerce and sequoias: conifers with small scale-like leaves. It includes some of the largest and oldest trees in the world.',
  },
  Taxodiaceae: {
    es: 'Nombre antiguo de un grupo de coníferas como la metasecuoya. Hoy se incluyen dentro de la familia de los cipreses (Cupressaceae).',
    en: 'Old name for a group of conifers such as the dawn redwood. Today they are part of the cypress family (Cupressaceae).',
  },
  Podocarpaceae: {
    es: 'Familia de los mañíos: coníferas del hemisferio sur cuyas semillas suelen tener una base carnosa y de color, parecida a un fruto.',
    en: 'Family of podocarps (mañíos): southern hemisphere conifers whose seeds usually sit on a fleshy, colourful base that looks like a fruit.',
  },
  Pinaceae: {
    es: 'Familia de los pinos, los cedros y los abetos. Sus semillas se forman en piñas leñosas y sus hojas son agujas.',
    en: 'Family of pines, cedars and firs. Their seeds form in woody cones and their leaves are needles.',
  },
  Araucariaceae: {
    es: 'Familia de las araucarias: coníferas muy antiguas del hemisferio sur. La araucaria chilena (pehuén) da piñones comestibles.',
    en: 'Family of monkey puzzles: very ancient southern hemisphere conifers. The Chilean monkey puzzle (pehuén) produces edible pine nuts.',
  },
  Taxaceae: {
    es: 'Familia de los tejos: coníferas cuyas semillas se rodean de una cubierta roja y carnosa. Casi toda la planta es tóxica.',
    en: 'Family of yews: conifers whose seeds are wrapped in a red, fleshy coat. Almost the whole plant is toxic.',
  },
  Fagaceae: {
    es: 'Familia de los robles europeos, las hayas y los castaños. Sus frutos son nueces, como las bellotas.',
    en: 'Family of European oaks, beeches and chestnuts. Their fruits are nuts, such as acorns.',
  },
  Betulaceae: {
    es: 'Familia de los abedules, los alisos y los avellanos europeos. Sus flores masculinas cuelgan como «gusanitos» (amentos).',
    en: 'Family of birches, alders and hazels. Their male flowers hang like little catkins.',
  },
  Juglandaceae: {
    es: 'Familia de los nogales: árboles cuyo fruto es la nuez.',
    en: 'Walnut family: trees whose fruit is the walnut.',
  },
  Elaeocarpaceae: {
    es: 'Familia del maqui y la patagua, árboles y arbustos de zonas templadas y tropicales. El maqui da bayas negras comestibles.',
    en: 'Family of maqui and patagua, trees and shrubs of temperate and tropical regions. The maqui bears edible black berries.',
  },
  Cunoniaceae: {
    es: 'Familia del ulmo y el tineo, árboles del hemisferio sur. La flor del ulmo da una miel muy apreciada.',
    en: 'Family of ulmo and tineo, southern hemisphere trees. Ulmo flowers produce a highly prized honey.',
  },
  Salicaceae: {
    es: 'Familia de los sauces, los álamos y el lilén. Muchas crecen rápido y les gustan los suelos húmedos.',
    en: 'Family of willows, poplars and the lilén. Many grow fast and like damp soil.',
  },
  Berberidaceae: {
    es: 'Familia del calafate y el michay: arbustos espinosos de flores amarillas y bayas azul oscuro.',
    en: 'Family of calafate and michay: thorny shrubs with yellow flowers and dark blue berries.',
  },
  Lardizabalaceae: {
    es: 'Familia de enredaderas como el coile y el voqui blanco. Casi todas viven en Asia; en Chile hay solo dos especies.',
    en: 'Family of climbers such as the coile and the voqui blanco. Almost all live in Asia; Chile has only two species.',
  },
  Lauraceae: {
    es: 'Familia del laurel, el palto, el peumo y la canela. Sus hojas y cortezas suelen ser aromáticas.',
    en: 'Family of bay laurel, avocado, peumo and cinnamon. Their leaves and bark are usually aromatic.',
  },
  Monimiaceae: {
    es: 'Familia del boldo: árboles y arbustos de hojas muy aromáticas, usadas en infusiones.',
    en: 'Family of boldo: trees and shrubs with very aromatic leaves, used for herbal tea.',
  },
  Atherospermataceae: {
    es: 'Familia del laurel chileno y la tepa: árboles de hojas aromáticas del hemisferio sur.',
    en: 'Family of the Chilean laurel and tepa: southern hemisphere trees with aromatic leaves.',
  },
  Gomortegaceae: {
    es: 'Familia con una sola especie en el mundo: el queule, árbol exclusivo de Chile y en peligro de extinción.',
    en: 'A family with a single species in the world: the queule, a tree found only in Chile and endangered.',
  },
  Winteraceae: {
    es: 'Familia del canelo, árbol sagrado del pueblo mapuche. Es un grupo muy antiguo de plantas con flor.',
    en: 'Family of the canelo (winter\'s bark), a sacred tree of the Mapuche people. It is a very ancient group of flowering plants.',
  },
  Magnoliaceae: {
    es: 'Familia de las magnolias y el tulipero: árboles de flores grandes, de un linaje muy antiguo.',
    en: 'Family of magnolias and the tulip tree: trees with large flowers, from a very ancient lineage.',
  },
  Anacardiaceae: {
    es: 'Familia del mango, el pistacho, el litre y el molle. Muchas tienen resinas; el litre puede causar alergias en la piel.',
    en: 'Family of mango, pistachio, litre and Peruvian pepper. Many contain resins; litre can cause skin allergies.',
  },
  Aextoxicaceae: {
    es: 'Familia con una sola especie en el mundo: el aceitunillo, árbol exclusivo de los bosques del sur de Sudamérica.',
    en: 'A family with a single species in the world: the aceitunillo, a tree found only in the forests of southern South America.',
  },
  Vitaceae: {
    es: 'Familia de la vid y sus parientes trepadores, que se sujetan con zarcillos.',
    en: 'Family of the grapevine and its climbing relatives, which hold on with tendrils.',
  },
  Poaceae: {
    es: 'Familia de los pastos y los cereales: trigo, maíz, arroz, bambú y cortadera.',
    en: 'Family of grasses and cereals: wheat, maize, rice, bamboo and pampas grass.',
  },
  Onagraceae: {
    es: 'Familia de las fucsias, como el chilco, de flores colgantes que atraen picaflores.',
    en: 'Family of fuchsias, such as the chilco, with hanging flowers that attract hummingbirds.',
  },
  Bromeliaceae: {
    es: 'Familia de las bromelias y la piña: plantas de hojas en roseta, a menudo con espinas, como el chupón.',
    en: 'Family of bromeliads and pineapple: plants with leaves in a rosette, often spiny, like the chupón.',
  },
  Philesiaceae: {
    es: 'Familia del copihue y el coicopihue: enredaderas de flores colgantes con forma de campana, propias del sur de Chile.',
    en: 'Family of the copihue and coicopihue: climbers with hanging, bell-shaped flowers, native to southern Chile.',
  },
  Iridaceae: {
    es: 'Familia de los lirios y los gladiolos; incluye a la calle-calle, de flores blancas.',
    en: 'Family of irises and gladioli; it includes the calle-calle, with white flowers.',
  },
  Dicksoniaceae: {
    es: 'Familia de helechos de gran tamaño, algunos con forma de árbol. Incluye a la palmita.',
    en: 'Family of large ferns, some shaped like trees. It includes the palmita.',
  },
  Celastraceae: {
    es: 'Familia del maitén y el bonetero: árboles y arbustos de semillas con una cubierta de color.',
    en: 'Family of the maitén and spindle trees: trees and shrubs whose seeds have a colourful coat.',
  },
  Quillajaceae: {
    es: 'Familia con muy pocas especies; la más conocida es el quillay, cuya corteza hace espuma con el agua y se usaba como jabón.',
    en: 'A family with very few species; the best known is the quillay, whose bark foams in water and was used as soap.',
  },
  Araliaceae: {
    es: 'Familia de la hiedra y el ginseng; en Chile incluye al treumún.',
    en: 'Family of ivy and ginseng; in Chile it includes the treumún.',
  },
  Rhamnaceae: {
    es: 'Familia de árboles y arbustos de frutos pequeños, a menudo con espinas; varias especies se usan como plantas medicinales.',
    en: 'Family of trees and shrubs with small fruits, often thorny; several species are used as medicinal plants.',
  },
  Verbenaceae: {
    es: 'Familia de la verbena, el cedrón y el huayún. Sus flores suelen ser pequeñas y en racimos.',
    en: 'Family of verbena, lemon verbena and the huayún. Their flowers are usually small and in clusters.',
  },
  Theaceae: {
    es: 'Familia del té y las camelias: arbustos de hojas brillantes y flores grandes.',
    en: 'Family of tea and camellias: shrubs with glossy leaves and large flowers.',
  },
  Oleaceae: {
    es: 'Familia del olivo, el fresno, el jazmín y la lila.',
    en: 'Family of olive, ash, jasmine and lilac.',
  },
  Ulmaceae: {
    es: 'Familia de los olmos: árboles de hojas asimétricas en la base y frutos con un ala redonda.',
    en: 'Elm family: trees with leaves that are uneven at the base and fruits with a round wing.',
  },
  Adoxaceae: {
    es: 'Familia del sauco y los viburnos, como el copo de nieve, de flores blancas en grupos.',
    en: 'Family of elder and viburnums, such as the snowball bush, with clustered white flowers.',
  },
};

// Las fichas escriben los nombres con distintas mayúsculas o tildes: se comparan sin ellas.
const normalizar = (texto: string) => texto.trim().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const INDICE = new Map(Object.entries(GLOSARIO_TAXONES).map(([nombre, explicacion]) => [normalizar(nombre), explicacion]));

/** Explicación simple de un grupo taxonómico, o null si todavía no tiene. */
export function explicarTaxon(nombre: string | undefined, idioma: string): string | null {
  if (!nombre) return null;
  const explicacion = INDICE.get(normalizar(nombre));
  if (!explicacion) return null;
  return idioma.startsWith('en') ? explicacion.en : explicacion.es;
}

/** true si dos nombres de grupo son el mismo, ignorando mayúsculas y tildes. */
export function mismoTaxon(a: string | undefined, b: string | undefined): boolean {
  return Boolean(a && b) && normalizar(a as string) === normalizar(b as string);
}
