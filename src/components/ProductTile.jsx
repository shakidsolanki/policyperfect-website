import { Link } from 'react-router-dom';
import Art from './Art';

const ProductTile = ({ product, to = `/${product.slug}` }) => (
  <Link className="tile" to={to}>
    <Art name={product.icon} photo={product.photo} />
    <strong>{product.name}</strong>
  </Link>
);

export default ProductTile;
