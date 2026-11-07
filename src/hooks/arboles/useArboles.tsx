import { useContext } from "react";
import ArbolesContext from "../../context/arboles/ArbolesProvaider";

const useArboles = () => {
    const value = useContext(ArbolesContext);
    if (!value) throw new Error('Falta el proveedor ArbolesContext');
    return value;}

export default useArboles;