import { useContext } from "react";
import TotemContext from "../../context/totem/TotemProvaider"; 

const useTotem = () => {
    return useContext(TotemContext)
}   

export default useTotem; 