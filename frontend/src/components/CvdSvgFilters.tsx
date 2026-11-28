/**
 * Renders exact Viénot, Brettel & Mollon (1999) linear-RGB SVG color matrices
 * plus a linear-RGB luminance grayscale matrix, applied strictly to the video/sample
 * media element so the AR pattern overlay canvas remains vivid.
 */
export function CvdSvgFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute pointer-events-none">
      <defs>
        <filter id="cvd-protanopia" colorInterpolationFilters="linearRGB">
          <feColorMatrix
            type="matrix"
            in="SourceGraphic"
            values="
              0.10889 0.89111 0.00000 0 0
              0.10889 0.89111 0.00000 0 0
              0.00447 -0.00447 1.00000 0 0
              0       0       0       1 0"
          />
        </filter>
        <filter id="cvd-deuteranopia" colorInterpolationFilters="linearRGB">
          <feColorMatrix
            type="matrix"
            in="SourceGraphic"
            values="
              0.29031 0.70969 0.00000 0 0
              0.29031 0.70969 0.00000 0 0
              -0.02197 0.02197 1.00000 0 0
              0       0       0       1 0"
          />
        </filter>
        <filter id="cvd-grayscale" colorInterpolationFilters="linearRGB">
          <feColorMatrix
            type="matrix"
            in="SourceGraphic"
            values="
              0.2126 0.7152 0.0722 0 0
              0.2126 0.7152 0.0722 0 0
              0.2126 0.7152 0.0722 0 0
              0      0      0      1 0"
          />
        </filter>
      </defs>
    </svg>
  );
}
