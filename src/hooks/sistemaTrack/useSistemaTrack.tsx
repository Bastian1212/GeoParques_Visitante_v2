import { useContext } from "react";
import SistemaTrackContext from "../../context/sistemaTrack/SistemaTrackProvaider";

const useSistemaTrack = () => {
    const value = useContext(SistemaTrackContext);
    if (!value) throw new Error('Falta el proveedor SistemaTrackContext');
    return value;
}

export default useSistemaTrack;