import "./loader.css";
export default function SceneLoader({ percent }: { percent: number }) {
  return (
    <div
      className="scene-loader"
      role="progressbar"
      aria-label="Loading Perkly"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <div className="launch-orbits" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="launch-center">
        <div className="launch-logo" />
        <div className="launch-track">
          <div style={{ transform: "scaleX(" + percent / 100 + ")" }} />
        </div>
        <div className="launch-count">
          {percent}
          <span>%</span>
        </div>
      </div>
    </div>
  );
}
