import { useTranslation } from 'react-i18next';
export default function ImageCarousel({ images }: { images: string[] }) {
  const { t } = useTranslation();
  if (!images.length) return null;
  return <div role="region" aria-label={t('app.general.imagenes')} tabIndex={0} className="mx-auto my-8 flex w-full snap-x snap-mandatory gap-3 overflow-x-auto rounded-2xl focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-bosque-700 sm:w-3/4">
    {images.map((imagen, indice) => <img key={`${imagen}-${indice}`} src={imagen} alt="" loading="lazy" className="h-auto max-h-[480px] w-full shrink-0 snap-center object-cover" />)}
  </div>;
}
