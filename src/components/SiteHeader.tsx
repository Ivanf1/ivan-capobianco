export default function SiteHeader() {
  return (
    <header className="site-header">
      <a className="site-name" href="#home" aria-label="Ivan Capobianco — home">Ivan Capobianco</a>
      <nav aria-label="Main navigation">
        <a href="#projects">Projects</a>
        <a href="#about">About me</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>
  )
}
