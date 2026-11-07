import { useContext } from "react";
import TotemContext from "../../context/totem/TotemProvaider"; 

const useTotem = () => {
    const value = useContext(TotemContext);
    if (!value) throw new Error('Falta el proveedor TotemContext');
    return value;}   

export default useTotem; 