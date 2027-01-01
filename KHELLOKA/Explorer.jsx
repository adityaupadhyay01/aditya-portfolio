import { useEffect, useRef, useState } from 'react';
import Pixel from './Pixel.jsx';
import { ROOMS, ROOM_CONTENT } from '../src/content/rooms.js';
import { sfx } from './sound.js';

const FOLDER = ['XXXX.....', 'XXXXXXXXX', 'X.......X', 'X.......X', 'X.......X', 'XXXXXXXXX'];
const CLOSE = ['X.....X', '.X...X.', '..X.X..', '...X...', '..X.X..', '.X...X.', 'X.....X'];

/* Anything in khelified opens the explorer through this event, so the hero,
   the window prompt and the dock do not need to share state. */
export const openExplorer = key => window.dispatchEvent(new CustomEvent('kf:explore', { detail: key || null }));

/* The rooms, khelified's way: a retro file explorer. Same data as the
   documentary's rooms (content/rooms.js), so content is written once and
   shows up in both - but the visitor never leaves /khelified. */
export default function Explorer() {
  const keys = Object.keys(ROOMS);
  const [open, setOpen] = useState(false);
  const [room, setRoom] = useState(keys[0]);
  const [tab, setTab] = useState(ROOMS[keys[0]].tabs[0][0]);
  const dialogRef = useRef(null);
  const opener = useRef(null);

  function pick(key) {
    setRoom(key);
    setTab(ROOMS[key].tabs[0][0]);
  }

  useEffect(() => {
    const onOpen = e => {
      opener.current = document.activeElement;
      pick(e.detail && ROOMS[e.detail] ? e.detail : keys[0]);
      setOpen(true);
    };
    window.addEventListener('kf:explore', onOpen);
    return () => window.removeEventListener('kf:explore', onOpen);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* <dialog>.showModal() gives the focus trap, Escape and the inert page for free */
  useEffect(() => {
    const d = dialogRef.current;
    if (open && !d.open) { d.showModal(); sfx('open'); }
    if (!open && d.open) d.close();
  }, [open]);

  function onClosed() {
    setOpen(false);
    const back = opener.current;
    opener.current = null;
    if (back && document.contains(back)) back.focus({ preventScroll: true });
  }

  const current = ROOMS[room];
  const entries = ROOM_CONTENT[room + '/' + tab] || [];
  const tabLabel = current.tabs.find(t => t[0] === tab)?.[1];

  return (
    <dialog className="kf-explorer kf-box-pixel" ref={dialogRef} onClose={onClosed}
            onClick={e => { if (e.target === dialogRef.current) dialogRef.current.close(); }}
            aria-labelledby="kf-explorer-title">
      <div className="kf-window-bar">
        <span className="kf-window-label" id="kf-explorer-title">C:/adithegreat/{room}/{tab}</span>
        <button type="button" className="kf-window-close" aria-label="Close" onClick={() => dialogRef.current.close()}>
          <Pixel rows={CLOSE} size={2} />
        </button>
      </div>

      <div className="kf-explorer-body">
        <ul className="kf-folders" aria-label="Folders">
          {keys.map(key => (
            <li key={key}>
              <button type="button" className="kf-folder" aria-current={key === room ? 'true' : undefined}
                      onClick={() => { sfx('blip'); pick(key); }}>
                <Pixel rows={FOLDER} size={3} />
                {ROOMS[key].title}
              </button>
            </li>
          ))}
        </ul>

        <div className="kf-files">
          <div className="kf-file-tabs" role="tablist" aria-label={current.title}>
            {current.tabs.map(([id, label]) => (
              <button key={id} type="button" role="tab" className="kf-file-tab"
                      aria-selected={id === tab} onClick={() => { sfx('blip'); setTab(id); }}>
                {label}
              </button>
            ))}
          </div>

          {current.meta && <p className="kf-file-meta">{current.meta}</p>}

          <div className="kf-file-list" role="tabpanel" aria-label={tabLabel}>
            {entries.length === 0 && (
              <p className="kf-file-empty">This folder is empty.<br />0 items.</p>
            )}
            {entries.map((e, i) => {
              const inner = (
                <>
                  {e.meta && <span className="kf-file-date">{e.meta}</span>}
                  <strong>{e.title}</strong>
                  {e.desc && <span>{e.desc}</span>}
                  {e.tags && e.tags.length > 0 && <span className="kf-file-tags">{e.tags.join(' · ')}</span>}
                </>
              );
              return e.link
                ? <a key={i} className="kf-file" href={e.link} target="_blank" rel="noopener noreferrer">{inner}</a>
                : <div key={i} className="kf-file">{inner}</div>;
            })}
          </div>
        </div>
      </div>
    </dialog>
  );
}
