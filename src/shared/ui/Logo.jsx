export const Logo = ({ s = 34 }) => (
  <span className="logo">
    <img
      src={import.meta.env.BASE_URL + 'images/logo-SUBN.png'}
      height={s}
      alt=""
      aria-hidden="true"
    />
    <b>SUBN</b>
  </span>
)
