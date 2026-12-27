import { useEffect, useState } from 'react';

// Shows a photo that's saved in the browser.
function EntryPhoto({ photo, alt = '', className }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    const newUrl = URL.createObjectURL(photo);
    setUrl(newUrl);
    return () => URL.revokeObjectURL(newUrl);
  }, [photo]);

  return url && <img src={url} alt={alt} className={className} />;
}

export default EntryPhoto;
