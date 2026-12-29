import { useEffect, useState } from 'react';
import { CLOUD, fetchPicture } from '../lib/liveContent';

/** An image that may be a file of the website or a picture uploaded in the admin panel. */
const Picture = ({ src, alt = '', ...rest }) => {
  const uploaded = src.startsWith(CLOUD);
  const [loaded, setLoaded] = useState({});

  useEffect(() => {
    if (!uploaded) return undefined;
    let wanted = true;
    fetchPicture(src)
      .then((data) => wanted && data.startsWith('data:image/') && setLoaded({ src, data }))
      .catch((error) => console.error(error));
    return () => { wanted = false; };
  }, [src, uploaded]);

  const ready = uploaded ? loaded.src === src && loaded.data : src;
  return <img {...rest} src={ready || undefined} alt={alt} />;
};

export default Picture;
