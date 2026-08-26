import { CELLS, OFFICE } from './data';
import { CameraMode } from './PlayerControls';
import { CLIP_MAX, ClipState } from './ClippingPlanes';

const HINTS: Record<CameraMode, string> = {
  walk: 'Cliquer-glisser = regarder · ZQSD/WASD = avancer · Maj = courir',
  fly: 'Cliquer-glisser = regarder · ZQSD/WASD = avancer · Espace/Ctrl = monter/descendre',
  orbit: 'Glisser = orbiter · Molette = zoomer · Clic droit ou Maj+glisser = déplacer le centre',
};

interface HudProps {
  started: boolean;
  onReopen: () => void;
  mode: CameraMode;
  onModeChange: (m: CameraMode) => void;
  clip: ClipState;
  onClipChange: (c: ClipState) => void;
}

export default function Hud({ started, onReopen, mode, onModeChange, clip, onClipChange }: HudProps) {
  return (
    <>
      <div className="hud-mode-bar">
        {(['walk', 'fly', 'orbit'] as CameraMode[]).map((m) => (
          <button key={m} className={`mode-btn ${mode === m ? 'active' : ''}`} onClick={() => onModeChange(m)}>
            {m === 'walk' ? '🚶 Marche' : m === 'fly' ? '🕊️ Vol' : '🧊 Maquette'}
          </button>
        ))}
      </div>

      {mode === 'orbit' && (
        <div className="hud-section-panel">
          <div className="section-title">Coupes (mode maquette)</div>
          <label className="section-row">
            <input type="checkbox" checked={clip.xOn} onChange={(e) => onClipChange({ ...clip, xOn: e.target.checked })} />
            <span>Coupe X</span>
            <input
              type="range"
              min={0}
              max={CLIP_MAX.x}
              value={clip.xVal}
              onChange={(e) => onClipChange({ ...clip, xVal: Number(e.target.value) })}
            />
          </label>
          <label className="section-row">
            <input type="checkbox" checked={clip.yOn} onChange={(e) => onClipChange({ ...clip, yOn: e.target.checked })} />
            <span>Coupe H</span>
            <input
              type="range"
              min={0}
              max={CLIP_MAX.y}
              value={clip.yVal}
              onChange={(e) => onClipChange({ ...clip, yVal: Number(e.target.value) })}
            />
          </label>
          <label className="section-row">
            <input type="checkbox" checked={clip.zOn} onChange={(e) => onClipChange({ ...clip, zOn: e.target.checked })} />
            <span>Coupe Z</span>
            <input
              type="range"
              min={0}
              max={CLIP_MAX.z}
              value={clip.zVal}
              onChange={(e) => onClipChange({ ...clip, zVal: Number(e.target.value) })}
            />
          </label>
        </div>
      )}

      {!started && (
        <div className="hud-overlay">
          <div className="hud-card">
            <h1>Entrepôt PRIMELOG — Pecquencourt (59)</h1>
            <p>Reconstitution 3D à partir des plans DCE (plan de masse, plan entrepôt, façades, toiture).</p>
            <p className="hud-cta">Cliquez-glissez pour commencer</p>
            <ul>
              <li><b>ZQSD / WASD</b> — se déplacer</li>
              <li><b>Cliquer-glisser</b> — regarder autour</li>
              <li><b>Maj</b> — courir</li>
            </ul>
            <p className="hud-hint">
              🕊️ <b>Vol</b> — Espace monte, Ctrl/C descend, sans collision.<br />
              🧊 <b>Maquette</b> — glisser pour orbiter, molette pour zoomer, clic droit (ou Maj+glisser) pour déplacer le centre. Panneau « Coupes » pour trancher le bâtiment.
            </p>
            <p className="hud-hint">Repérez les portes piétonnes marquées d'un liseré vert sur la façade sud pour entrer dans l'entrepôt.</p>
          </div>
        </div>
      )}
      {started && (
        <>
          <button className="hud-help-btn" onClick={onReopen} aria-label="Revoir les instructions">?</button>
          <div className="hud-hint-bar">{HINTS[mode]}</div>
        </>
      )}
      <div className="hud-legend">
        <div className="hud-legend-title">Cellules</div>
        {CELLS.filter((c) => c.id !== 'c4b').map((c) => (
          <div className="hud-legend-row" key={c.id}>
            <span className="hud-swatch" style={{ background: c.color }} />
            {c.label.split('\n')[0]} · {c.area.toLocaleString('fr-FR')} m²
          </div>
        ))}
        <div className="hud-legend-row">
          <span className="hud-swatch" style={{ background: OFFICE.color }} />
          Bureaux · 1 385 m²
        </div>
      </div>
    </>
  );
}
