import React, { useEffect, useState } from 'react'
import { Link , useParams} from 'react-router-dom'
import clienteAxiosBackVisitante from '../../config/clienteAxiosBackVisitante'
import Avantar from './Avantar'
import CoverImage from './CoverImage'
import jardin from '../../assets/jardin2.jpg'
import DateFormatter from './DateFormatter'
import PostBody from './PostBody'


const Post = () => {

    const  [post, setPost] = useState({})
    const {id} = useParams()



    const getPost = async () => {
        try {
            const { data } = await clienteAxiosBackVisitante(`/info-vista-inicial/tarjeta-inicial-id/${id}`);
            setPost(data.data);
            console.log(data.data)
           
        } catch (error) {
            console.log(error);
        }
    }


    useEffect(() => {
        getPost()
    
 

        
    }
    , [])




  return (
    <div className=' container mx-auto px-5'>
         <h2 className="text-2xl md:text-4xl font-bold tracking-tight md:tracking-tighter leading-tight mb-20 mt-8 text-black">
            <Link to="/" className="hover:underline">
                Geo-Blog
            </Link>
            .
        </h2>

        <article className="mb-32">
            <header>
                <title>{"hola"}</title>
                {/* <meta property="og:image" content={} /> */}
            </header>

            
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter leading-tight md:leading-none mb-12 text-center md:text-left text-black">
            {post ? post.titulo : "Cargando..."}
            </h1>
            <div className="hidden md:block md:mb-12">
                <Avantar name={post.autorTarjeta} picture={"http://geoparques.robleaustral.cl/api/image/villanueva-bastian.jpg"} />
            </div>

            <div className="mb-8 md:mb-16 sm:mx-0">
                <CoverImage title={"imagen"} src={post.urlImagen} />
            </div>

            <div className="max-w-2xl mx-auto">
                <div className="block md:hidden mb-6">
                    <Avantar name={post.autorTarjeta} picture={"http://geoparques.robleaustral.cl/api/image/villanueva-bastian.jpg"} />
                </div>
                <div className="mb-6 text-lg text-black">
                    <DateFormatter dateString={"18/05/2024"} />
                </div>

                <div className="mb-6 text-lg text-black">
                    <PostBody content={post.contenido} />


                   
                </div>
            </div>

        </article>
    </div>
  )
}

export default Post