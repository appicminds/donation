/** The memorial's bloom mark, for the admin's login screen and nav (Payload `admin.components.graphics`). */
export function Bloom({ size, id }: { size: number; id: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" width={size} height={size}>
      <defs>
        <radialGradient id={id} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#f3d7fa" />
          <stop offset="0.6" stopColor="#b25fd0" />
          <stop offset="1" stopColor="#70228a" />
        </radialGradient>
      </defs>
      <g transform="translate(20 20)">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse key={deg} transform={`rotate(${deg}) translate(0 -9)`} rx="6" ry="9.5" fill={`url(#${id})`} />
        ))}
        <circle r="3.4" fill="#d8b45a" />
      </g>
    </svg>
  );
}

/** Login screen. */
export function AdminLogo() {
  return (
    <div className="ck-admin-logo">
      <Bloom size={56} id="ck-bloom-logo" />
      <div>
        <div className="ck-admin-logo__name">Comfort Kwaw Memorial Fund</div>
        <div className="ck-admin-logo__sub">Admin</div>
      </div>
    </div>
  );
}

/** Small mark in the breadcrumb and nav. */
export function AdminIcon() {
  return <Bloom size={26} id="ck-bloom-icon" />;
}
