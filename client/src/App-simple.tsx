import { Switch, Route } from "wouter";
import LandingSimple from "@/pages/landing-simple";
import Builders from "@/pages/builders";
import Home from "@/pages/home";

export default function App() {
  return (
    <div>
      <Switch>
        <Route path="/" component={LandingSimple} />
        <Route path="/home" component={Home} />
        <Route path="/builders" component={Builders} />
        <Route component={() => <LandingSimple />} />
      </Switch>
    </div>
  );
}