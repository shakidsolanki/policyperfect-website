import { useEffect, useRef } from 'react';

/** A question before something is taken away. Cancel comes first, so pressing Enter by mistake does no harm. */
const Ask = ({ question, note, yes, onYes, onNo }) => {
  const dialog = useRef(null);
  useEffect(() => { dialog.current.showModal(); }, []);
  return (
    <dialog ref={dialog} className="ask" aria-labelledby="ask-title" onCancel={(event) => { event.preventDefault(); onNo(); }}>
      <h2 id="ask-title">{question}</h2>
      {note && <p>{note}</p>}
      <div className="row">
        <button type="button" className="button button-plain" onClick={onNo}>Cancel</button>
        <button type="button" className="button button-danger" onClick={onYes}>{yes}</button>
      </div>
    </dialog>
  );
};

export default Ask;
