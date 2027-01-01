import Art from './Art';

const MOVES = { car: 'drive', bike: 'drive', truck: 'drive', marine: 'sail', travel: 'fly', pet: 'hop', cattle: 'walk' };

/** The picture of an insurance on a quiet skyline. It arrives in its own way, then stands still. */
const Stage = ({ name, photo }) => (
  <div className="stage" aria-hidden="true">
    <svg className="stage-skyline" viewBox="0 0 640 120" preserveAspectRatio="xMidYMax slice">
      <path d="M0 120V92h26V70h34v22h18V52h30v40h22V78l20-16 20 16v14h30V64h16V40h26v24h14v28h34l22-18 22 18h28V58h36v34h16V72h30v20h24V46h14V30h20v16h14v46h30l20-15 20 15h26V66h30v26h36v28z" />
      <path d="M0 120v-14c60-10 120-10 190-3s150 5 230-2 150-6 220 2v17z" />
    </svg>
    <div className={`stage-art stage-${MOVES[name] ?? 'drop'}`}><Art name={name} photo={photo} eager large /></div>
  </div>
);

export default Stage;
