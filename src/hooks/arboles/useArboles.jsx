import { useContext } from "react";
import ArbolesContext from "../../context/Arboles/ArbolesProvaider";

const useArboles = () => {
    return useContext(ArbolesContext)
}

export default useArboles;