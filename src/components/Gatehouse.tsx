import { BrassLamp } from './Flame';

/** The padippura: tiled gatehouse, two carved door leaves, garland, steps and lamps. */
export function Gatehouse({ photo }: { photo?: string }) {
  return (
    <div className="gatehouse" aria-hidden="true">
      <div className="doorway">
        {photo && <img className="door-photo" src={photo} width={640} height={857} alt="" />}
        <span className="door-light" />
        <span className="door door-left" />
        <span className="door door-right" />
      </div>
      <img className="gate-front" src="/scene/gate.webp" width={1080} height={1320} alt="" />
      <span className="gate-garland" />
      <span className="steps">
        <i />
        <i />
        <i />
      </span>
      <BrassLamp className="lamp-left" />
      <BrassLamp className="lamp-right" />
    </div>
  );
}
