/** Shows the message of `useToast` at the bottom of the screen. */
const Toast = ({ message }) => (
  <div className="toast-place" role="status">{message && <p className={message.bad ? 'toast toast-bad' : 'toast'}>{message.text}{message.undo && <button type="button" onClick={message.undo}>Undo</button>}</p>}</div>
);

export default Toast;
