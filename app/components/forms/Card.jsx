import { cardCls } from './styles.js';

/** Card blanca para agrupar un bloque de formulario. */
export default function Card({ as: Tag = 'div', className = '', children, ...rest }) {
  return <Tag className={`${cardCls} ${className}`} {...rest}>{children}</Tag>;
}
