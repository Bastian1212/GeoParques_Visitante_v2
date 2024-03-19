import { parseISO, format } from 'date-fns';

function DateFormatter(props) {
  // Convertir la fecha al formato ISO 8601
  var [day, month, year] = props.dateString.split("/");
  var isoDateString = `${year}-${month}-${day}`;

  var date = parseISO(isoDateString);
  return <time dateTime={props.dateString}>{format(date, 'LLLL	d, yyyy')}</time>;
}

export default DateFormatter;