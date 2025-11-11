"use client";

import { ReactNode, useMemo, useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v13-appRouter";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { queryClient as staticQueryClient } from "@/lib/query-client";
import { AuthProvider } from "@/hooks/useAuth";

export default function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(staticQueryClient);
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: "dark",
          primary: {
            main: "#22d3ee",
            light: "#67e8f9",
          },
          secondary: {
            main: "#a855f7",
          },
          background: {
            default: "#020617",
            paper: "#0f172a",
          },
        },
        typography: {
          fontFamily: "var(--font-geist-sans)",
        },
        shape: {
          borderRadius: 16,
        },
        components: {
          MuiPaper: {
            styleOverrides: {
              root: {
                backgroundImage: "none",
              },
            },
          },
          MuiButton: {
            styleOverrides: {
              root: {
                textTransform: "none",
                borderRadius: 12,
                fontWeight: 600,
              },
            },
          },
        },
      }),
    []
  );

  return (
    <QueryClientProvider client={client}>
      <AppRouterCacheProvider options={{ key: "mui" }}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </AppRouterCacheProvider>
    </QueryClientProvider>
  );
}

