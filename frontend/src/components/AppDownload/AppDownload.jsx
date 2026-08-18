import { assets } from "../../assets/assets";
import "./AppDownlaod.css";

const AppDownload = () => (
  <section id="app-download" className="app-download page-container">
    <div>
      <p className="section-kicker">Keep FoodieZ close</p>
      <h2 className="section-title">
        Good food follows
        <br />
        <em>your rhythm.</em>
      </h2>
    </div>
    <div className="app-download-copy">
      <p className="muted-copy">
        Save your favourites, reorder in a tap and get the quiet satisfaction of
        knowing dinner is handled.
      </p>
      {/* <div className="store-badges">
        <img src={assets.app_store} alt="Download on the App Store" />
        <img src={assets.play_store} alt="Get it on Google Play" />
      </div> */}
    </div>
  </section>
);

export default AppDownload;
