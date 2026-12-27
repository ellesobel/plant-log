import { useLayoutEffect, useRef } from 'react';

// Renders text at maxSize, shrinking it (down to minSize) until it fits
// within maxHeight without splitting any words.
function FitText({ as: Tag = 'p', className = '', maxSize, minSize, maxHeight, children }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    el.style.height = 'auto';
    el.style.overflowWrap = 'normal';

    // min-content is the width of the longest word plus the side padding
    const longestWordFits = () => {
      const available = el.offsetWidth;
      el.style.width = 'min-content';
      const needed = el.offsetWidth;
      el.style.width = '';
      return needed <= available;
    };

    let size = maxSize;
    el.style.fontSize = `${size}px`;
    while (size > minSize && (el.scrollHeight > maxHeight || !longestWordFits())) {
      size -= 1;
      el.style.fontSize = `${size}px`;
    }

    el.style.height = '';
    el.style.overflowWrap = 'anywhere'; // last resort for very long words
  }, [children, maxSize, minSize, maxHeight]);

  return <Tag ref={ref} className={`fit-text ${className}`}>{children}</Tag>;
}

export default FitText;
