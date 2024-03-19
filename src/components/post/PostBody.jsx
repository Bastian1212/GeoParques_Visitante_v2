import markdownStyles from './markdown-styles.module.css';

function PostBody(props) {
  return (
    <div className="max-w-2xl mx-auto">
      <div
        className={markdownStyles['markdown']}
        dangerouslySetInnerHTML={{ __html: props.content }}
      />
    </div>
  );
}

export default PostBody;