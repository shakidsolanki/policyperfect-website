import Stage from './Stage';
import Words from './Words';

/** The light band on top of a page: title and text, with a picture or a form beside them. */
const PageHead = ({ title, children, art, photo, form }) => {
  const picture = (art || photo) && <Stage key={art} name={art} photo={photo} />;
  return (
    <div className={form ? 'page-head page-head-form' : 'page-head'}>
      <div className="wrap">
        <div className="page-head-main">
          <h1><Words>{title}</Words></h1>
          <div className="page-head-text">{children}</div>
          {form && picture}
        </div>
        {form ?? picture}
      </div>
    </div>
  );
};

export default PageHead;
