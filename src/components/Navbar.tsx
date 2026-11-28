import { site } from '../content/pt-BR/site';

export function Navbar() {
  return (
    <header className="site-header">
      <div className="container navbar">
        <nav id="main-navigation" aria-label="Navegação principal" className="navigation">
          {site.navigation.map(item => <a key={item.href} href={item.href}>{item.label}</a>)}
        </nav>
      </div>
    </header>
  );
}
