import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import LearningStyleAssessment from "@/pages/LearningStyleAssessment";
import SharedResults from "@/pages/SharedResults";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LearningStyleAssessment} />
      <Route path="/shared-results" component={SharedResults} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;