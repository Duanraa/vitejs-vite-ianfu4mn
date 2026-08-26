import { CELLS, OFFICE } from './data';

export default function Hud({ locked }: { locked: boolean }) {
  return (
    <>
      {!locked && (
        <div className="hud-overlay">
          <div className="hud-card">
            <h1>Entrepôt PRIMELOG — Pecquencourt (59)</h1>
            <p>Reconstitution 3D à partir des plans DCE (plan de masse, plan entrepôt, façades, toiture).</p>
            <p className="hud-cta">Cliquez pour entrer dans la scène</p>
            <ul>
              <li><b>ZQSD / WASD</b> — se déplacer</li>
              <li><b>Souris</b> — regarder</li>
              <li><b>Maj</b> — courir</li>
              <li><b>Échap</b> — relâcher la souris</li>
            </ul>
            <p className="hud-hint">Repérez les portes piétonnes marquées d'un liseré vert sur la façade sud pour entrer dans l'entrepôt.</p>
          </div>
        </div>
      )}
      {locked && (
        <div className="hud-crosshair" />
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
