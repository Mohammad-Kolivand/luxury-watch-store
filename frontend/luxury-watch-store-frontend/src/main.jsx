import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import "./styles/global.css";

const theme = createTheme({
  direction: "rtl",
  palette: {
    mode: "dark",
    primary: { main: "#c9a96e" },
    secondary: { main: "#8d7651" },
    background: { default: "#10100f", paper: "#191917" },
    text: { primary: "#f4f0e8", secondary: "#aaa49a" }
  },
  typography: {
    fontFamily: "Vazirmatn, sans-serif",
    button: { fontWeight: 600, textTransform: "none" }
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: 10, paddingInline: 20 } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } }
  }
});

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30000 } }
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </React.StrictMode>
);
