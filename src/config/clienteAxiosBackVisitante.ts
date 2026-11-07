import axios from "axios"

const clienteAxiosBackVisitante = axios.create({
    baseURL : `${import.meta.env.VITE_BACKEND_URL3}/api-geo-info`
})


export default clienteAxiosBackVisitante;