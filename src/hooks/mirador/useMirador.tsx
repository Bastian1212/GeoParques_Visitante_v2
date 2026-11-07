import { useContext } from "react";
import MiradorContext from "../../context/mirador/MiradorProvaider";

const useMirador = () => {
  const value = useContext(MiradorContext);
    if (!value) throw new Error('Falta el proveedor MiradorContext');
    return value;
}

export default useMirador;
