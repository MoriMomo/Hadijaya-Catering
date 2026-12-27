import { useState } from 'react';

const PLACEHOLDER = '/images/placeholder.svg';

/** An image that moves on to the next source when one is missing. */
const Photo = ({ sources, alt, priority = false, ...rest }) => {
    const [failed, setFailed] = useState(0);
    const available = [...sources.filter(Boolean), PLACEHOLDER];

    return (
        <img
            src={available[Math.min(failed, available.length - 1)]}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
            decoding="async"
            onError={() => setFailed(count => Math.min(count + 1, available.length - 1))}
            {...rest}
        />
    );
};

export default Photo;
