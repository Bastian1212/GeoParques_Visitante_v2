
import { Link } from 'react-router-dom'

const CoverImage = ({ title, src, slug }: { title: string; src?: string; slug?: string }) => {
    const image = (
        <img
          src={src}
          alt={`Cover Image for ${title}`}
          className={`shadow-xs w-full rounded-md ${slug ? 'hover:shadow-lg transition-shadow duration-200' : ''}`}
          width={1300}
          height={630}
        />
      )
      return (
        <div className="sm:mx-0">
          {slug ? (
            <Link to={`/posts/${slug}`} aria-label={title}>
              {image}
            </Link>
          ) : (
            image
          )}
        </div>
      )
}

export default CoverImage