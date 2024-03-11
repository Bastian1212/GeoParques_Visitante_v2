// utils.js
export function formateoFecha(fechaInicio) {
    const date = new Date(fechaInicio);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    const month = monthNames[date.getMonth()];
    const day = date.getDate() + 1 ;
  
  return { month, day };
}