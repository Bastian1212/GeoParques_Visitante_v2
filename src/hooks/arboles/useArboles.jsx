import { useContext } from "react";
import ArbolesContext from "../../context/arboles/ArbolesProvaider";

const useArboles = () => {
    return useContext(ArbolesContext)
}

export default useArboles;