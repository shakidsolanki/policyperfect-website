import Picture from './Picture';

/** The picture that stands for an insurance. Decorative, so it is hidden from screen readers. Only the stage needs the large file. */
const Art = ({ name, photo, eager = false, large = false }) => (
  <Picture className={photo ? 'art art-photo' : 'art'} src={photo || `/icons/${large ? '' : 'small/'}${name}.webp`} width="560" height="420" loading={eager ? 'eager' : 'lazy'} decoding="async" />
);

export default Art;
