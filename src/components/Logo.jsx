import Picture from './Picture';
import { site } from '../data/site';

// Saved settings name the PNG. The page shows the same logo as a drawing, which is sharp on every screen.
const OUR_LOGO = '/logo.png';
const SHARP_LOGO = '/logo.svg';

const Logo = (props) => <Picture src={site.logo === OUR_LOGO ? SHARP_LOGO : site.logo} width="190" height="40" {...props} />;

export default Logo;
