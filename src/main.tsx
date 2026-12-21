import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

class DashboardErrorBoundary extends React.Component<React.PropsWithChildren, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error) { console.error("[ZYPhor Dashboard]", error); }
  render() {
    if (this.state.failed) return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",background:"#090d11",color:"#edf7fa",padding:24,textAlign:"center",fontFamily:"system-ui"}}><section><h1>ZYPhor Dashboard</h1><p>O painel encontrou um erro ao abrir.</p><button onClick={() => window.location.reload()} style={{padding:"12px 18px",borderRadius:10,border:0,background:"#67e8f9",color:"#071014",fontWeight:700}}>Recarregar painel</button></section></main>;
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode><DashboardErrorBoundary><App /></DashboardErrorBoundary></React.StrictMode>
);
