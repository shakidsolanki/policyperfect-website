import Picture from './Picture';

/** Keep the original for full-size animations and all uploaded photos. */
const Art = ({ name, photo, eager = false, full = false, sizes = '96px' }) => {
  const small = !photo && !full && import.meta.env.PROD;
  return (
    <Picture className={photo ? 'art art-photo' : 'art'} src={photo || `/icons/${name}.webp`}
      srcSet={small ? `/small-icons/${name}.webp 192w, /icons/${name}.webp 560w` : undefined}
      sizes={small ? sizes : undefined}
      width="560" height="420" loading={eager ? 'eager' : 'lazy'} decoding="async" />
  );
};

export default Art;
