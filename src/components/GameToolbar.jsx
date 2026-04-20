import { useAuth } from '../context/AuthContext.jsx';

function GameToolbar({ title, timerLabel, message, onSave, onReset, onDelete, canDelete, saving }) {
  const { user } = useAuth();

  return (
    <section className="toolbar">
      <div>
        <h2>{title}</h2>
        <p className="timer">Time: {timerLabel}</p>
      </div>

      <div className="toolbar-buttons">
        {user && <button type="button" onClick={onSave} disabled={saving}>Save Progress</button>}
        {user && <button type="button" onClick={onReset} disabled={saving}>Reset Game</button>}
        {canDelete && <button type="button" className="danger-button" onClick={onDelete}>Delete</button>}
      </div>

      {message && <p className="message">{message}</p>}
    </section>
  );
}

export default GameToolbar;
