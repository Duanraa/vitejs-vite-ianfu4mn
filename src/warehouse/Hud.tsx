import { CELLS, OFFICE } from './data';

export default function Hud({ started, onReopen }: { started: boolean; onReopen: () => void }) {
  return (
    <>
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
            <p className="hud-hint">Repérez les portes piétonnes marquées d'un liseré vert sur la façade sud pour entrer dans l'entrepôt.</p>
          </div>
        </div>
      )}
      {started && (
        <>
          <button className="hud-help-btn" onClick={onReopen} aria-label="Revoir les instructions">?</button>
          <div className="hud-hint-bar">Cliquer-glisser = regarder · ZQSD/WASD = avancer · Maj = courir</div>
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
