import { Route, Switch } from "wouter";
import Console from "./Console";
import Landing from "./Landing";

export default function App() {
  return (
    <Switch>
      <Route path="/console" component={Console} />
      <Route path="/console/:rest*" component={Console} />
      <Route path="/" component={Landing} />
      <Route component={Landing} />
    </Switch>
  );
}
