import { Link } from 'react-router-dom';
import { preloadPage } from '../routes';

/** A link that starts loading its page on hover, touch or keyboard focus. */
const PageLink = ({ to, ...rest }) => {
    const preload = () => preloadPage(to.split('?')[0]);
    return <Link to={to} onPointerEnter={preload} onFocus={preload} {...rest} />;
};

export default PageLink;
