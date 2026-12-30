import { useTranslation } from 'react-i18next';

/** Timbre con la fecha de envío: cae sobre la estampilla cuando la opinión ya se mandó. */
export default function Matasellos({ fecha }: { fecha: Date }) {
  const { i18n } = useTranslation();
  const mes = fecha.toLocaleDateString(i18n.language, { month: 'short' }).replace('.', '').toUpperCase();
  return (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.5" className="matasellos absolute -bottom-[26%] -left-[34%] w-[82%] max-[359px]:left-[4%]">
      <circle cx="50" cy="50" r="47" fill="var(--color-ambar)" />
      <circle cx="50" cy="50" r="39" strokeWidth="1.5" />
      <g fill="currentColor" stroke="none" textAnchor="middle" className="font-display font-extrabold font-stretch-75%">
        <text x="50" y="50" fontSize="25">{fecha.getDate()} {mes}</text>
        <text x="50" y="70" fontSize="18">{fecha.getFullYear()}</text>
      </g>
    </svg>
  );
}
