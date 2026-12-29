import markdownStyles from './markdown-styles.module.css';
// El administrador guarda algunos saltos de línea como <br>. Todo lo demás se muestra como texto, nunca como HTML.
const conSaltos = (texto: string) => texto.replace(/\s*<br\s*\/?>[ \t]*/gi, '\n');

export default function PostBody({ content = '' }: { content?: string }) {
  return <div className="mx-auto max-w-2xl"><div className={`${markdownStyles.markdown} whitespace-pre-wrap`}>{conSaltos(content)}</div></div>;
}
