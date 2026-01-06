import logo from "../assets/LogoCarTech.png";

function Header({ user, onLogout, navigateToCars, navigateToServices }) {
  return (
    <header className="header">
      <div className="header-left">
        <img src={logo} alt="Logo" className="logo" />
        <h1 className="site-title">CarTech Status</h1>
      </div>

      <div className="header-right">
        {/* Якщо користувач НЕ авторизований */}
        {!user ? (
          <>
            <button className="btn btn-nav" onClick={navigateToServices}>
              Автомайстерні 🔧
            </button>

            <span className="guest-text">Будь ласка, зареєструйтеся</span>
          </>
        ) : (
          <>
            <button className="btn btn-nav" onClick={navigateToCars}>
              Мої авто 🚗
            </button>

            <button className="btn btn-nav" onClick={navigateToServices}>
              Автомайстерні 🔧
            </button>

            <span className="username">👤 {user.nickname}</span>

            <button className="btn btn-outline" onClick={onLogout}>
              Вийти
            </button>
          </>
        )}
      </div>
    </header>
  );
}

export default Header;
