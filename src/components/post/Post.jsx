import React from 'react'
import { Link } from 'react-router-dom'
import Avantar from './Avantar'
import CoverImage from './CoverImage'
import jardin from '../../assets/jardin2.jpg'
const Post = () => {
  return (
    <div className=' bg-white container mx-auto px-5'>
         <h2 className="text-2xl md:text-4xl font-bold tracking-tight md:tracking-tighter leading-tight mb-20 mt-8">
            <Link href="/" className="hover:underline">
                Blog
            </Link>
            .
        </h2>

        <article className="mb-32">
            <header>
                <title>{"hola"}</title>
                {/* <meta property="og:image" content={} /> */}
            </header>

            
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter leading-tight md:leading-none mb-12 text-center md:text-left">
            {"titulo prueba"}
            </h1>
            <div className="hidden md:block md:mb-12">
                <Avantar name={"Bastian Villanueva Meza"} picture={null} />
            </div>

            <div className="mb-8 md:mb-16 sm:mx-0">
                <CoverImage title={"jardin botanico uach "} src={jardin} />
            </div>

            <div className="max-w-2xl mx-auto">
                <div className="block md:hidden mb-6">
                    <Avantar name={"Bastian Villanueva Meza"} picture={null} />
                </div>
                <div className="mb-6 text-lg">
                    {/* <DateFormatter dateString={date} /> */}
                </div>
            </div>

        </article>
    </div>
  )
}

export default Post