import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import Landing from "./pages/landing";
import Servers from "./pages/servers";
import ServerDashboard from "./pages/server-dashboard";
import Templates from "./pages/templates";
import TemplateEditor from "./pages/template-editor";
import WelcomeSettings from "./pages/welcome";
import LeaveSettings from "./pages/leave";
import BotProfile from "./pages/bot-profile";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/servers" component={Servers} />
      <Route path="/servers/:guildId" component={ServerDashboard} />
      <Route path="/servers/:guildId/templates" component={Templates} />
      <Route path="/servers/:guildId/templates/new" component={TemplateEditor} />
      <Route path="/servers/:guildId/templates/:templateId" component={TemplateEditor} />
      <Route path="/servers/:guildId/welcome" component={WelcomeSettings} />
      <Route path="/servers/:guildId/leave" component={LeaveSettings} />
      <Route path="/servers/:guildId/bot-profile" component={BotProfile} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
