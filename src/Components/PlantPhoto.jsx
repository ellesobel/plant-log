import { usePlantPhoto } from '../usePlantPhoto';

function PlantPhoto({ plant, alt, renew, className }) {
  const { src, credit, onError } = usePlantPhoto({ ...plant, renew });

  return (
    <img
      src={src}
      onError={onError}
      alt={alt ?? plant.name ?? ""}
      title={credit && `Photo: ${credit}, via iNaturalist`}
      className={className}
    />
  );
}

export default PlantPhoto;
