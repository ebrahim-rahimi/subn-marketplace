import { Logo } from '../ui/Logo.jsx'

export const Footer = () => (
  <footer>
    <div className="in">
      <div>
        <Logo />
        <p className="mu" style={{ color: '#F9EFE5aa' }}>
          Buy and sell near you.
        </p>
      </div>
      <div>
        <b>SUBN</b>
        <a href="#/page/about">About us</a>
        <a href="#/page/help">Help center</a>
      </div>
      <div>
        <b>Legal</b>
        <a href="#/page/terms">Terms of service</a>
        <a href="#/page/privacy">Privacy policy</a>
        <a href="#/page/rules">Prohibited items</a>
      </div>
    </div>
  </footer>
)
