import './Footer.css';

const Footer = () => (
  <footer>
    <div className="footer-inner">
      {/* one inner element: the row is a flex box, which drops loose spaces */}
      <p>
        <span suppressHydrationWarning>{`© ${new Date().getFullYear()} Muhammed Midlaj`}</span>
      </p>
      <a href="#hero">Back to top</a>
    </div>
  </footer>
);

export default Footer;
