import { NavLink } from 'react-router-dom';

function HomeLink() {
  return (
    <nav>
      <NavLink to="/" end>
        <img className="home-btn" src="https://gallery.yopriceville.com/downloadfullsize/send/26155" alt="leaf"></img>
        <span id="letter-h">H</span>
        <span id="letter-o">O</span>
        <span id="letter-m">M</span>
        <span id="letter-e">E</span>
      </NavLink>
    </nav>
  );
}

export default HomeLink;
