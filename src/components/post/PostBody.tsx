import markdownStyles from './markdown-styles.module.css';
export default function PostBody({ content = '' }: { content?: string }) {
  return <div className="mx-auto max-w-2xl"><div className={`${markdownStyles.markdown} whitespace-pre-wrap`}>{content}</div></div>;
}
